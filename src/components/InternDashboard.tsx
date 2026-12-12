
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const QUESTION_COUNT = 20;
const MAX_ATTEMPTS = 2;
const MODEL = "gemini-2.5-flash";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const geminiKey = Deno.env.get("GEMINI_API_KEY");

    if (!geminiKey) {
      return json({ error: "Gemini API secret is missing." }, 500);
    }

    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return json({ error: "Login required." }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false },
    });

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return json({ error: "Invalid login session." }, 401);
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    });

    const body = await req.json();
    const action = body.action;

    if (!["start", "submit"].includes(action)) {
      return json({ error: "Invalid action." }, 400);
    }

    // Identify only the logged-in intern's approved application.
    const { data: application, error: appError } = await admin
      .from("applications")
      .select("id, user_id, email, status, program, intern_id")
      .eq("user_id", user.id)
      .eq("status", "approved")
      .maybeSingle();

    if (appError || !application) {
      return json({
        error: "No approved internship application found.",
      }, 403);
    }

    // ==========================================
    // SUBMIT ANSWERS
    // ==========================================

    if (action === "submit") {
      const attemptId = body.attempt_id;
      const answers = body.answers;

      if (
        typeof attemptId !== "string" ||
        !answers ||
        typeof answers !== "object" ||
        Array.isArray(answers)
      ) {
        return json({ error: "Invalid submission." }, 400);
      }

      const { data: attempt, error: attemptError } = await admin
        .from("mcq_attempts")
        .select("*")
        .eq("id", attemptId)
        .eq("application_id", application.id)
        .maybeSingle();

      if (attemptError || !attempt) {
        return json({ error: "Attempt not found." }, 404);
      }

      if (attempt.status !== "in_progress") {
        return json({ error: "This attempt has already been submitted." }, 409);
      }

      const { data: questions, error: questionError } = await admin
        .from("mcq_questions")
        .select("id, question_text, options, correct_option, explanation, question_order")
        .eq("test_id", attempt.test_id)
        .order("question_order");

      if (questionError || !questions || questions.length !== QUESTION_COUNT) {
        return json({ error: "Test questions could not be loaded." }, 500);
      }

      const savedAnswers: Record<string, number> = {};
      let score = 0;

      for (const question of questions) {
        const selected = answers[question.id];

        if (
          selected !== undefined &&
          (!Number.isInteger(selected) || selected < 0 || selected > 3)
        ) {
          return json({ error: "Invalid answer option." }, 400);
        }

        if (selected !== undefined) {
          savedAnswers[question.id] = selected;

          if (selected === question.correct_option) {
            score++;
          }
        }
      }

      const { error: updateError } = await admin
        .from("mcq_attempts")
        .update({
          answers: savedAnswers,
          score,
          total_questions: questions.length,
          submitted_at: new Date().toISOString(),
          status: "submitted",
        })
        .eq("id", attempt.id)
        .eq("status", "in_progress");

      if (updateError) {
        return json({ error: "Could not save your result." }, 500);
      }

      // Second completed attempt closes this test session.
      if (attempt.attempt_number >= MAX_ATTEMPTS) {
        await admin
          .from("mcq_tests")
          .update({ status: "completed", updated_at: new Date().toISOString() })
          .eq("id", attempt.test_id);
      }

      const review = questions.map((q) => ({
        question_id: q.id,
        question: q.question_text,
        options: q.options,
        selected_option: savedAnswers[q.id] ?? null,
        correct_option: q.correct_option,
        is_correct: savedAnswers[q.id] === q.correct_option,
        explanation: q.explanation,
      }));

      return json({
        success: true,
        message: "MCQ test submitted successfully.",
        score,
        total_questions: questions.length,
        percentage: Math.round((score / questions.length) * 100),
        attempt_number: attempt.attempt_number,
        review,
      });
    }

    // ==========================================
    // START OR RESUME TEST
    // ==========================================

    const { data: latestTest, error: latestError } = await admin
      .from("mcq_tests")
      .select("*")
      .eq("application_id", application.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latestError) {
      return json({ error: "Could not load your MCQ test." }, 500);
    }

    let test = latestTest;
    let createNewTest = !test || test.status !== "ready";

    if (test?.status === "ready") {
      const { data: attempts, error: attemptsError } = await admin
        .from("mcq_attempts")
        .select("*")
        .eq("test_id", test.id)
        .eq("application_id", application.id)
        .order("attempt_number");

      if (attemptsError) {
        return json({ error: "Could not load attempt history." }, 500);
      }

      // Resume an unfinished attempt instead of creating another.
      const activeAttempt = attempts?.find(
        (item) => item.status === "in_progress"
      );

      if (activeAttempt) {
        const { data: questions } = await admin
          .from("mcq_questions")
          .select("id, question_order, question_text, options")
          .eq("test_id", test.id)
          .order("question_order");

        return json({
          success: true,
          resumed: true,
          test_id: test.id,
          attempt_id: activeAttempt.id,
          attempt_number: activeAttempt.attempt_number,
          questions,
        });
      }

      if ((attempts?.length ?? 0) >= MAX_ATTEMPTS) {
        await admin
          .from("mcq_tests")
          .update({ status: "completed" })
          .eq("id", test.id);

        createNewTest = true;
      } else {
        createNewTest = false;
      }
    }

    // Generate a new test when needed.
    if (createNewTest) {
      const { data: oldTests } = await admin
        .from("mcq_tests")
        .select("id")
        .eq("application_id", application.id);

      const oldTestIds = (oldTests ?? []).map((t) => t.id);
      let previousQuestions: string[] = [];

      if (oldTestIds.length > 0) {
        const { data: history } = await admin
          .from("mcq_questions")
          .select("question_text")
          .in("test_id", oldTestIds);

        previousQuestions = (history ?? []).map((q) => q.question_text);
      }

      const field = application.program?.trim();

      if (!field) {
        return json({ error: "Your internship field is missing." }, 400);
      }

      const prompt = `
Create exactly 20 high-quality multiple-choice assessment questions
for an internship student in this field: ${field}.

Requirements:
- Appropriate for a beginner-to-intermediate intern.
- Cover different important topics in the assigned field.
- Each question must have exactly 4 options.
- Exactly one correct answer per question.
- correct_option must be an integer from 0 to 3.
- Include a short educational explanation.
- Questions must be clear and technically accurate.
- Do not repeat or closely paraphrase previous questions.

Previous questions to avoid:
${JSON.stringify(previousQuestions.slice(-200))}

Return ONLY valid JSON in this exact structure:
{
  "questions": [
    {
      "question_text": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_option": 0,
      "explanation": "Short explanation"
    }
  ]
}

No markdown. Exactly 20 questions.
`;

      const aiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.8,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!aiResponse.ok) {
        const details = await aiResponse.text();
        console.error("Gemini error:", details);
        return json({ error: "AI question generation failed." }, 502);
      }

      const aiData = await aiResponse.json();
      const generatedText =
        aiData.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? "")
          .join("") ?? "";

      let parsed: { questions?: unknown[] };

      try {
        parsed = JSON.parse(generatedText);
      } catch {
        return json({ error: "AI returned invalid question data. Try again." }, 502);
      }

      const generated = parsed.questions;

      if (!Array.isArray(generated) || generated.length !== QUESTION_COUNT) {
        return json({ error: "AI did not generate exactly 20 questions." }, 502);
      }

      const seen = new Set<string>();

      for (const item of generated as any[]) {
        if (
          typeof item.question_text !== "string" ||
          !item.question_text.trim() ||
          !Array.isArray(item.options) ||
          item.options.length !== 4 ||
          item.options.some((o: unknown) => typeof o !== "string" || !o.trim()) ||
          !Number.isInteger(item.correct_option) ||
          item.correct_option < 0 ||
          item.correct_option > 3 ||
          typeof item.explanation !== "string"
        ) {
          return json({ error: "AI generated an invalid question format." }, 502);
        }

        const normalized = item.question_text.trim().toLowerCase();

        if (seen.has(normalized)) {
          return json({ error: "AI generated duplicate questions. Please retry." }, 502);
        }

        seen.add(normalized);
      }

      const { data: newTest, error: testError } = await admin
        .from("mcq_tests")
        .insert({
          application_id: application.id,
          field,
          status: "draft",
          generated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (testError || !newTest) {
        return json({ error: "Could not create your MCQ test." }, 500);
      }

      const questionRows = (generated as any[]).map((q, index) => ({
        test_id: newTest.id,
        question_order: index + 1,
        question_text: q.question_text.trim(),
        options: q.options,
        correct_option: q.correct_option,
        explanation: q.explanation,
      }));

      const { error: insertError } = await admin
        .from("mcq_questions")
        .insert(questionRows);

      if (insertError) {
        await admin.from("mcq_tests").delete().eq("id", newTest.id);
        return json({ error: "Could not save generated questions." }, 500);
      }

      const { error: readyError } = await admin
        .from("mcq_tests")
        .update({ status: "ready", updated_at: new Date().toISOString() })
        .eq("id", newTest.id);

      if (readyError) {
        return json({ error: "Could not activate the MCQ test." }, 500);
      }

      test = { ...newTest, status: "ready" };
    }

    // Create the next attempt for the ready test.
    const { data: previousAttempts, error: previousError } = await admin
      .from("mcq_attempts")
      .select("attempt_number, status")
      .eq("test_id", test.id)
      .eq("application_id", application.id);

    if (previousError) {
      return json({ error: "Could not check attempt history." }, 500);
    }

    const attemptNumber = (previousAttempts?.length ?? 0) + 1;

    if (attemptNumber > MAX_ATTEMPTS) {
      return json({ error: "Maximum attempts reached." }, 403);
    }

    const { data: newAttempt, error: newAttemptError } = await admin
      .from("mcq_attempts")
      .insert({
        test_id: test.id,
        application_id: application.id,
        attempt_number: attemptNumber,
        status: "in_progress",
        total_questions: QUESTION_COUNT,
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (newAttemptError || !newAttempt) {
      return json({ error: "Could not start your attempt." }, 500);
    }

    const { data: questions, error: loadQuestionsError } = await admin
      .from("mcq_questions")
      .select("id, question_order, question_text, options")
      .eq("test_id", test.id)
      .order("question_order");

    if (loadQuestionsError || !questions || questions.length !== QUESTION_COUNT) {
      return json({ error: "Could not load MCQ questions." }, 500);
    }

    // Correct answers are deliberately excluded.
    return json({
      success: true,
      resumed: false,
      test_id: test.id,
      attempt_id: newAttempt.id,
      attempt_number: attemptNumber,
      total_questions: QUESTION_COUNT,
      questions,
    });
  } catch (error) {
    console.error("generate-mcqs:", error);
    return json({ error: "Unexpected server error." }, 500);
  }
});

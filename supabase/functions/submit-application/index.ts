
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const APPS_SCRIPT_URL = Deno.env.get(
      "ARSFAMTECH_APPS_SCRIPT_URL",
    );

    if (!APPS_SCRIPT_URL) {
      console.error("Apps Script URL secret is missing.");
      return jsonResponse({
        error: "Application service is not configured.",
      }, 500);
    }

    let body;

    try {
      body = await req.json();
    } catch {
      return jsonResponse({
        error: "Invalid application data.",
      }, 400);
    }

    const applicant = {
      fullName: String(body.fullName || "").trim(),
      email: String(body.email || "").trim().toLowerCase(),
      whatsapp: String(body.whatsapp || "").trim(),
      city: String(body.city || "").trim(),
      gender: String(body.gender || "").trim(),
      qualification: String(body.qualification || "").trim(),
      institute: String(body.institute || "").trim(),
      status: String(body.status || "").trim(),
      program: String(body.program || "").trim(),
      duration: String(body.duration || "2 weeks").trim(),
      feeAgreement: body.feeAgreement === true,
      github: String(body.github || "").trim(),
      linkedin: String(body.linkedin || "").trim(),
      laptop: String(body.laptop || "").trim(),
      source: String(body.source || "ARSFAMTECH Website").trim(),
      question: String(body.question || "").trim(),
    };

    if (
      !applicant.fullName ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicant.email) ||
      !applicant.program ||
      !applicant.feeAgreement
    ) {
      return jsonResponse({
        error: "Please complete the required application fields.",
      }, 400);
    }

    const upstreamResponse = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      redirect: "follow",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ applicant }),
    });

    const responseText = await upstreamResponse.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      console.error(
        "Apps Script returned an invalid response:",
        responseText.slice(0, 500),
      );

      return jsonResponse({
        error: "Application service returned an invalid response.",
      }, 502);
    }

    if (!upstreamResponse.ok || !result.success) {
      console.error("Apps Script rejected application:", result);

      return jsonResponse({
        error: result.message || "Application could not be submitted.",
      }, 400);
    }

    return jsonResponse({
      success: true,
      message: result.message || "Application submitted successfully.",
      intern_id: result.intern_id || null,
    });
  } catch (error) {
    console.error("Application submission error:", error);

    return jsonResponse({
      error: "Something went wrong. Please try again.",
    }, 500);
  }
});

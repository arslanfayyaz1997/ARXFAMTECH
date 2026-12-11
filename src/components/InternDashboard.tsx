import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type InternInfo = {
  application_id: string;
  full_name: string;
  email: string;
  intern_id: string;
};

type Application = {
  id: string;
  full_name: string;
  email: string;
  intern_id: string | null;
  status: string;
  program: string | null;
  test_mode: boolean;
  offer_letter_issued_at: string | null;
  portal_deadline_at: string | null;
  offer_letter_path: string | null;
  internship_start_date: string | null;
  internship_end_date: string | null;
  task_submission_status: string | null;
  task_approval_status: string | null;
  payment_status: string | null;
  certificate_status: string | null;
  certificate_id: string | null;
  certificate_pdf_path: string | null;
};

type Project = {
  id: string;
  title: string;
  field: string;
  instructions_text: string | null;
  instructions_pdf_path: string | null;
  submission_pdf_path: string | null;
  submission_notes: string | null;
  status: string;
  admin_feedback: string | null;
  submitted_at: string | null;
};

type Payment = {
  id: string;
  amount: number;
  currency: string;
  transaction_reference: string | null;
  proof_file_path: string | null;
  status: string;
  admin_notes: string | null;
  submitted_at: string | null;
};

type Question = {
  id: string;
  question_text: string;
  options: string[] | Record<string, string>;
  question_order: number;
};

type Certificate = {
  certificate_id: string;
  pdf_url: string | null;
  status: string;
  issue_date: string;
};

type Props = {
  intern: InternInfo;
  onLogout: () => void;
};

const BUCKETS = {
  offer: 'offer-letters',
  instructions: 'project-instructions',
  submissions: 'project-submissions',
  payments: 'payment-proofs',
  certificates: 'certificates',
};

export default function InternDashboard({ intern, onLogout }: Props) {
  const [application, setApplication] = useState<Application | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [mcqAttempts, setMcqAttempts] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('overview');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [testId, setTestId] = useState('');
  const [testStarted, setTestStarted] = useState(false);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const [projectFile, setProjectFile] = useState<File | null>(null);
  const [projectNotes, setProjectNotes] = useState('');
  const [paymentFile, setPaymentFile] = useState<File | null>(null);
  const [transactionReference, setTransactionReference] = useState('');

  const applicationId = intern.application_id;

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data: app, error: appError } = await supabase
        .from('applications')
        .select(`
          id,full_name,email,intern_id,status,program,test_mode,
          offer_letter_issued_at,portal_deadline_at,offer_letter_path,
          internship_start_date,internship_end_date,
          task_submission_status,task_approval_status,
          payment_status,certificate_status,certificate_id,
          certificate_pdf_path
        `)
        .eq('id', applicationId)
        .single();

      if (appError) throw appError;
      setApplication(app as Application);

      const [projectRes, paymentRes, certificateRes, attemptRes] =
        await Promise.all([
          supabase.from('intern_projects')
            .select('*')
            .eq('application_id', applicationId)
            .order('created_at', { ascending: false })
            .limit(1),

          supabase.from('payments')
            .select('*')
            .eq('application_id', applicationId)
            .order('created_at', { ascending: false })
            .limit(1),

          supabase.from('certificates')
            .select('certificate_id,pdf_url,status,issue_date')
            .eq('application_id', applicationId)
            .order('created_at', { ascending: false })
            .limit(1),

          supabase.from('mcq_attempts')
            .select('id,score,total_questions,attempt_number,status,submitted_at')
            .eq('application_id', applicationId)
            .order('created_at', { ascending: false }),
        ]);

      if (projectRes.error) throw projectRes.error;
      if (paymentRes.error) throw paymentRes.error;
      if (certificateRes.error) throw certificateRes.error;
      if (attemptRes.error) throw attemptRes.error;

      setProject((projectRes.data?.[0] as Project) || null);
      setPayment((paymentRes.data?.[0] as Payment) || null);
      setCertificate((certificateRes.data?.[0] as Certificate) || null);
      setMcqAttempts(attemptRes.data || []);
    } catch (e: any) {
      setError(e.message || 'Could not load your portal.');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Test accounts can complete the portal journey without waiting 14 days.
  // Official internship dates remain unchanged in the database.
  const isExpired = () => {
    if (application?.test_mode === true) return false;
    if (!application?.portal_deadline_at) return false;
    return new Date() > new Date(application.portal_deadline_at);
  };

  const daysRemaining = () => {
    if (!application?.portal_deadline_at) return null;
    const remaining =
      new Date(application.portal_deadline_at).getTime() - Date.now();
    return Math.max(0, Math.ceil(remaining / 86400000));
  };

  const getFileUrl = async (bucket: string, path: string | null) => {
    if (!path) throw new Error('Document is not available yet.');
    if (/^https?:\/\//i.test(path)) return path;

    const { data, error: urlError } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 3600);

    if (urlError) throw urlError;
    return data.signedUrl;
  };

  const openFile = async (bucket: string, path: string | null) => {
    try {
      const url = await getFileUrl(bucket, path);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e: any) {
      setError(e.message || 'Could not open document.');
    }
  };

  const startMcq = async () => {
    if (isExpired()) {
      setError('Your 14-day internship period has ended.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        'generate-mcqs',
        { body: { action: 'start', field: application?.program || 'General IT' } }
      );

      if (fnError) throw fnError;
      if (!data?.success) {
        throw new Error(data?.message || 'Could not start MCQ test.');
      }

      const receivedQuestions =
        data.questions || data.test?.questions || data.data?.questions || [];

      const receivedTestId =
        data.test_id || data.test?.id || data.data?.test_id || data.data?.test?.id;

      if (!receivedQuestions.length || !receivedTestId) {
        throw new Error(
          'MCQ function response is missing test questions or test ID. Check generate-mcqs response format.'
        );
      }

      setQuestions(receivedQuestions);
      setTestId(receivedTestId);
      setAnswers({});
      setTestStarted(true);
      setTestSubmitted(false);
      setTestResult(null);
      setTab('mcq');
    } catch (e: any) {
      setError(e.message || 'Unable to start test.');
    } finally {
      setBusy(false);
    }
  };

  const submitMcq = async () => {
    if (Object.keys(answers).length !== questions.length) {
      setError('Please answer all questions before submitting.');
      return;
    }

    if (!window.confirm('Submit your MCQ test? You cannot change answers afterwards.')) return;

    setBusy(true);
    setError('');

    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        'generate-mcqs',
        { body: { action: 'submit', test_id: testId, answers } }
      );

      if (fnError) throw fnError;
      if (!data?.success) {
        throw new Error(data?.message || 'Could not submit test.');
      }

      setTestResult(data);
      setTestSubmitted(true);
      setMessage('Your MCQ test has been submitted.');
      await loadData();
    } catch (e: any) {
      setError(e.message || 'Test submission failed.');
    } finally {
      setBusy(false);
    }
  };

  const submitProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!project) {
      setError('Your project has not been assigned by the admin yet.');
      return;
    }
    if (!projectFile) {
      setError('Please select your completed project PDF.');
      return;
    }
    if (projectFile.type !== 'application/pdf') {
      setError('Only PDF files are accepted.');
      return;
    }
    if (projectFile.size > 10 * 1024 * 1024) {
      setError('Maximum PDF size is 10 MB.');
      return;
    }
    if (isExpired()) {
      setError('Your submission period has ended. Please contact the admin.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const filePath =
        `${applicationId}/${Date.now()}-${projectFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKETS.submissions)
        .upload(filePath, projectFile, {
          contentType: 'application/pdf',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: updateError } = await supabase
        .from('intern_projects')
        .update({
          submission_pdf_path: filePath,
          submission_notes: projectNotes.trim() || null,
          status: 'submitted',
          submitted_at: new Date().toISOString(),
          reviewed_at: null,
        })
        .eq('id', project.id)
        .eq('application_id', applicationId);

      if (updateError) throw updateError;

      const { error: appError } = await supabase
        .from('applications')
        .update({
          task_submission_status: 'submitted',
          task_approval_status: 'pending',
        })
        .eq('id', applicationId);

      if (appError) throw appError;

      setProjectFile(null);
      setProjectNotes('');
      setMessage('Project PDF submitted successfully. The admin will review your work.');
      await loadData();
    } catch (e: any) {
      setError(e.message || 'Project submission failed.');
    } finally {
      setBusy(false);
    }
  };

  const submitPayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!paymentFile) {
      setError('Please upload your payment receipt.');
      return;
    }
    if (
      paymentFile.type !== 'image/png' &&
      paymentFile.type !== 'image/jpeg' &&
      paymentFile.type !== 'application/pdf'
    ) {
      setError('Upload a JPG, PNG or PDF receipt.');
      return;
    }
    if (paymentFile.size > 10 * 1024 * 1024) {
      setError('Maximum file size is 10 MB.');
      return;
    }
    if (application?.task_approval_status !== 'approved') {
      setError('Payment submission becomes available after your project is approved by the admin.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const filePath =
        `${applicationId}/${Date.now()}-${paymentFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKETS.payments)
        .upload(filePath, paymentFile, {
          contentType: paymentFile.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          application_id: applicationId,
          amount: 300,
          currency: 'PKR',
          transaction_reference: transactionReference.trim() || null,
          proof_file_path: filePath,
          status: 'pending',
          submitted_at: new Date().toISOString(),
        });

      if (paymentError) throw paymentError;

      const { error: appError } = await supabase
        .from('applications')
        .update({ payment_status: 'submitted' })
        .eq('id', applicationId);

      if (appError) throw appError;

      setPaymentFile(null);
      setTransactionReference('');
      setMessage('Payment proof submitted. The admin will verify your payment.');
      await loadData();
    } catch (e: any) {
      setError(e.message || 'Payment submission failed.');
    } finally {
      setBusy(false);
    }
  };

  // Accept undefined as well as null because optional chaining can return undefined.
  const formatDate = (value: string | null | undefined) =>
    value
      ? new Date(value).toLocaleDateString('en-PK', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const statusStyle = (status?: string | null) => {
    const value = (status || 'pending').toLowerCase();
    if (['approved', 'issued', 'completed'].includes(value))
      return 'bg-green-100 text-green-800';
    if (['rejected', 'expired'].includes(value))
      return 'bg-red-100 text-red-800';
    if (['submitted', 'under_review', 'in_review'].includes(value))
      return 'bg-blue-100 text-blue-800';
    return 'bg-amber-100 text-amber-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8F4]">
        <p className="font-semibold text-[#355E3B]">
          Loading your internship portal...
        </p>
      </div>
    );
  }

  const navItems = [
    ['overview', 'Overview'],
    ['internship', 'My Internship'],
    ['mcq', 'MCQ Test'],
    ['project', 'My Project'],
    ['payment', 'Payment'],
    ['certificate', 'Certificate'],
  ];

  return (
    <div className="min-h-screen bg-[#F5F8F4] text-gray-800">
      <header className="border-b border-[#E0E9DE] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-black text-[#24452B]">ARSFAMTECH</h1>
            <p className="text-xs text-gray-500">Internship Portal</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold">
                {application?.full_name || intern.full_name}
              </p>
              <p className="text-xs text-[#355E3B]">
                {application?.intern_id || intern.intern_id}
              </p>
            </div>
            <button
              onClick={onLogout}
              className="rounded-lg bg-[#355E3B] px-4 py-2 text-xs font-bold text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <nav className="flex flex-wrap gap-2">
          {navItems.map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setTab(id);
                setError('');
                setMessage('');
              }}
              className={`rounded-lg px-4 py-2 text-xs font-bold ${
                tab === id
                  ? 'bg-[#355E3B] text-white'
                  : 'border border-[#D8E4D5] bg-white text-[#355E3B]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === 'overview' && (
          <section className="space-y-5">
            <div className="rounded-2xl bg-[#355E3B] p-6 text-white">
              <p className="text-sm text-green-100">
                Welcome to your internship portal
              </p>
              <h2 className="mt-1 text-2xl font-black">
                {application?.full_name}
              </h2>
              <p className="mt-2 text-sm text-green-100">
                {application?.program || 'Internship Program'} · {application?.intern_id}
              </p>

              {application?.test_mode === true && (
                <div className="mt-3 inline-flex rounded-full border border-yellow-300 bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-900">
                  TEST MODE — Date restrictions bypassed
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-5 text-sm">
                <p>
                  Start: <b>{formatDate(application?.internship_start_date)}</b>
                </p>
                <p>
                  End: <b>{formatDate(application?.internship_end_date)}</b>
                </p>
                <p>
                  Days remaining: <b>{daysRemaining() ?? 'Not started'}</b>
                </p>
              </div>
            </div>

            {isExpired() && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Your 14-day internship period has ended. Please contact the ARSFAMTECH administration for assistance.
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Offer Letter', application?.offer_letter_issued_at ? 'Issued' : 'Pending'],
                ['MCQ Attempts', `${mcqAttempts.length}/2`],
                ['Project', project?.status || 'Not assigned'],
                ['Payment', payment?.status || 'Not submitted'],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#E0E9DE] bg-white p-4"
                >
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="mt-2 text-lg font-black text-[#355E3B]">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#E0E9DE] bg-white p-5">
              <h3 className="font-bold text-[#24452B]">
                Your Internship Progress
              </h3>
              <div className="mt-4 space-y-3 text-sm">
                {[
                  ['Application approved', application?.status === 'approved'],
                  ['Offer letter issued', Boolean(application?.offer_letter_issued_at)],
                  ['MCQ assessment', mcqAttempts.some((a) => a.status === 'submitted')],
                  ['Project approved', application?.task_approval_status === 'approved'],
                  ['Payment approved', application?.payment_status === 'approved'],
                  [
                    'Certificate issued',
                    application?.certificate_status === 'issued' || Boolean(certificate),
                  ],
                ].map(([label, done]) => (
                  <div
                    key={String(label)}
                    className="flex items-center justify-between border-b border-gray-100 pb-2"
                  >
                    <span>{label}</span>
                    <span className={done ? 'font-bold text-green-700' : 'text-gray-400'}>
                      {done ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'internship' && (
          <section className="rounded-xl border border-[#E0E9DE] bg-white p-5">
            <h2 className="text-xl font-black text-[#24452B]">My Internship</h2>
            <p className="mt-1 text-sm text-gray-500">
              Your official internship details and documents.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <p><b>Intern ID:</b> {application?.intern_id || '—'}</p>
              <p><b>Program:</b> {application?.program || '—'}</p>
              <p><b>Start date:</b> {formatDate(application?.internship_start_date)}</p>
              <p><b>End date:</b> {formatDate(application?.internship_end_date)}</p>
              <p><b>Offer issued:</b> {formatDate(application?.offer_letter_issued_at)}</p>
              <p><b>Portal deadline:</b> {formatDate(application?.portal_deadline_at)}</p>
            </div>
            <button
              onClick={() => openFile(BUCKETS.offer, application?.offer_letter_path ?? null)}
              disabled={!application?.offer_letter_path}
              className="mt-5 rounded-lg bg-[#355E3B] px-5 py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              View Offer Letter PDF
            </button>
          </section>
        )}

        {tab === 'mcq' && (
          <section className="rounded-xl border border-[#E0E9DE] bg-white p-5">
            <h2 className="text-xl font-black text-[#24452B]">MCQ Assessment</h2>
            <p className="mt-1 text-sm text-gray-500">
              Assessment contains 20 questions. Maximum two attempts.
            </p>

            {!testStarted && !testSubmitted && (
              <div className="mt-5 rounded-lg bg-[#F5F8F4] p-4">
                <p className="text-sm">
                  Attempts used: <b>{mcqAttempts.length}/2</b>
                </p>
                <button
                  onClick={startMcq}
                  disabled={busy || isExpired() || mcqAttempts.length >= 2}
                  className="mt-4 rounded-lg bg-[#355E3B] px-5 py-3 text-sm font-bold text-white disabled:opacity-40"
                >
                  {busy ? 'Preparing test...' : mcqAttempts.length ? 'Resume / Start Assessment' : 'Start MCQ Test'}
                </button>
                {mcqAttempts.length >= 2 && (
                  <p className="mt-3 text-sm text-red-600">
                    Your maximum attempts have been used.
                  </p>
                )}
              </div>
            )}

            {testStarted && !testSubmitted && (
              <div className="mt-5 space-y-5">
                <div className="flex justify-between text-sm font-bold">
                  <span>Questions: {questions.length}</span>
                  <span>Answered: {Object.keys(answers).length}/{questions.length}</span>
                </div>
                {questions.map((question, index) => {
                  const options = Array.isArray(question.options)
                    ? question.options
                    : Object.values(question.options || {});
                  return (
                    <div key={question.id} className="rounded-xl border border-gray-200 p-4">
                      <p className="font-bold">
                        {index + 1}. {question.question_text}
                      </p>
                      <div className="mt-3 space-y-2">
                        {options.map((option, optionIndex) => (
                          <label
                            key={optionIndex}
                            className="flex cursor-pointer items-center gap-3 rounded-lg bg-gray-50 p-3 text-sm hover:bg-green-50"
                          >
                            <input
                              type="radio"
                              name={question.id}
                              checked={answers[question.id] === optionIndex}
                              onChange={() =>
                                setAnswers((current) => ({
                                  ...current,
                                  [question.id]: optionIndex,
                                }))
                              }
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <button
                  onClick={submitMcq}
                  disabled={busy}
                  className="rounded-lg bg-[#355E3B] px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  {busy ? 'Submitting...' : 'Submit Assessment'}
                </button>
              </div>
            )}

            {testSubmitted && (
              <div className="mt-5 rounded-xl bg-green-50 p-5">
                <h3 className="font-bold text-green-800">Assessment submitted</h3>
                <p className="mt-2 text-2xl font-black text-green-800">
                  {testResult?.score ?? '—'} / {testResult?.total_questions ?? 20}
                </p>
              </div>
            )}

            <div className="mt-6">
              <h3 className="font-bold">Previous Attempts</h3>
              {mcqAttempts.length ? (
                mcqAttempts.map((attempt, index) => (
                  <div
                    key={attempt.id}
                    className="mt-2 flex justify-between rounded-lg bg-gray-50 p-3 text-sm"
                  >
                    <span>Attempt {attempt.attempt_number || index + 1}</span>
                    <b>{attempt.score ?? 'In progress'} / {attempt.total_questions}</b>
                  </div>
                ))
              ) : (
                <p className="mt-2 text-sm text-gray-500">
                  No attempts recorded yet.
                </p>
              )}
            </div>
          </section>
        )}

        {tab === 'project' && (
          <section className="rounded-xl border border-[#E0E9DE] bg-white p-5">
            <h2 className="text-xl font-black text-[#24452B]">My Project</h2>

            {!project ? (
              <div className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                Your project has not been assigned yet. The administration will add your project instructions here.
              </div>
            ) : (
              <>
                <div className="mt-4 rounded-lg bg-[#F5F8F4] p-4">
                  <h3 className="font-bold">{project.title}</h3>
                  <p className="mt-1 text-xs text-gray-500">{project.field}</p>
                  <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${statusStyle(project.status)}`}>
                    {project.status}
                  </span>
                  {project.instructions_text && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6">
                      {project.instructions_text}
                    </p>
                  )}
                  {project.instructions_pdf_path && (
                    <button
                      onClick={() => openFile(BUCKETS.instructions, project.instructions_pdf_path ?? null)}
                      className="mt-4 rounded-lg border border-[#355E3B] px-4 py-2 text-sm font-bold text-[#355E3B]"
                    >
                      Download Project Instructions PDF
                    </button>
                  )}
                </div>

                {project.admin_feedback && (
                  <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <h3 className="font-bold text-blue-900">Admin Feedback</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-blue-900">
                      {project.admin_feedback}
                    </p>
                  </div>
                )}

                {project.submission_pdf_path && (
                  <button
                    onClick={() => openFile(BUCKETS.submissions, project.submission_pdf_path ?? null)}
                    className="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold"
                  >
                    View Previous Submission
                  </button>
                )}

                {project.status !== 'approved' && project.status !== 'completed' && (
                  <form onSubmit={submitProject} className="mt-5 space-y-3">
                    <h3 className="font-bold">
                      {project.status === 'revision_required' || project.status === 'rejected'
                        ? 'Resubmit Your Project'
                        : 'Submit Your Completed Project'}
                    </h3>
                    <textarea
                      value={projectNotes}
                      onChange={(e) => setProjectNotes(e.target.value)}
                      rows={3}
                      placeholder="Add a short note about your project..."
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                    />
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setProjectFile(e.target.files?.[0] || null)}
                      className="block w-full rounded-lg border border-gray-300 p-3 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={busy || isExpired()}
                      className="rounded-lg bg-[#355E3B] px-5 py-3 text-sm font-bold text-white disabled:opacity-40"
                    >
                      {busy ? 'Uploading...' : 'Submit Project PDF'}
                    </button>
                  </form>
                )}
              </>
            )}
          </section>
        )}

        {tab === 'payment' && (
          <section className="rounded-xl border border-[#E0E9DE] bg-white p-5">
            <h2 className="text-xl font-black text-[#24452B]">
              Certification Payment
            </h2>
            <div className="mt-4 rounded-lg bg-[#F5F8F4] p-4">
              <p className="text-sm text-gray-600">Certification processing fee</p>
              <p className="mt-1 text-3xl font-black text-[#355E3B]">PKR 300</p>
              <p className="mt-2 text-xs text-gray-500">
                Submit your payment receipt after your project has been approved.
              </p>
            </div>

            {payment && (
              <div className="mt-4 rounded-lg border border-gray-200 p-4">
                <p className="text-sm">
                  Payment status:
                  <span className={`ml-2 rounded-full px-2 py-1 text-xs font-bold ${statusStyle(payment.status)}`}>
                    {payment.status}
                  </span>
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Submitted: {formatDate(payment.submitted_at)}
                </p>
                {payment.admin_notes && (
                  <p className="mt-2 text-sm">Admin note: {payment.admin_notes}</p>
                )}
                {payment.proof_file_path && (
                  <button
                    onClick={() => openFile(BUCKETS.payments, payment.proof_file_path ?? null)}
                    className="mt-3 text-sm font-bold text-[#355E3B] underline"
                  >
                    View submitted receipt
                  </button>
                )}
              </div>
            )}

            {application?.task_approval_status === 'approved' &&
              payment?.status !== 'approved' && (
                <form onSubmit={submitPayment} className="mt-5 space-y-3">
                  <label className="block text-sm font-semibold">
                    Transaction reference (optional)
                  </label>
                  <input
                    value={transactionReference}
                    onChange={(e) => setTransactionReference(e.target.value)}
                    placeholder="Enter transaction ID"
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                  />
                  <label className="block text-sm font-semibold">Payment receipt</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,application/pdf"
                    onChange={(e) => setPaymentFile(e.target.files?.[0] || null)}
                    className="block w-full rounded-lg border border-gray-300 p-3 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-[#355E3B] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {busy ? 'Uploading...' : 'Submit Payment Proof'}
                  </button>
                </form>
              )}

            {application?.task_approval_status !== 'approved' && (
              <p className="mt-4 text-sm text-amber-700">
                Payment submission will become available after the admin approves your project.
              </p>
            )}
          </section>
        )}

        {tab === 'certificate' && (
          <section className="rounded-xl border border-[#E0E9DE] bg-white p-5">
            <h2 className="text-xl font-black text-[#24452B]">My Certificate</h2>
            {certificate || application?.certificate_pdf_path ? (
              <div className="mt-5 rounded-xl bg-green-50 p-5">
                <p className="font-bold text-green-800">
                  Your certificate has been issued.
                </p>
                <p className="mt-2 text-sm">
                  Certificate ID: <b>{certificate?.certificate_id || application?.certificate_id}</b>
                </p>
                <p className="mt-1 text-sm">
                  Issue date: {formatDate(certificate?.issue_date)}
                </p>
                <button
                  onClick={() =>
                    openFile(
                      BUCKETS.certificates,
                      certificate?.pdf_url || application?.certificate_pdf_path || null
                    )
                  }
                  className="mt-4 rounded-lg bg-[#355E3B] px-5 py-3 text-sm font-bold text-white"
                >
                  Download Certificate PDF
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                Your certificate is not available yet. It will appear here after project approval, payment verification and certificate issuance by the administration.
              </div>
            )}
          </section>
        )}

        <div className="flex justify-end">
          <button
            onClick={loadData}
            disabled={loading}
            className="rounded-lg border border-[#355E3B] px-4 py-2 text-xs font-bold text-[#355E3B] disabled:opacity-50"
          >
            Refresh Portal
          </button>
        </div>
      </main>
    </div>
  );
}

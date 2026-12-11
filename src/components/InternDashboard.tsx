
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CreditCard,
  Download,
  FileCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';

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
  intern_id: string;
  status: string;
  program: string | null;
  city: string | null;
  internship_start_date: string | null;
  internship_end_date: string | null;
  offer_letter_issued_at: string | null;
  offer_letter_path: string | null;
  admin_notes: string | null;
};

type InternProject = {
  id: string;
  field: string | null;
  title: string | null;
  instructions_text: string | null;
  instructions_pdf_path: string | null;
  submission_pdf_path: string | null;
  submission_notes: string | null;
  status: string;
  admin_feedback: string | null;
  generated_at: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
};

type Payment = {
  id: string;
  amount: number | null;
  currency: string | null;
  transaction_reference: string | null;
  proof_file_path: string | null;
  status: string;
  admin_notes: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
};

type Certificate = {
  id: string;
  certificate_id: string | null;
  intern_name: string | null;
  internship_track: string | null;
  issue_date: string | null;
  pdf_url: string | null;
  status: string;
};

type McqAttempt = {
  id: string;
  score: number | null;
  total_questions: number | null;
  submitted_at: string | null;
};

type Tab =
  | 'overview'
  | 'internship'
  | 'mcq'
  | 'project'
  | 'payment'
  | 'certificate';

interface InternDashboardProps {
  intern: InternInfo;
  onLogout: () => Promise<void> | void;
}

const GREEN = '#355E3B';

const formatDate = (value?: string | null) => {
  if (!value) return 'Not available';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const statusLabel = (value?: string | null) => {
  if (!value) return 'Pending';
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

const statusColor = (value?: string | null) => {
  const status = (value || '').toLowerCase();

  if (['approved', 'completed', 'issued', 'published'].includes(status)) {
    return 'bg-green-100 text-green-700';
  }

  if (['rejected', 'failed'].includes(status)) {
    return 'bg-red-100 text-red-700';
  }

  if (['submitted', 'under_review', 'pending_review'].includes(status)) {
    return 'bg-amber-100 text-amber-700';
  }

  return 'bg-slate-100 text-slate-600';
};

const openDocument = (url?: string | null) => {
  if (!url) return;

  if (url.startsWith('https://') || url.startsWith('http://')) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

function StatusBadge({ status }: { status?: string | null }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusColor(status)}`}
    >
      {statusLabel(status)}
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#64816A]">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

export default function InternDashboard({
  intern,
  onLogout,
}: InternDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [application, setApplication] = useState<Application | null>(null);
  const [project, setProject] = useState<InternProject | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [attempts, setAttempts] = useState<McqAttempt[]>([]);

  const [logoutLoading, setLogoutLoading] = useState(false);

  const loadDashboard = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setLoadError('');

    try {
      const appResult = await supabase
        .from('applications')
        .select(
          'id,full_name,email,intern_id,status,program,city,internship_start_date,internship_end_date,offer_letter_issued_at,offer_letter_path,admin_notes'
        )
        .eq('id', intern.application_id)
        .maybeSingle();

      if (appResult.error) throw appResult.error;

      setApplication(appResult.data as Application | null);

      const [projectResult, paymentResult, certificateResult, mcqResult] =
        await Promise.all([
          supabase
            .from('intern_projects')
            .select(
              'id,field,title,instructions_text,instructions_pdf_path,submission_pdf_path,submission_notes,status,admin_feedback,generated_at,submitted_at,reviewed_at'
            )
            .eq('application_id', intern.application_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),

          supabase
            .from('payments')
            .select(
              'id,amount,currency,transaction_reference,proof_file_path,status,admin_notes,submitted_at,reviewed_at'
            )
            .eq('application_id', intern.application_id)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle(),

          supabase
            .from('certificates')
            .select(
              'id,certificate_id,intern_name,internship_track,issue_date,pdf_url,status'
            )
            .eq('application_id', intern.application_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),

          supabase
            .from('mcq_attempts')
            .select('id,score,total_questions,submitted_at')
            .eq('application_id', intern.application_id)
            .order('submitted_at', { ascending: false }),
        ]);

      setProject(projectResult.error ? null : projectResult.data as InternProject | null);
      setPayment(paymentResult.error ? null : paymentResult.data as Payment | null);
      setCertificate(
        certificateResult.error
          ? null
          : certificateResult.data as Certificate | null
      );
      setAttempts(mcqResult.error ? [] : (mcqResult.data as McqAttempt[] || []));
    } catch (error) {
      console.error('Intern dashboard loading error:', error);
      setLoadError('We could not load some of your information. Please refresh the dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    // The intern identity is fixed for this dashboard session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intern.application_id]);

  const startDate = application?.internship_start_date;
  const endDate = application?.internship_end_date;

  const journey = useMemo(() => {
    if (!startDate || !endDate) {
      return {
        day: 0,
        totalDays: 14,
        remaining: 14,
        dateProgress: 0,
        started: false,
        ended: false,
      };
    }

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59`);
    const now = new Date();

    const totalDays = Math.max(
      1,
      Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1
    );

    const day = Math.min(
      totalDays,
      Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86400000) + 1)
    );

    const started = now >= start;
    const ended = now > end;

    return {
      day: started ? (ended ? totalDays : day) : 0,
      totalDays,
      remaining: ended ? 0 : Math.max(0, totalDays - day),
      dateProgress: ended ? 100 : started ? Math.round((day / totalDays) * 100) : 0,
      started,
      ended,
    };
  }, [startDate, endDate]);

  const milestones = useMemo(() => {
    const mcqDone = attempts.length > 0;
    const projectApproved = project?.status?.toLowerCase() === 'approved';
    const paymentSubmitted = Boolean(payment?.submitted_at);
    const paymentApproved = payment?.status?.toLowerCase() === 'approved';
    const internshipEnded = journey.ended;

    const progress =
      (mcqDone ? 25 : 0) +
      (projectApproved ? 25 : 0) +
      (paymentSubmitted ? 25 : 0) +
      (paymentApproved && internshipEnded ? 25 : 0);

    return {
      mcqDone,
      projectApproved,
      paymentSubmitted,
      paymentApproved,
      progress,
    };
  }, [attempts, project, payment, journey.ended]);

  const navigation = [
    { id: 'overview' as Tab, label: 'Overview', icon: Home },
    { id: 'internship' as Tab, label: 'My Internship', icon: GraduationCap },
    { id: 'mcq' as Tab, label: 'MCQ Tests', icon: BookOpen },
    { id: 'project' as Tab, label: 'My Project', icon: FolderKanban },
    { id: 'payment' as Tab, label: 'Payment', icon: CreditCard },
    { id: 'certificate' as Tab, label: 'Certificate', icon: Award },
  ];

  const selectTab = (tab: Tab) => {
    setActiveTab(tab);
    setMobileMenu(false);
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await onLogout();
    } finally {
      setLogoutLoading(false);
    }
  };

  const displayName =
    application?.full_name || intern.full_name || 'Intern';

  const program = application?.program || 'Internship Program';

  const offerUrl = application?.offer_letter_path;
  const certificateUrl = certificate?.pdf_url;

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#274A2E] via-[#355E3B] to-[#527B57] p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[30px] border-white/10" />
        <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-50">
            <Sparkles size={14} />
            YOUR PERSONAL INTERNSHIP SPACE
          </div>

          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            Welcome back, {displayName.split(' ')[0]}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-green-50/90 sm:text-base">
            Keep learning, keep building, and make every day of your
            ARSFAMTECH journey count.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => selectTab('internship')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#355E3B] shadow-sm transition hover:bg-green-50"
            >
              View my journey <ChevronRight size={17} />
            </button>

            <button
              onClick={() => selectTab('project')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              My project <FolderKanban size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InfoCard
          icon={<ShieldCheck size={20} />}
          label="Intern ID"
          value={intern.intern_id}
          note="Your unique identity"
        />
        <InfoCard
          icon={<BookOpen size={20} />}
          label="Program"
          value={program}
          note="Your selected field"
        />
        <InfoCard
          icon={<CalendarDays size={20} />}
          label="Current day"
          value={
            journey.started
              ? `Day ${journey.day} of ${journey.totalDays}`
              : 'Not started'
          }
          note={
            journey.ended
              ? 'Internship period completed'
              : `${journey.remaining} days remaining`
          }
        />
        <InfoCard
          icon={<Target size={20} />}
          label="Journey progress"
          value={`${milestones.progress}%`}
          note="Based on completed milestones"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#64816A]">
                Your progress
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Internship milestones
              </h3>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-bold text-[#355E3B]">
              {milestones.progress}% complete
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#355E3B] to-[#80A985] transition-all"
              style={{ width: `${milestones.progress}%` }}
            />
          </div>

          <div className="mt-6 space-y-5">
            <Milestone
              number="01"
              title="Offer letter issued"
              description="Your internship journey officially begins."
              done={Boolean(application?.offer_letter_issued_at)}
              percent="Starting point"
            />
            <Milestone
              number="02"
              title="Week 1 · MCQ test"
              description="Complete your field-related knowledge assessment."
              done={milestones.mcqDone}
              percent="25%"
            />
            <Milestone
              number="03"
              title="Week 2 · Project approval"
              description="Build your assigned project and get it reviewed."
              done={milestones.projectApproved}
              percent="50%"
            />
            <Milestone
              number="04"
              title="Payment verification"
              description="Submit your verification request for review."
              done={milestones.paymentSubmitted}
              percent="75%"
            />
            <Milestone
              number="05"
              title="Journey completed"
              description="Payment approved and internship period completed."
              done={milestones.paymentApproved && journey.ended}
              percent="100%"
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-[#355E3B]">
                <Clock3 size={21} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Your timeline</h3>
                <p className="text-xs text-slate-500">14-day internship</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <DateRow label="Start date" value={formatDate(startDate)} />
              <DateRow label="End date" value={formatDate(endDate)} />
              <DateRow
                label="Today"
                value={new Date().toLocaleDateString('en-GB')}
              />
            </div>

            {!startDate || !endDate ? (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Your internship dates will appear here after your offer is
                issued.
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl bg-[#F0F5EF] p-5">
            <div className="flex items-center gap-2 text-[#355E3B]">
              <Sparkles size={18} />
              <h3 className="font-bold">A little reminder</h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Stay consistent, follow your project instructions, and submit
              your work before the deadline. Your progress matters!
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Quick access</h3>
            <p className="mt-1 text-sm text-slate-500">
              Everything you need, in one place.
            </p>
          </div>
          <Sparkles className="text-[#64816A]" size={22} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <QuickLink
            icon={<FileText size={21} />}
            title="Offer letter"
            onClick={() => selectTab('internship')}
          />
          <QuickLink
            icon={<BookOpen size={21} />}
            title="MCQ tests"
            onClick={() => selectTab('mcq')}
          />
          <QuickLink
            icon={<FolderKanban size={21} />}
            title="My project"
            onClick={() => selectTab('project')}
          />
          <QuickLink
            icon={<Award size={21} />}
            title="Certificate"
            onClick={() => selectTab('certificate')}
          />
        </div>
      </div>
    </div>
  );

  const renderInternship = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Your program"
        title="My Internship"
        description="Your offer letter, internship dates, and program information."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">Assigned program</p>
            <h3 className="mt-1 text-2xl font-bold text-slate-900">{program}</h3>
            <p className="mt-2 text-sm text-slate-500">
              {application?.city || 'Location not provided'}
            </p>
          </div>
          <StatusBadge status={application?.status} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DateBox label="Internship start" value={formatDate(startDate)} />
          <DateBox label="Internship end" value={formatDate(endDate)} />
          <DateBox
            label="Offer letter issued"
            value={formatDate(application?.offer_letter_issued_at)}
          />
          <DateBox label="Intern ID" value={intern.intern_id} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-[#355E3B]">
            <FileCheck size={22} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900">Your offer letter</h3>
            <p className="text-sm text-slate-500">
              Your official internship selection document.
            </p>
          </div>
          {application?.offer_letter_path && (
            <StatusBadge status="issued" />
          )}
        </div>

        <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
          <FileText className="mx-auto text-[#64816A]" size={34} />
          <h4 className="mt-3 font-bold text-slate-800">
            {application?.offer_letter_path
              ? 'Your offer letter is ready'
              : 'Offer letter not available yet'}
          </h4>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {application?.offer_letter_path
              ? 'Open your official offer letter using the secure document link.'
              : 'Your offer letter will appear here after the recruitment team issues it.'}
          </p>

          {application?.offer_letter_path?.startsWith('http') && (
            <button
              onClick={() => openDocument(offerUrl)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#274A2E]"
            >
              <Download size={17} /> View / Download Offer Letter
            </button>
          )}
        </div>
      </div>

      {application?.admin_notes && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <h3 className="font-bold text-blue-900">Message from the team</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-blue-800">
            {application.admin_notes}
          </p>
        </div>
      )}
    </div>
  );

  const renderMcq = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Knowledge assessment"
        title="MCQ Tests"
        description="Check your test progress and review your previous attempt results."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <InfoCard
          icon={<BookOpen size={20} />}
          label="Total attempts"
          value={String(attempts.length)}
          note="Recorded attempts"
        />
        <InfoCard
          icon={<Target size={20} />}
          label="Question count"
          value="20"
          note="Questions per test session"
        />
        <InfoCard
          icon={<CheckCircle2 size={20} />}
          label="Maximum attempts"
          value="2"
          note="Per test session"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-[#355E3B]">
            <BookOpen size={22} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Week 1 assessment</h3>
            <p className="text-sm text-slate-500">{program}</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-[#F2F6F1] p-4">
          <p className="text-sm leading-6 text-slate-600">
            Your field-related MCQ test will be made available by the
            ARSFAMTECH team. You can attempt the test up to two times in the
            assigned session.
          </p>
        </div>

        {attempts.length > 0 ? (
          <div className="mt-5">
            <h4 className="mb-3 font-bold text-slate-900">Previous attempts</h4>
            <div className="space-y-3">
              {attempts.map((attempt, index) => (
                <div
                  key={attempt.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      Attempt {attempts.length - index}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(attempt.submitted_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-[#355E3B]">
                      {attempt.score ?? 0}/{attempt.total_questions ?? 20}
                    </p>
                    <p className="text-xs text-slate-500">Score</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-6 text-center">
            <BookOpen className="mx-auto text-slate-400" size={30} />
            <p className="mt-3 font-semibold text-slate-800">
              No test attempts found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Your test will appear here when it is assigned and available.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderProject = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Practical learning"
        title="My Project"
        description="Your personalized project instructions, submission status, and team feedback."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {project ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#64816A]">
                  Assigned project
                </p>
                <h3 className="mt-2 text-xl font-bold text-slate-900">
                  {project.title || 'Your assigned project'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {project.field || program}
                </p>
              </div>
              <StatusBadge status={project.status} />
            </div>

            {project.instructions_text && (
              <div className="mt-5 rounded-xl bg-[#F2F6F1] p-4">
                <h4 className="font-bold text-[#355E3B]">
                  Project instructions
                </h4>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {project.instructions_text}
                </p>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DateBox label="Project assigned" value={formatDate(project.generated_at)} />
              <DateBox label="Submitted on" value={formatDate(project.submitted_at)} />
            </div>

            {project.instructions_pdf_path?.startsWith('http') && (
              <button
                onClick={() => openDocument(project.instructions_pdf_path)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#274A2E]"
              >
                <Download size={17} /> Download project instructions
              </button>
            )}

            {project.submission_pdf_path && (
              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-800">Your submission</p>
                <p className="mt-1 break-all text-xs text-slate-500">
                  {project.submission_pdf_path}
                </p>
              </div>
            )}

            {project.submission_notes && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-800">
                  Your submission notes
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {project.submission_notes}
                </p>
              </div>
            )}

            {project.admin_feedback && (
              <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="font-bold text-blue-900">Feedback from admin</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-blue-800">
                  {project.admin_feedback}
                </p>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={<FolderKanban size={30} />}
            title="Your project is not assigned yet"
            description="After your Week 1 assessment, your personalized AI-generated project instructions will appear here."
          />
        )}
      </div>
    </div>
  );

  const renderPayment = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Payment verification"
        title="Payment"
        description="Track your payment verification request and its current status."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {payment ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Latest payment request</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                  {payment.amount != null
                    ? `${payment.currency || 'PKR'} ${payment.amount}`
                    : 'Payment submitted'}
                </h3>
              </div>
              <StatusBadge status={payment.status} />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DateBox label="Submitted on" value={formatDate(payment.submitted_at)} />
              <DateBox label="Reviewed on" value={formatDate(payment.reviewed_at)} />
              <DateBox
                label="Transaction reference"
                value={payment.transaction_reference || 'Not provided'}
              />
            </div>

            {payment.admin_notes && (
              <div className="mt-5 rounded-xl bg-amber-50 p-4">
                <p className="font-bold text-amber-900">Admin message</p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-amber-800">
                  {payment.admin_notes}
                </p>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={<CreditCard size={30} />}
            title="No payment request yet"
            description="Your payment verification section will be updated when you become eligible to submit your payment details."
          />
        )}
      </div>
    </div>
  );

  const renderCertificate = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Your achievement"
        title="Certificate"
        description="Your official ARSFAMTECH internship completion certificate."
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#274A2E] to-[#527B57] p-6 text-white sm:p-8">
          <Award size={34} />
          <h3 className="mt-4 text-2xl font-bold">Your achievement matters.</h3>
          <p className="mt-2 max-w-lg text-sm leading-6 text-green-50/90">
            Complete your internship journey and receive your official
            certificate from ARSFAMTECH.
          </p>
        </div>

        <div className="p-5 sm:p-7">
          {certificate &&
          ['issued', 'approved', 'completed'].includes(
            certificate.status.toLowerCase()
          ) ? (
            <>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-[#355E3B]">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">
                    Congratulations! Your certificate is available.
                  </h4>
                  <p className="text-sm text-slate-500">
                    Your internship achievement has been recorded.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DateBox
                  label="Certificate ID"
                  value={certificate.certificate_id || 'Not available'}
                />
                <DateBox
                  label="Issue date"
                  value={formatDate(certificate.issue_date)}
                />
                <DateBox
                  label="Internship track"
                  value={certificate.internship_track || program}
                />
              </div>

              {certificate.pdf_url?.startsWith('http') && (
                <button
                  onClick={() => openDocument(certificateUrl)}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#355E3B] px-6 py-3 font-semibold text-white transition hover:bg-[#274A2E]"
                >
                  <Download size={18} /> Download certificate
                </button>
              )}
            </>
          ) : (
            <EmptyState
              icon={<Award size={30} />}
              title="Your certificate is not ready yet"
              description="Your certificate will become available after your project is approved, payment is verified, and your internship period is complete."
            />
          )}
        </div>
      </div>
    </div>
  );

  const content = {
    overview: renderOverview,
    internship: renderInternship,
    mcq: renderMcq,
    project: renderProject,
    payment: renderPayment,
    certificate: renderCertificate,
  }[activeTab]();

  return (
    <div className="min-h-screen bg-[#F5F7F4] text-slate-800">
      <div className="flex min-h-screen">
        {mobileMenu && (
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#274A2E] text-white transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 ${
            mobileMenu ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#355E3B]">
                <GraduationCap size={23} />
              </div>
              <div>
                <p className="text-base font-extrabold tracking-wide">
                  ARSFAMTECH
                </p>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-green-100/70">
                  INTERN PORTAL
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileMenu(false)}
              className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-5 py-6">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DDEBDD] text-lg font-bold text-[#355E3B]">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <p className="mt-3 truncate text-sm font-bold">{displayName}</p>
              <p className="mt-1 truncate text-xs text-green-100/70">
                {intern.intern_id}
              </p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-green-100/50">
              Workspace
            </p>

            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => selectTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? 'bg-white text-[#355E3B] shadow-sm'
                      : 'text-green-50/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span className="flex-1">{item.label}</span>
                  {selected && <ChevronRight size={16} />}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-4">
            <div className="mb-3 rounded-xl bg-white/5 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-green-50">
                <ShieldCheck size={15} />
                Secure intern workspace
              </div>
              <p className="mt-1 text-[11px] leading-5 text-green-100/60">
                Your internship information is available through your account.
              </p>
            </div>

            <button
              onClick={handleLogout}
              disabled={logoutLoading}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-green-50/80 transition hover:bg-red-500/15 hover:text-white disabled:opacity-50"
            >
              <LogOut size={18} />
              {logoutLoading ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {navigation.find((item) => item.id === activeTab)?.label}
                </p>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Your ARSFAMTECH learning journey
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => loadDashboard(true)}
                disabled={refreshing}
                className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                title="Refresh dashboard"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? 'animate-spin' : ''}
                />
              </button>
              <div className="hidden text-right sm:block">
                <p className="max-w-[160px] truncate text-xs font-bold text-slate-800">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500">Intern</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF1E9] font-bold text-[#355E3B]">
                {displayName.charAt(0).toUpperCase()}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
            {loadError && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <Bell size={18} className="mt-0.5 shrink-0" />
                <p>{loadError}</p>
              </div>
            )}

            {loading ? (
              <div className="flex min-h-[55vh] flex-col items-center justify-center">
                <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#DCE8DC] border-t-[#355E3B]" />
                <p className="mt-4 text-sm font-medium text-slate-500">
                  Preparing your dashboard...
                </p>
              </div>
            ) : (
              content
            )}

            <footer className="mt-10 border-t border-slate-200 pt-5 text-center">
              <p className="text-xs text-slate-400">
                © {new Date().getFullYear()} ARSFAMTECH. Learn. Build. Innovate.
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Need help? Contact the ARSFAMTECH team.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-[#EDF4EC] p-3 text-[#355E3B]">{icon}</div>
        <ChevronRight size={16} className="text-slate-300" />
      </div>
      <p className="mt-4 text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-lg font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

function Milestone({
  number,
  title,
  description,
  done,
  percent,
}: {
  number: string;
  title: string;
  description: string;
  done: boolean;
  percent: string;
}) {
  return (
    <div className="flex gap-3">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
          done
            ? 'bg-[#355E3B] text-white'
            : 'bg-slate-100 text-slate-500'
        }`}
      >
        {done ? <CheckCircle2 size={18} /> : number}
      </div>
      <div className="min-w-0 flex-1 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-800">{title}</h4>
          <span className="text-xs font-semibold text-[#64816A]">{percent}</span>
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function DateRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-right text-xs font-semibold text-slate-800">{value}</span>
    </div>
  );
}

function DateBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}

function QuickLink({
  icon,
  title,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-[105px] flex-col items-start justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#A9C1A9] hover:bg-[#F7FAF6]"
    >
      <span className="text-[#527B57]">{icon}</span>
      <span className="text-sm font-semibold text-slate-700">{title}</span>
    </button>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="py-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#527B57]">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

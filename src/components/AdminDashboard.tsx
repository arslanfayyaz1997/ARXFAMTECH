import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Application = {
  id: string;
  full_name: string;
  email: string;
  status: string;
  program: string | null;
  qualification: string | null;
  institute: string | null;
  city: string | null;
  whatsapp: string | null;
  applied_at: string | null;
  intern_id: string | null;
  portal_deadline_at: string | null;
  offer_letter_issued_at: string | null;
  offer_letter_path: string | null;
  internship_start_date: string | null;
  internship_end_date: string | null;
  admin_notes: string | null;
};

type RelatedRecord = {
  id?: string;
  application_id: string;
  status?: string | null;
  score?: number | null;
  total_questions?: number | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  sent_at?: string | null;
  email_type?: string | null;
  proof_file_path?: string | null;
  pdf_url?: string | null;
  certificate_id?: string | null;
  issue_date?: string | null;
  title?: string | null;
  admin_feedback?: string | null;
  submission_pdf_path?: string | null;
};

type InternData = {
  tasks: RelatedRecord[];
  mcqs: RelatedRecord[];
  projects: RelatedRecord[];
  payments: RelatedRecord[];
  certificates: RelatedRecord[];
  emails: RelatedRecord[];
};

type Props = { onBack: () => void };
const PAGE_SIZE = 50;
const EMPTY_RELATED: InternData = { tasks: [], mcqs: [], projects: [], payments: [], certificates: [], emails: [] };

export default function AdminDashboard({ onBack }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [related, setRelated] = useState<Record<string, InternData>>({});
  const [loading, setLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, offerPending: 0 });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const countQuery = async (status?: string) => {
        let query = supabase.from('applications').select('id', { count: 'exact', head: true });
        if (status) query = query.eq('status', status);
        const result = await query;
        if (result.error) throw result.error;
        return result.count || 0;
      };

      const [allCount, pendingCount, approvedCount, rejectedCount] = await Promise.all([
        countQuery(), countQuery('pending'), countQuery('approved'), countQuery('rejected'),
      ]);
      setTotal(allCount);
      setCounts({ pending: pendingCount, approved: approvedCount, rejected: rejectedCount, offerPending: 0 });

      let query = supabase.from('applications').select(`
        id, full_name, email, status, program, qualification, institute, city, whatsapp,
        applied_at, intern_id, portal_deadline_at, offer_letter_issued_at, offer_letter_path,
        internship_start_date, internship_end_date, admin_notes
      `, { count: 'exact' }).order('applied_at', { ascending: false });

      if (filter === 'pending') query = query.eq('status', 'pending');
      else if (filter === 'approved') query = query.eq('status', 'approved');
      else if (filter === 'rejected') query = query.eq('status', 'rejected');
      else if (filter === 'offer_pending') query = query.eq('status', 'approved').is('offer_letter_issued_at', null);
      else if (filter === 'active') query = query.not('internship_start_date', 'is', null).lte('internship_start_date', new Date().toISOString().slice(0, 10)).gte('internship_end_date', new Date().toISOString().slice(0, 10));
      else if (filter === 'completed') query = query.not('internship_end_date', 'is', null).lt('internship_end_date', new Date().toISOString().slice(0, 10));

      if (search.trim()) {
        const term = search.trim().replace(/[(),]/g, ' ');
        query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,intern_id.ilike.%${term}%,program.ilike.%${term}%`);
      }

      const { data, error: fetchError, count: filteredCount } = await query.range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
      if (fetchError) throw fetchError;
      const rows = (data || []) as Application[];
      setApplications(rows);
      setTotalFiltered(filteredCount || 0);

      const ids = rows.map((item) => item.id);
      if (!ids.length) {
        setRelated({});
        setLoading(false);
        return;
      }

      const [taskRes, mcqRes, projectRes, paymentRes, certificateRes, emailRes] = await Promise.all([
        supabase.from('task_submissions').select('id,application_id,status,submitted_at,reviewed_at,admin_feedback').in('application_id', ids),
        supabase.from('mcq_attempts').select('application_id,score,total_questions,submitted_at').in('application_id', ids),
        supabase.from('intern_projects').select('id,application_id,status,submitted_at,reviewed_at,title,admin_feedback,instructions_pdf_path,submission_pdf_path').in('application_id', ids),
        supabase.from('payments').select('id,application_id,status,submitted_at,reviewed_at,proof_file_path,admin_notes,amount,currency,transaction_reference').in('application_id', ids).order('submitted_at', { ascending: false }),
        supabase.from('certificates').select('application_id,status,certificate_id,issue_date,pdf_url').in('application_id', ids),
        supabase.from('email_logs').select('recipient,email_type,status,sent_at').in('recipient', rows.map((item) => item.email)),
      ]);
      const relatedErrors = [taskRes.error, mcqRes.error, projectRes.error, paymentRes.error, certificateRes.error, emailRes.error].filter(Boolean);
      if (relatedErrors.length) throw relatedErrors[0]!;

      const next: Record<string, InternData> = {};
      ids.forEach((id) => { next[id] = { ...EMPTY_RELATED, tasks: [], mcqs: [], projects: [], payments: [], certificates: [], emails: [] }; });
      (taskRes.data || []).forEach((r: any) => next[r.application_id]?.tasks.push(r));
      (mcqRes.data || []).forEach((r: any) => next[r.application_id]?.mcqs.push(r));
      (projectRes.data || []).forEach((r: any) => next[r.application_id]?.projects.push(r));
      (paymentRes.data || []).forEach((r: any) => next[r.application_id]?.payments.push(r));
      (certificateRes.data || []).forEach((r: any) => next[r.application_id]?.certificates.push(r));
      (emailRes.data || []).forEach((r: any) => {
        const owner = rows.find((app) => app.email.toLowerCase() === String(r.recipient || '').toLowerCase());
        if (owner) next[owner.id]?.emails.push(r);
      });
      setRelated(next);
      setCounts((current) => ({ ...current, offerPending: rows.filter((a) => a.status === 'approved' && !a.offer_letter_issued_at).length }));
    } catch (err: any) {
      setError(err?.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [filter, page, search]);

  const [totalFiltered, setTotalFiltered] = useState(0);

  const verifyAdmin = useCallback(async (userId: string) => {
    const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();
    if (profileError || profile?.role !== 'admin') {
      await supabase.auth.signOut();
      setLoggedIn(false);
      setError('Access denied. Admin account required.');
      return false;
    }
    setLoggedIn(true);
    setError('');
    return true;
  }, []);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (active && data.session?.user) await verifyAdmin(data.session.user.id);
      if (active) setCheckingSession(false);
    };
    restoreSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && !session) setLoggedIn(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [verifyAdmin]);

  useEffect(() => { if (loggedIn) loadApplications(); }, [loggedIn, loadApplications]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoginLoading(true); setError(''); setMessage('');
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (loginError || !data.user) { setError(loginError?.message || 'Login failed.'); setLoginLoading(false); return; }
    const isAdmin = await verifyAdmin(data.user.id);
    if (isAdmin) { setMessage('Admin login successful.'); setPassword(''); }
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut(); setLoggedIn(false); setApplications([]); setRelated({}); setMessage(''); setError('');
  };

  const updateApplicationStatus = async (applicationId: string, status: 'approved' | 'rejected') => {
    if (!window.confirm(`Are you sure you want to ${status} this application?`)) return;
    setBusyId(applicationId); setError(''); setMessage('');
    const { error: updateError } = await supabase.from('applications').update({ status }).eq('id', applicationId);
    if (updateError) setError(updateError.message);
    else { setMessage(`Application ${status} successfully.`); await loadApplications(); }
    setBusyId(null);
  };

  const approveTask = async (applicationId: string) => {
    const project = (related[applicationId]?.projects || [])[0];
    if (!project?.id) { setError('No project record is available to approve yet.'); return; }
    if (!project.submitted_at && !project.submission_pdf_path) { setError('The intern has not submitted the project PDF yet.'); return; }
    if (!window.confirm("Approve this intern\'s submitted project?")) return;
    setBusyId(applicationId); setError(''); setMessage('');
    const { error: updateError } = await supabase.from('intern_projects')
      .update({ status: 'approved', reviewed_at: new Date().toISOString(), admin_feedback: 'Your project has been reviewed and approved by the ARSFAMTECH team.' })
      .eq('id', project.id);
    if (updateError) setError(updateError.message);
    else { setMessage('Project approved. The intern portal will show the updated status.'); await loadApplications(); }
    setBusyId(null);
  };

  const approvePayment = async (applicationId: string) => {
    const payment = (related[applicationId]?.payments || [])[0];
    if (!payment?.id) { setError('No payment submission is available to approve.'); return; }
    if (!payment.proof_file_path) { setError('Payment proof is missing. Please check the submission first.'); return; }
    if (!window.confirm('Have you checked the payment proof and confirmed the payment is genuine?')) return;
    setBusyId(applicationId); setError(''); setMessage('');
    const { error: updateError } = await supabase.from('payments')
      .update({ status: 'approved', reviewed_at: new Date().toISOString(), admin_notes: 'Payment proof verified and approved by ARSFAMTECH.' })
      .eq('id', payment.id);
    if (updateError) setError(updateError.message);
    else { setMessage('Payment approved.'); await loadApplications(); }
    setBusyId(null);
  };

  const formatDate = (value: string | null | undefined) => value ? new Date(value).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const getDay = (start: string | null) => {
    if (!start) return 'Not started';
    const from = new Date(`${start}T00:00:00`); const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = Math.floor((today.getTime() - from.getTime()) / 86400000) + 1;
    return day < 1 ? 'Upcoming' : `Day ${Math.min(day, 14)}/14`;
  };
  const getLatest = (items: RelatedRecord[]) => items[0];
  const pageCount = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));

  if (checkingSession) return <div className="min-h-screen flex items-center justify-center bg-[#F5F8F4]"><p className="font-semibold text-[#355E3B]">Checking admin session...</p></div>;

  if (!loggedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F8F4] px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E0E9DE] bg-white p-8 shadow-lg">
        <button onClick={onBack} className="mb-7 text-sm font-semibold text-[#355E3B] hover:underline">← Back to Website</button>
        <div className="mb-7 text-center"><div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2E8] text-2xl font-black text-[#355E3B]">A</div><h1 className="text-2xl font-black text-[#24452B]">ARSFAMTECH</h1><p className="mt-2 text-sm text-gray-500">Administration Portal</p></div>
        <form onSubmit={handleLogin} className="space-y-5">
          <div><label className="mb-2 block text-sm font-semibold text-gray-700">Admin Gmail</label><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter admin email" className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#355E3B]" /></div>
          <div><label className="mb-2 block text-sm font-semibold text-gray-700">Password</label><input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#355E3B]" /></div>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={loginLoading} className="w-full rounded-lg bg-[#355E3B] px-5 py-3 font-bold text-white hover:bg-[#24452B] disabled:opacity-60">{loginLoading ? 'Signing in...' : 'Admin Login'}</button>
        </form>
        <p className="mt-6 text-center text-xs text-gray-400">Secure access for authorized administrators only.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F8F4] text-gray-800">
      <header className="border-b border-[#E0E9DE] bg-white"><div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div><h1 className="text-xl font-black tracking-wide text-[#24452B]">ARSFAMTECH</h1><p className="text-xs text-gray-500">Internship Administration</p></div>
        <div className="flex flex-wrap gap-2"><button onClick={loadApplications} disabled={loading} className="rounded-lg border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B] disabled:opacity-50">{loading ? 'Refreshing…' : 'Refresh'}</button><button onClick={onBack} className="rounded-lg border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B]">Website</button><button onClick={handleLogout} className="rounded-lg bg-[#355E3B] px-3 py-2 text-xs font-bold text-white">Logout</button></div>
      </div></header>

      <main className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-xl font-black text-[#24452B]">Admin Overview</h2><p className="text-xs text-gray-500">All applicant and intern records in one compact workspace.</p></div><p className="text-xs text-gray-500">Showing {applications.length} of {totalFiltered.toLocaleString()} filtered records · {total.toLocaleString()} total applications</p></div>
        {message && <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">{message}</div>}
        {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {[['Total Applications', total], ['New / Pending', counts.pending], ['Approved', counts.approved], ['Rejected', counts.rejected], ['Offer Pending (this page)', counts.offerPending]].map(([label, value]) => <div key={String(label)} className="rounded-lg border border-[#E0E9DE] bg-white px-3 py-3 shadow-sm"><p className="text-[11px] font-medium text-gray-500">{label}</p><p className="mt-1 text-2xl font-black text-[#355E3B]">{Number(value).toLocaleString()}</p></div>)}
        </div>

        <section className="overflow-hidden rounded-xl border border-[#E0E9DE] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-3 lg:flex-row lg:items-center lg:justify-between">
            <div><h3 className="font-bold text-[#24452B]">Intern & Applicant Management</h3><p className="text-[11px] text-gray-500">Compact view · open a row for the full progress report</p></div>
            <div className="flex flex-col gap-2 sm:flex-row"><input type="search" value={searchInput} onChange={(e) => { setSearchInput(e.target.value); setPage(0); }} onKeyDown={(e) => { if (e.key === 'Enter') setSearch(searchInput); }} placeholder="Search name, email, field or Intern ID" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs outline-none focus:border-[#355E3B] sm:w-72" /><button onClick={() => { setSearch(searchInput); setPage(0); }} className="rounded-lg bg-[#355E3B] px-4 py-2 text-xs font-bold text-white">Search</button><select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0); }} className="rounded-lg border border-gray-300 px-3 py-2 text-xs"><option value="all">All Records</option><option value="pending">New / Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="offer_pending">Offer Not Issued</option><option value="active">Active Interns</option><option value="completed">Completed Internships</option></select></div>
          </div>

          {loading && applications.length === 0 ? <div className="p-8 text-center text-sm text-gray-500">Loading records…</div> : applications.length === 0 ? <div className="p-8 text-center text-sm text-gray-500">No records found.</div> : (
            <div className="divide-y divide-gray-100">
              {applications.map((app) => {
                const data = related[app.id] || EMPTY_RELATED;
                const latestPayment = getLatest(data.payments);
                const latestProject = getLatest(data.projects);
                const latestCertificate = getLatest(data.certificates);
                const offerEmail = data.emails.find((item) => String(item.email_type || '').toLowerCase().includes('offer'));
                const offerIssued = Boolean(app.offer_letter_issued_at);
                const expanded = expandedId === app.id;
                const approvedTasks = data.tasks.filter((item) => item.status === 'approved').length;
                const latestMcq = getLatest(data.mcqs);
                return <div key={app.id} className="px-3 py-3 sm:px-4">
                  <div className="grid grid-cols-1 items-center gap-2 lg:grid-cols-[minmax(190px,1.5fr)_minmax(130px,1fr)_minmax(190px,1.4fr)_minmax(190px,1.5fr)_auto]">
                    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-bold text-gray-900">{app.full_name}</p>{app.status === 'pending' && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold text-blue-800">NEW</span>}</div><p className="truncate text-[11px] text-gray-500">{app.email}</p><p className="text-[10px] font-semibold text-[#355E3B]">{app.intern_id || 'Intern ID pending'} · {app.program || 'Program not selected'}</p></div>
                    <div className="flex flex-wrap gap-1"><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${app.status === 'approved' ? 'bg-green-100 text-green-800' : app.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{app.status.toUpperCase()}</span><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${offerIssued ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>Offer: {offerIssued ? 'Issued (Apps Script)' : 'Not issued'}</span></div>
                    <div className="text-[10px] text-gray-600"><p><b>Period:</b> {formatDate(app.internship_start_date)} – {formatDate(app.internship_end_date)}</p><p><b>Progress:</b> {getDay(app.internship_start_date)}</p><p><b>Tasks:</b> {approvedTasks}/{data.tasks.length} approved · <b>MCQ:</b> {latestMcq ? `${latestMcq.score ?? 0}/${latestMcq.total_questions ?? 0}` : 'Pending'}</p></div>
                    <div className="flex flex-wrap gap-1 text-[10px]"><span className="rounded bg-gray-100 px-2 py-1">Project: {latestProject?.status || 'Waiting'}</span><span className="rounded bg-gray-100 px-2 py-1">Payment: {latestPayment?.status || 'Waiting'}</span><span className="rounded bg-gray-100 px-2 py-1">Certificate: {latestCertificate?.status || 'Not generated'}</span></div>
                    <div className="flex flex-wrap gap-1 lg:justify-end"><button onClick={() => setExpandedId(expanded ? null : app.id)} className="rounded-md border border-[#355E3B] px-2.5 py-1.5 text-[10px] font-bold text-[#355E3B]">{expanded ? 'Close' : 'Details'}</button>{app.status === 'pending' && <><button disabled={busyId === app.id} onClick={() => updateApplicationStatus(app.id, 'approved')} className="rounded-md bg-green-700 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-50">Approve</button><button disabled={busyId === app.id} onClick={() => updateApplicationStatus(app.id, 'rejected')} className="rounded-md bg-red-600 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-50">Reject</button></>}</div>
                  </div>
                  {expanded && <div className="mt-3 rounded-lg border border-[#E0E9DE] bg-[#F8FAF7] p-3">
                    <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4"><p><b>Qualification:</b> {app.qualification || '—'}</p><p><b>Institute:</b> {app.institute || '—'}</p><p><b>City:</b> {app.city || '—'}</p><p><b>WhatsApp:</b> {app.whatsapp || '—'}</p><p><b>Applied:</b> {formatDate(app.applied_at)}</p><p><b>Offer issued:</b> {formatDate(app.offer_letter_issued_at)}</p><p><b>Portal deadline:</b> {formatDate(app.portal_deadline_at)}</p><p><b>Offer email log:</b> {offerEmail?.status || 'No matching offer email log'}</p></div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="rounded-md bg-white p-2"><b className="text-[11px]">Tasks & Submissions</b><p className="mt-1 text-[10px] text-gray-600">{data.tasks.length} submitted · {approvedTasks} approved</p>{data.tasks.slice(0, 3).map((item, i) => <p key={i} className="text-[10px]">• {item.status || 'Pending'} {item.submitted_at ? `· ${formatDate(item.submitted_at)}` : ''}</p>)}</div>
                      <div className="rounded-md bg-white p-2"><b className="text-[11px]">MCQ Attempts</b>{data.mcqs.length ? data.mcqs.map((item, i) => <p key={i} className="text-[10px]">• {item.score ?? 0}/{item.total_questions ?? 0} · {formatDate(item.submitted_at || null)}</p>) : <p className="text-[10px] text-gray-500">No attempts yet</p>}</div>
                      <div className="rounded-md bg-white p-2"><b className="text-[11px]">Final Project</b><p className="mt-1 text-[10px]">{latestProject?.title || 'Not submitted'}</p><p className="text-[10px] text-gray-600">Status: {latestProject?.status || 'Waiting'}</p><p className="text-[10px] text-gray-600">Feedback: {latestProject?.admin_feedback || '—'}</p></div>
                      <div className="rounded-md bg-white p-2"><b className="text-[11px]">Payment Verification</b><p className="mt-1 text-[10px]">Status: {latestPayment?.status || 'Not submitted'}</p><p className="text-[10px] text-gray-600">Submitted: {formatDate(latestPayment?.submitted_at || null)}</p>{latestPayment?.proof_file_path && <p className="break-all text-[10px] text-gray-600">Proof: {latestPayment.proof_file_path}</p>}</div>
                      <div className="rounded-md bg-white p-2"><b className="text-[11px]">Certificate</b><p className="mt-1 text-[10px]">{latestCertificate?.certificate_id || 'Not generated'}</p><p className="text-[10px] text-gray-600">Status: {latestCertificate?.status || 'Waiting'}</p><p className="text-[10px] text-gray-600">Issue date: {formatDate(latestCertificate?.issue_date || null)}</p></div>
                      <div className="rounded-md bg-white p-2"><b className="text-[11px]">Admin Notes</b><p className="mt-1 whitespace-pre-wrap text-[10px] text-gray-600">{app.admin_notes || 'No notes added.'}</p></div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-[#E0E9DE] pt-3">
                      <button disabled={busyId === app.id || !latestProject?.id || (!latestProject.submitted_at && !latestProject.submission_pdf_path) || latestProject.status === 'approved'} onClick={() => approveTask(app.id)} className="rounded-lg bg-[#355E3B] px-3 py-2 text-[11px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{busyId === app.id ? 'Please wait…' : latestProject?.status === 'approved' ? 'Task Approved' : 'Task Approved'}</button>
                      <button disabled={busyId === app.id || !latestPayment?.id || !latestPayment.proof_file_path || latestPayment.status === 'approved'} onClick={() => approvePayment(app.id)} className="rounded-lg border border-[#355E3B] bg-white px-3 py-2 text-[11px] font-bold text-[#355E3B] disabled:cursor-not-allowed disabled:opacity-40">{latestPayment?.status === 'approved' ? 'Payment Approved' : 'Payment Approved'}</button>
                    </div>
                  </div>}
                </div>;
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-3 py-3 text-[11px] text-gray-500"><span>Page {page + 1} of {pageCount} · {PAGE_SIZE} records per page</span><div className="flex gap-2"><button disabled={page === 0 || loading} onClick={() => setPage((p) => Math.max(0, p - 1))} className="rounded border px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button><button disabled={page + 1 >= pageCount || loading} onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))} className="rounded border px-3 py-1.5 font-semibold disabled:opacity-40">Next</button></div></div>
        </section>
        <p className="text-[10px] text-gray-400">Offer Letter status is synced from the manual Google Apps Script process. Admin actions are limited to project approval and payment approval; all other progress is displayed from Supabase records.</p>
      </main>
    </div>
  );
}

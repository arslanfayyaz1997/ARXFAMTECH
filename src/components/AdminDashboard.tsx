import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Application = {
  id: string; full_name: string; email: string; status: string; program: string | null;
  intern_id: string | null; offer_letter_issued_at: string | null; offer_letter_path: string | null;
  offer_letter_status?: string | null; offer_email_status?: string | null; offer_email_sent_at?: string | null; certificate_pdf_path?: string | null;
  lor_pdf_path?: string | null; certificate_email_status?: string | null; certificate_status?: string | null;
  gender?: string | null; applied_at?: string | null; profile_photo_path?: string | null; [key: string]: unknown;
};
type Project = {
  id: string; application_id: string; status: string | null; submitted_at: string | null;
  reviewed_at: string | null; title: string | null; admin_feedback: string | null;
  submission_pdf_path: string | null; field?: string | null;
};
type Payment = {
  id: string; application_id: string; status: string | null; submitted_at: string | null;
  reviewed_at: string | null; proof_file_path: string | null; admin_notes: string | null;
  amount?: number | null; currency?: string | null; transaction_reference?: string | null;
};
type Certificate = { application_id: string; status: string | null; certificate_id: string | null; issue_date: string | null };
type InternExperience = {
  id: string; application_id: string; full_name: string; intern_id: string;
  program: string | null; message: string; rating: number; consent_public: boolean;
  status: string; submitted_at: string | null; reviewed_at: string | null;
  profile_photo_url?: string | null;
};
type Props = { onBack: () => void };
type Tab = 'interns' | 'tasks' | 'payments' | 'projects';

const GREEN = '#355E3B';
const dateLabel = (value?: string | null) => value ? new Date(value).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const statusClass = (status?: string | null) => {
  const value = (status || '').toLowerCase();
  if (['approved', 'issued', 'completed', 'published'].includes(value)) return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (['rejected', 'declined', 'failed'].includes(value)) return 'bg-rose-50 text-rose-700 border-rose-200';
  if (['submitted', 'pending', 'under_review'].includes(value)) return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-slate-50 text-slate-600 border-slate-200';
};
const humanStatus = (value?: string | null) => (value || 'Not submitted').replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
// Treat an offer as genuinely sent only when the PDF path and successful
// email confirmation are both present. Legacy "issued" timestamps/statuses
// alone must never block a new send.
const offerAlreadyIssued = (app: Application) => Boolean(
  String(app.offer_letter_path || '').trim() &&
  String(app.offer_email_status || '').trim().toLowerCase() === 'sent' &&
  String(app.offer_email_sent_at || '').trim()
);

const offerIsProcessing = (app: Application) => {
  const status = String(app.offer_email_status || app.offer_letter_status || '').trim().toLowerCase();
  return status === 'sending' || status === 'processing';
};

const offerDisplayStatus = (app: Application) => {
  if (offerAlreadyIssued(app)) return 'Issued / Sent';
  if (offerIsProcessing(app)) return 'Processing';
  const emailStatus = String(app.offer_email_status || '').trim().toLowerCase();
  if (['failed', 'error'].includes(emailStatus)) return 'Failed';
  return 'Not sent';
};

export default function AdminDashboard({ onBack }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [experiences, setExperiences] = useState<InternExperience[]>([]);
  const [adminProfilePhotoUrls, setAdminProfilePhotoUrls] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<Tab>('interns');
  const savedInternsScrollY = useRef(0);
  const restoreInternsScroll = useRef(false);

  const changeTab = (nextTab: Tab) => {
    if (tab === 'interns' && nextTab !== 'interns') {
      savedInternsScrollY.current = window.scrollY;
    }
    if (nextTab === 'interns' && tab !== 'interns') {
      restoreInternsScroll.current = true;
    }
    setTab(nextTab);
  };

  useEffect(() => {
    if (tab === 'interns' && restoreInternsScroll.current) {
      restoreInternsScroll.current = false;
      requestAnimationFrame(() => window.scrollTo({ top: savedInternsScrollY.current, behavior: 'auto' }));
    }
  }, [tab]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<{ title: string; url: string } | null>(null);

  const verifyAdmin = useCallback(async (userId: string) => {
    const { data, error: profileError } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();
    if (profileError || data?.role !== 'admin') {
      await supabase.auth.signOut(); setLoggedIn(false); setError('Access denied. Admin account required.'); return false;
    }
    setLoggedIn(true); setError(''); return true;
  }, []);

  useEffect(() => {
    let active = true;
    const restore = async () => {
      const { data } = await supabase.auth.getSession();
      if (active && data.session?.user) await verifyAdmin(data.session.user.id);
      if (active) setCheckingSession(false);
    };
    void restore();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && !session) setLoggedIn(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [verifyAdmin]);

  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      // select('*') keeps this dashboard compatible with the current applications schema,
      // including optional applicant fields such as gender without assuming they exist.
      // Fetch every application in batches. Supabase/PostgREST can cap a
      // single response, so removing .limit() alone would not guarantee all rows.
      const applicationBatchSize = 1000;
      const allApplications: Application[] = [];
      for (let from = 0; ; from += applicationBatchSize) {
        const { data: batch, error: batchError } = await supabase
          .from('applications')
          .select('*')
          .order('applied_at', { ascending: false })
          .order('id', { ascending: true })
          .range(from, from + applicationBatchSize - 1);
        if (batchError) throw batchError;
        const rows = (batch || []) as Application[];
        allApplications.push(...rows);
        if (rows.length < applicationBatchSize) break;
      }

      const [projectRes, paymentRes, certRes] = await Promise.all([
        supabase.from('intern_projects').select('id,application_id,status,submitted_at,reviewed_at,title,admin_feedback,submission_pdf_path,field').order('submitted_at', { ascending: false }).limit(500),
        supabase.from('payments').select('id,application_id,status,submitted_at,reviewed_at,proof_file_path,admin_notes,amount,currency,transaction_reference').order('submitted_at', { ascending: false }).limit(500),
        supabase.from('certificates').select('application_id,status,certificate_id,issue_date').limit(500),
      ]);
      const firstError = projectRes.error || paymentRes.error || certRes.error;
      if (firstError) throw firstError;
      setApplications(allApplications);
      setProjects((projectRes.data || []) as Project[]);
      setPayments((paymentRes.data || []) as Payment[]);
      setCertificates((certRes.data || []) as Certificate[]);

      // Reviews are fetched through the authenticated Edge Function so that
      // only the verified admin can see pending/private submissions.
      const { data: experienceData, error: experienceError } =
        await supabase.functions.invoke('intern-experience', {
          body: { action: 'admin_list' },
        });
      if (experienceError) throw experienceError;
      if (experienceData?.success === false) {
        throw new Error(experienceData?.error || 'Intern reviews load nahi ho sake.');
      }
      setExperiences((experienceData?.reviews || []) as InternExperience[]);
      // Edge Function signs private profile-photo URLs with service-role access,
      // so the Admin UI does not depend on browser Storage SELECT policies.
      const photoMap = (experienceData?.profile_photos || {}) as Record<string, string>;
      setAdminProfilePhotoUrls(photoMap);
    } catch (e: any) {
      setError(e?.message || 'Dashboard records load nahi ho sake.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (loggedIn) void loadData(); }, [loggedIn, loadData]);

  // Apps Script writes directly to Supabase. Realtime keeps this Admin Panel
  // in sync even when documents were issued manually from the Apps Script editor.
  useEffect(() => {
    if (!loggedIn) return;
    const channel = supabase.channel('arsfamtech-admin-application-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, () => { void loadData(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loggedIn, loadData]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoginLoading(true); setError(''); setMessage('');
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (loginError || !data.user) { setError(loginError?.message || 'Login failed.'); setLoginLoading(false); return; }
    const ok = await verifyAdmin(data.user.id);
    if (ok) {
      setPassword('');
      setMessage('Admin login successful.');
      if (window.location.pathname.replace(/\/+$/, '') !== '/admin') {
        window.history.pushState({}, '', '/admin');
      }
    }
    setLoginLoading(false);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    window.history.pushState({}, '', '/intern-portal');
    setLoggedIn(false); setApplications([]); setProjects([]); setPayments([]); setCertificates([]); setExperiences([]); setAdminProfilePhotoUrls({}); setMessage(''); setError('');
  };

  const signedFile = async (bucket: string, path: string, download = false) => {
    if (/^https?:\/\//i.test(path)) return path;
    const { data, error: urlError } = await supabase.storage.from(bucket).createSignedUrl(path, 3600, download ? { download: true } : undefined);
    if (urlError) throw urlError;
    if (!data?.signedUrl) throw new Error('File URL create nahi ho saka.');
    return data.signedUrl;
  };

  const openFile = async (bucket: string, path: string | null, title: string, download = false) => {
    if (!path) { setError('Is record ke saath uploaded file nahi mili.'); return; }
    try {
      const url = await signedFile(bucket, path, download);
      if (download) { const link = document.createElement('a'); link.href = url; link.download = ''; link.target = '_blank'; document.body.appendChild(link); link.click(); link.remove(); }
      else setPreview({ title, url });
    } catch (e: any) { setError(e?.message || 'File open nahi ho saki.'); }
  };

  const issueOffer = async (applicationId: string) => {
    if (!window.confirm('Is intern ka official offer letter issue karna hai?')) return;
    setBusyId(applicationId); setError(''); setMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('issue-offer', { body: { application_id: applicationId } });
      if (invokeError) throw invokeError;
      if (data?.error || data?.success !== true) throw new Error(data?.error || 'Apps Script ne successful issuance confirm nahi ki.');
      setMessage(data?.already_sent ? `Offer Letter pehle hi send ho chuka hai. Intern ID: ${data?.intern?.intern_id || 'Assigned'}.` : `Offer Letter PDF upload aur email send ho gayi. Intern ID: ${data?.intern?.intern_id || data?.intern_id || 'Assigned'}.`);
      await loadData();
    } catch (e: any) { setError(e?.message || 'Offer letter issue nahi ho saka.'); }
    finally { setBusyId(null); }
  };

  const issueCompletion = async (applicationId: string) => {
    if (!window.confirm('Payment-approved intern ko Certificate aur LOR email karne hain?')) return;
    setBusyId(applicationId); setError(''); setMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('issue-completion', { body: { application_id: applicationId } });
      if (invokeError) throw invokeError;
      if (data?.error || data?.success !== true) throw new Error(data?.error || 'Apps Script ne Certificate/LOR issuance confirm nahi ki.');
      setMessage(data?.already_sent ? 'Certificate & LOR pehle hi Apps Script se send ho chuke hain.' : `Certificate & LOR PDFs upload aur email send ho gayi. Intern ID: ${data?.intern_id || 'Assigned'}.`);
      await loadData();
    } catch (e: any) { setError(e?.message || 'Certificate & LOR issue nahi ho sake.'); }
    finally { setBusyId(null); }
  };

  const reviewProject = async (project: Project, decision: 'approved' | 'rejected') => {
    if (!project.submission_pdf_path) { setError('Intern ka submitted PDF record nahi mila.'); return; }
    const feedback = decision === 'rejected' ? window.prompt('Intern ko correction ke liye feedback likhein:') : 'Your project has been reviewed and approved by the ARSFAMTECH team.';
    if (decision === 'rejected' && feedback === null) return;
    if (decision === 'rejected' && !(feedback ?? '').trim()) { setError('Reject karne se pehle feedback likhna zaroori hai.'); return; }
    if (!window.confirm(`Is project ko ${decision === 'approved' ? 'approve' : 'reject'} karna hai?`)) return;
    setBusyId(project.id); setError(''); setMessage('');
    const { error: updateError } = await supabase.from('intern_projects').update({ status: decision, reviewed_at: new Date().toISOString(), admin_feedback: feedback }).eq('id', project.id);
    if (updateError) setError(updateError.message);
    else { setMessage(decision === 'approved' ? 'Project approved. Intern ke portal mein Payment section unlock ho jayega.' : 'Project reject ho gaya. Feedback intern portal mein show hoga.'); await loadData(); }
    setBusyId(null);
  };

  const reviewExperience = async (experience: InternExperience, decision: 'approved' | 'rejected') => {
    const confirmation = decision === 'approved'
      ? (experience.consent_public
          ? 'Is review ko approve karke Home Page par publish karna hai?'
          : 'Student ne public display ki permission nahi di. Is review ko approve karne se bhi Home Page par show nahi hoga. Phir bhi approve karna hai?')
      : 'Is review ko reject karna hai?';
    if (!window.confirm(confirmation)) return;

    setBusyId(experience.id); setError(''); setMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('intern-experience', {
        body: { action: 'admin_review', review_id: experience.id, status: decision },
      });
      if (invokeError) throw invokeError;
      if (data?.success === false || data?.error) {
        throw new Error(data?.error || 'Review status update nahi ho saka.');
      }
      setMessage(
        decision === 'approved'
          ? (experience.consent_public
              ? 'Review approve ho gaya. Ab yeh Home Page testimonial section mein show hoga.'
              : 'Review approve ho gaya, lekin student ki public permission nahi hai; is liye Home Page par show nahi hoga.')
          : 'Review reject ho gaya.'
      );
      await loadData();
    } catch (e: any) {
      setError(e?.message || 'Review update nahi ho saka.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteExperience = async (experience: InternExperience) => {
    if (!window.confirm(`Kya aap ${experience.full_name} ka review permanently delete karna chahte hain? Yeh action undo nahi ho sakta.`)) return;

    setBusyId(experience.id); setError(''); setMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('intern-experience', {
        body: { action: 'admin_delete', review_id: experience.id },
      });

      if (invokeError) throw invokeError;
      if (data?.success !== true || data?.error) {
        throw new Error(data?.error || 'Review delete nahi ho saka.');
      }

      setMessage('Review permanently delete ho gaya.');
      await loadData();
    } catch (e: any) {
      setError(e?.message || 'Review delete nahi ho saka.');
    } finally {
      setBusyId(null);
    }
  };

  const reviewPayment = async (payment: Payment, decision: 'approved' | 'rejected') => {
    if (!payment.proof_file_path) { setError('Payment proof file missing hai.'); return; }
    const notes = decision === 'rejected' ? window.prompt('Payment reject karne ki wajah / correction note likhein:') : 'Payment proof verified and approved by ARSFAMTECH.';
    if (decision === 'rejected' && notes === null) return;
    if (decision === 'rejected' && !(notes ?? '').trim()) { setError('Reject karne ke liye reason likhna zaroori hai.'); return; }
    if (!window.confirm(`Payment ko ${decision === 'approved' ? 'approve' : 'reject'} karna hai?`)) return;
    setBusyId(payment.id); setError(''); setMessage('');
    const { error: updateError } = await supabase.from('payments').update({ status: decision, reviewed_at: new Date().toISOString(), admin_notes: notes }).eq('id', payment.id);
    if (updateError) setError(updateError.message);
    else { setMessage(decision === 'approved' ? 'Payment approved. Intern portal payment status update ho gaya.' : 'Payment reject ho gayi. Intern ko correction note show hoga.'); await loadData(); }
    setBusyId(null);
  };

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((a) => [a.full_name, a.email, a.intern_id, a.program].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [applications, search]);
  const appById = useMemo(() => new Map(applications.map((a) => [a.id, a])), [applications]);
  const latestFor = <T extends { application_id: string; submitted_at?: string | null },>(items: T[], id: string) => items.filter((x) => x.application_id === id).sort((a, b) => new Date(b.submitted_at || 0).getTime() - new Date(a.submitted_at || 0).getTime())[0];
  const filteredProjects = useMemo(() => projects.filter((p) => {
    const a = appById.get(p.application_id); const q = search.trim().toLowerCase();
    return (!q || [a?.full_name, a?.email, a?.intern_id, p.title, p.field].some((v) => String(v || '').toLowerCase().includes(q)));
  }), [projects, appById, search]);
  const filteredPayments = useMemo(() => payments.filter((p) => {
    const a = appById.get(p.application_id); const q = search.trim().toLowerCase();
    return (!q || [a?.full_name, a?.email, a?.intern_id, p.transaction_reference].some((v) => String(v || '').toLowerCase().includes(q)));
  }), [payments, appById, search]);
  const pendingTasks = projects.filter((p) => p.submission_pdf_path && !['approved', 'rejected'].includes((p.status || '').toLowerCase())).length;
  const pendingPayments = payments.filter((p) => p.proof_file_path && !['approved', 'rejected'].includes((p.status || '').toLowerCase())).length;

  if (checkingSession) return <div className="min-h-screen grid place-items-center bg-[#F5F8F4] text-sm font-semibold text-[#355E3B]">Checking admin session...</div>;
  if (!loggedIn) return <div className="min-h-screen grid place-items-center bg-[#F5F8F4] px-4 py-10">
    <div className="w-full max-w-md border border-[#DFE8DC] bg-white p-7 shadow-xl sm:p-9">
      <button onClick={onBack} className="mb-8 text-sm font-semibold text-[#355E3B]">← Back to Website</button>
      <div className="mb-8 text-center"><div className="mx-auto mb-4 grid h-14 w-14 place-items-center bg-[#EAF2E8] text-2xl font-black text-[#355E3B]">A</div><h1 className="text-2xl font-black tracking-wide text-[#24452B]">ARSFAMTECH</h1><p className="mt-1 text-sm text-slate-500">Administration Portal</p></div>
      <form onSubmit={handleLogin} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-700">Admin Gmail<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter admin email" className="mt-2 w-full border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#355E3B]" /></label>
        <label className="block text-sm font-semibold text-slate-700">Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className="mt-2 w-full border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#355E3B]" /></label>
        {error && <p className="border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <button disabled={loginLoading} className="w-full bg-[#355E3B] px-4 py-3 text-sm font-bold text-white hover:bg-[#24452B] disabled:opacity-60">{loginLoading ? 'Signing in...' : 'Admin Login'}</button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400">Secure access for authorized administrators only.</p>
    </div>
  </div>;

  const nav: { id: Tab; label: string; count?: number }[] = [
    { id: 'interns', label: 'Intern Records' }, { id: 'tasks', label: 'Task Review', count: pendingTasks },
    { id: 'payments', label: 'Payment Review', count: pendingPayments }, { id: 'projects', label: 'Projects' },
  ];

  return <div className="min-h-screen bg-[#F5F8F4] text-slate-800">
    <header className="sticky top-0 z-30 border-b border-[#DFE8DC] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div><p className="text-lg font-black tracking-[0.12em] text-[#24452B]">ARSFAMTECH</p><p className="text-[11px] text-slate-500">Administration Workspace</p></div>
        <div className="flex flex-wrap gap-2"><button onClick={() => void loadData()} disabled={loading} className="border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B] disabled:opacity-50">{loading ? 'Refreshing…' : 'Refresh'}</button><button onClick={onBack} className="border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600">Website</button><button onClick={() => void logout()} className="bg-[#355E3B] px-3 py-2 text-xs font-bold text-white">Logout</button></div>
      </div>
      <div className="mx-auto flex max-w-[1500px] gap-1 overflow-x-auto px-4 sm:px-6">{nav.map((item) => <button key={item.id} onClick={() => changeTab(item.id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition ${tab === item.id ? 'border-[#355E3B] text-[#355E3B]' : 'border-transparent text-slate-500 hover:text-[#355E3B]'}`}>{item.label}{item.count !== undefined && <span className={`min-w-5 px-1.5 py-0.5 text-[10px] ${item.count ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}`}>{item.count}</span>}</button>)}</div>
    </header>

    <main className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-6">
      {tab !== 'interns' && <div className="flex justify-start"><button onClick={() => changeTab('interns')} className="border border-[#355E3B] bg-white px-4 py-2 text-xs font-bold text-[#355E3B] hover:bg-[#F0F5EE]">← Back to Intern Records</button></div>}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#64816A]">Control Centre</p><h1 className="mt-1 text-2xl font-black text-[#24452B]">{nav.find((n) => n.id === tab)?.label}</h1><p className="mt-1 text-xs text-slate-500">Applicant aur intern records ka secure review workspace.</p></div><div className="w-full sm:max-w-xs"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or Intern ID" className="w-full border border-[#D9E3D7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#355E3B]" /></div></div>
      {message && <div className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}
      {error && <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {loading && <p className="text-xs text-slate-500">Loading latest records...</p>}

      {tab === 'interns' && <section className="overflow-hidden border border-[#DFE8DC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4"><div><h2 className="text-sm font-bold text-[#24452B]">Intern Directory</h2><p className="mt-1 text-xs text-slate-500">Naam, contact, offer aur certificate status.</p></div><span className="text-xs text-slate-500">{filteredApps.length} records loaded</span></div>
        {filteredApps.length === 0 ? <div className="p-10 text-center text-sm text-slate-500">Koi record nahi mila.</div> : <div className="divide-y divide-slate-100">{filteredApps.map((app) => {
          const project = latestFor(projects, app.id); const payment = latestFor(payments, app.id); const certificate = certificates.find((c) => c.application_id === app.id);
          const experience = experiences.filter((item) => item.application_id === app.id).sort((a, b) => new Date(b.submitted_at || 0).getTime() - new Date(a.submitted_at || 0).getTime())[0];
          return <article key={app.id} className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(130px,1fr))_auto] md:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#D9E3D7] bg-[#EAF1E8]">
                {adminProfilePhotoUrls[app.id]
                  ? <img src={adminProfilePhotoUrls[app.id]} alt={`${app.full_name} profile`} className="h-full w-full object-cover" />
                  : <span className="grid h-full w-full place-items-center text-base font-bold text-[#355E3B]">{(app.full_name || 'I').trim().charAt(0).toUpperCase()}</span>}
              </div>
              <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{app.full_name}</p><p className="truncate text-xs text-slate-500">{app.email}</p><p className="mt-1 text-xs font-bold text-[#355E3B]">{app.intern_id || 'Intern ID pending'} · {app.program || 'Program not selected'}</p></div>
            </div>
            <div><p className="text-[10px] uppercase tracking-wide text-slate-400">Offer Letter</p><span className={`mt-1 inline-flex border px-2 py-1 text-[10px] font-bold ${statusClass(offerAlreadyIssued(app) ? 'issued' : offerIsProcessing(app) ? 'processing' : offerDisplayStatus(app) === 'Failed' ? 'failed' : 'pending')}`}>{offerDisplayStatus(app)}</span>{offerAlreadyIssued(app) && app.offer_letter_issued_at && <p className="mt-1 text-[10px] text-slate-400">{dateLabel(app.offer_letter_issued_at)}</p>}</div>
            <div><p className="text-[10px] uppercase tracking-wide text-slate-400">Final Project</p><span className={`mt-1 inline-flex border px-2 py-1 text-[10px] font-bold ${statusClass(project?.status)}`}>{humanStatus(project?.status)}</span></div>
            <div><p className="text-[10px] uppercase tracking-wide text-slate-400">Certificate</p><span className={`mt-1 inline-flex border px-2 py-1 text-[10px] font-bold ${statusClass(app.certificate_pdf_path && app.lor_pdf_path ? 'issued' : app.certificate_status || certificate?.status)}`}>{app.certificate_pdf_path && app.lor_pdf_path ? 'Already Sent from Apps Script' : humanStatus(app.certificate_status || certificate?.status || 'Not issued')}</span></div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              {!offerAlreadyIssued(app) && !offerIsProcessing(app) && <button disabled={busyId === app.id} onClick={() => void issueOffer(app.id)} className="bg-[#355E3B] px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50">{busyId === app.id ? 'Sending…' : 'Send Offer Letter'}</button>}
              {offerAlreadyIssued(app) && <span className="self-center text-[10px] font-bold text-emerald-700">Offer Letter already sent</span>}
              {!offerAlreadyIssued(app) && offerIsProcessing(app) && <span className="self-center text-[10px] font-bold text-amber-700">Offer Letter processing…</span>}
              <button onClick={() => changeTab('tasks')} className="border border-[#355E3B] px-3 py-2 text-[11px] font-bold text-[#355E3B]">Task Review</button><button onClick={() => changeTab('payments')} className="border border-[#355E3B] px-3 py-2 text-[11px] font-bold text-[#355E3B]">Payment Review</button>
            </div>
            {payment && <p className="md:col-span-5 text-[10px] text-slate-400">Payment: {humanStatus(payment.status)}{payment.submitted_at ? ` · Submitted ${dateLabel(payment.submitted_at)}` : ''}</p>}
            {experience && <div className="md:col-span-5 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#D9E3D7] bg-[#EAF1E8]">
                    {adminProfilePhotoUrls[app.id]
                      ? <img src={adminProfilePhotoUrls[app.id]} alt={`${experience.full_name} profile`} className="h-full w-full object-cover" />
                      : <span className="grid h-full w-full place-items-center text-sm font-bold text-[#355E3B]">{(experience.full_name || 'I').trim().charAt(0).toUpperCase()}</span>}
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Intern Experience Review</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`border px-2 py-1 text-[10px] font-bold ${statusClass(experience.status)}`}>{humanStatus(experience.status)}</span>
                  <span className="text-xs font-semibold text-amber-500">{'★'.repeat(Math.max(0, Math.min(5, Number(experience.rating) || 0)))}<span className="text-slate-300">{'★'.repeat(5 - Math.max(0, Math.min(5, Number(experience.rating) || 0)))}</span></span>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-700">{experience.message}</p>
              <p className="mt-2 text-[10px] text-slate-400">Submitted {dateLabel(experience.submitted_at)} · {experience.consent_public ? 'Public display permission: Yes' : 'Public display permission: No'}</p>
              {experience.status !== 'approved' && experience.status !== 'rejected' && <div className="mt-3 flex flex-wrap justify-end gap-2">
                <button disabled={busyId === experience.id} onClick={() => void reviewExperience(experience, 'rejected')} className="border border-rose-300 px-3 py-2 text-[11px] font-bold text-rose-700 disabled:opacity-50">Reject Review</button>
                <button disabled={busyId === experience.id} onClick={() => void reviewExperience(experience, 'approved')} className="bg-[#355E3B] px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50">{busyId === experience.id ? 'Please wait…' : 'Approve for Home Page'}</button>
              </div>}
              {experience.status === 'approved' && <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-bold text-emerald-700">{experience.consent_public ? 'Approved — visible on Home Page' : 'Approved — not public (permission not granted)'}</p>
                <button
                  disabled={busyId === experience.id}
                  onClick={() => void deleteExperience(experience)}
                  className="border border-rose-300 px-3 py-2 text-[11px] font-bold text-rose-700 disabled:opacity-50"
                >
                  {busyId === experience.id ? 'Deleting…' : 'Delete Review'}
                </button>
              </div>}
            </div>}
          </article>;
        })}</div>}
      </section>}

      {tab === 'tasks' && <section className="space-y-3">{filteredProjects.filter((p) => p.submission_pdf_path).length === 0 ? <div className="border border-[#DFE8DC] bg-white p-10 text-center text-sm text-slate-500">Abhi koi project PDF submission nahi hai.</div> : filteredProjects.filter((p) => p.submission_pdf_path).map((project) => {
        const app = appById.get(project.application_id); const pending = !['approved', 'rejected'].includes((project.status || '').toLowerCase());
        return <article key={project.id} className="border border-[#DFE8DC] bg-white p-4 sm:p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-slate-900">{app?.full_name || 'Unknown intern'}</h3><span className={`border px-2 py-1 text-[10px] font-bold ${statusClass(project.status)}`}>{humanStatus(project.status)}</span></div><p className="mt-1 text-xs text-slate-500">{app?.intern_id || 'No Intern ID'} · {app?.email || '—'} · {app?.program || project.field || '—'}</p><p className="mt-2 text-xs text-slate-500">Submitted: {dateLabel(project.submitted_at)}</p>{project.admin_feedback && <p className="mt-2 border-l-2 border-[#9AB49A] bg-[#F6F9F5] px-3 py-2 text-xs text-slate-600">{project.admin_feedback}</p>}</div><div className="flex flex-wrap gap-2"><button onClick={() => void openFile('project-submissions', project.submission_pdf_path, `${app?.full_name || 'Intern'} — Project Report`)} className="border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B]">Preview PDF</button><button onClick={() => void openFile('project-submissions', project.submission_pdf_path, 'Project Report', true)} className="border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600">Download</button></div></div>
          {pending && <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3"><button disabled={busyId === project.id} onClick={() => void reviewProject(project, 'rejected')} className="border border-rose-300 px-4 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button><button disabled={busyId === project.id} onClick={() => void reviewProject(project, 'approved')} className="bg-[#355E3B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === project.id ? 'Please wait…' : 'Approve Project'}</button></div>}
        </article>;
      })}</section>}

      {tab === 'payments' && <section className="space-y-3">{filteredPayments.filter((p) => p.proof_file_path).length === 0 ? <div className="border border-[#DFE8DC] bg-white p-10 text-center text-sm text-slate-500">Abhi koi payment proof submit nahi hua.</div> : filteredPayments.filter((p) => p.proof_file_path).map((payment) => {
        const app = appById.get(payment.application_id); const pending = !['approved', 'rejected'].includes((payment.status || '').toLowerCase());
        return <article key={payment.id} className="border border-[#DFE8DC] bg-white p-4 sm:p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-slate-900">{app?.full_name || 'Unknown intern'}</h3><span className={`border px-2 py-1 text-[10px] font-bold ${statusClass(payment.status)}`}>{humanStatus(payment.status)}</span></div><p className="mt-1 text-xs text-slate-500">{app?.intern_id || 'No Intern ID'} · {app?.email || '—'}</p><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span>Amount: {payment.currency || 'PKR'} {payment.amount ?? 300}</span><span>Reference: {payment.transaction_reference || '—'}</span><span>Submitted: {dateLabel(payment.submitted_at)}</span></div>{payment.admin_notes && <p className="mt-2 border-l-2 border-[#9AB49A] bg-[#F6F9F5] px-3 py-2 text-xs text-slate-600">{payment.admin_notes}</p>}</div><div className="flex flex-wrap gap-2"><button onClick={() => void openFile('payment-proofs', payment.proof_file_path, `${app?.full_name || 'Intern'} — Payment Proof`)} className="border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B]">Preview Proof</button><button onClick={() => void openFile('payment-proofs', payment.proof_file_path, 'Payment Proof', true)} className="border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600">Download</button></div></div>
          {pending && <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3"><button disabled={busyId === payment.id} onClick={() => void reviewPayment(payment, 'rejected')} className="border border-rose-300 px-4 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button><button disabled={busyId === payment.id} onClick={() => void reviewPayment(payment, 'approved')} className="bg-[#355E3B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === payment.id ? 'Please wait…' : 'Approve Payment'}</button></div>}
          {!pending && (payment.status || '').toLowerCase() === 'approved' && app && <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">{app.certificate_pdf_path && app.lor_pdf_path && app.certificate_email_status === 'sent' ? <span className="text-xs font-bold text-emerald-700">Certificate & LOR already sent from Apps Script</span> : app.certificate_email_status === 'sending' ? <span className="text-xs font-bold text-amber-700">Certificate & LOR processing…</span> : <button disabled={busyId === app.id} onClick={() => void issueCompletion(app.id)} className="bg-[#355E3B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId === app.id ? 'Sending…' : 'Send Certificate & LOR'}</button>}</div>}
        </article>;
      })}</section>}

      {tab === 'projects' && <section className="overflow-hidden border border-[#DFE8DC] bg-white"><div className="border-b border-slate-100 px-4 py-4"><h2 className="text-sm font-bold text-[#24452B]">Approved Projects</h2><p className="mt-1 text-xs text-slate-500">Yahan approved submissions list hongi. Public showcase par publish karne ke liye ARSFAMTECH database mein alag showcase/publishing structure abhi verify nahi hua.</p></div>{filteredProjects.filter((p) => p.status === 'approved' && p.submission_pdf_path).length === 0 ? <p className="p-10 text-center text-sm text-slate-500">Abhi koi approved project available nahi.</p> : <div className="divide-y divide-slate-100">{filteredProjects.filter((p) => p.status === 'approved' && p.submission_pdf_path).map((p) => { const app = appById.get(p.application_id); return <div key={p.id} className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center"><div><p className="text-sm font-bold text-slate-900">{p.title || app?.full_name || 'Approved Project'}</p><p className="mt-1 text-xs text-slate-500">{app?.full_name} · {app?.intern_id} · {app?.program || p.field}</p></div><button onClick={() => void openFile('project-submissions', p.submission_pdf_path, `${app?.full_name || 'Intern'} — Approved Project`)} className="self-start border border-[#355E3B] px-3 py-2 text-xs font-bold text-[#355E3B] sm:self-auto">View Project PDF</button></div>; })}</div>}</section>}
    </main>

    {preview && <div className="fixed inset-0 z-50 flex flex-col bg-black/70 p-2 sm:p-5" role="dialog" aria-modal="true" aria-label={preview.title}><div className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-hidden bg-white"><div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3"><p className="truncate text-sm font-bold text-[#24452B]">{preview.title}</p><button onClick={() => setPreview(null)} className="bg-[#355E3B] px-4 py-2 text-xs font-bold text-white">Close</button></div><iframe title={preview.title} src={preview.url} className="min-h-0 flex-1 bg-slate-100" /></div></div>}
  </div>;
}

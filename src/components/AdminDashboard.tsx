
import { useEffect, useState } from 'react';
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
  applied_at: string;
  intern_id: string | null;
  portal_deadline_at: string | null;
  offer_letter_issued_at: string | null;
  admin_notes: string | null;
};

export default function AdminDashboard() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [applications, setApplications] = useState<Application[]>([]);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('all');

  const checkAdmin = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (error || data?.role !== 'admin') {
      await supabase.auth.signOut();
      setLoggedIn(false);
      setMessage('Admin access only.');
      return false;
    }

    setLoggedIn(true);
    await loadApplications();
    return true;
  };

  const loadApplications = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('applications')
      .select(`
        id,
        full_name,
        email,
        status,
        program,
        qualification,
        institute,
        city,
        whatsapp,
        applied_at,
        intern_id,
        portal_deadline_at,
        offer_letter_issued_at,
        admin_notes
      `)
      .order('applied_at', { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setApplications((data || []) as Application[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    const restoreSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session?.user) {
        await checkAdmin(data.session.user.id);
      } else {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      setMessage(error?.message || 'Login failed.');
      setLoading(false);
      return;
    }

    const allowed = await checkAdmin(data.user.id);

    if (!allowed) {
      setMessage('This account does not have admin access.');
    }

    setLoading(false);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setApplications([]);
    setPassword('');
    setMessage('You have been logged out.');
  };

  const updateStatus = async (
    application: Application,
    status: 'approved' | 'rejected'
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status} ${application.full_name}'s application?`
    );

    if (!confirmed) return;

    setBusyId(application.id);
    setMessage('');

    const { error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', application.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(`Application ${status} successfully.`);
      await loadApplications();
    }

    setBusyId('');
  };

  const issueOffer = async (application: Application) => {
    const confirmed = window.confirm(
      `Issue an offer record for ${application.full_name}? This will generate an Intern ID and start the 14-day deadline.`
    );

    if (!confirmed) return;

    setBusyId(application.id);
    setMessage('');

    const { data, error } = await supabase.functions.invoke('issue-offer', {
      body: {
        application_id: application.id,
      },
    });

    if (error) {
      setMessage(error.message || 'Could not issue offer.');
    } else if (data?.error) {
      setMessage(data.error);
    } else {
      setMessage(
        `Offer record created. Intern ID: ${data.intern?.intern_id || 'Generated'}`
      );
      await loadApplications();
    }

    setBusyId('');
  };

  const filteredApplications = applications.filter((item) => {
    return filter === 'all' || item.status === filter;
  });

  const date = (value: string | null) => {
    if (!value) return 'Not issued';

    return new Date(value).toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (!loggedIn) {
    return (
      <main className="min-h-screen bg-[#F1F6F0] px-5 py-16">
        <div className="mx-auto max-w-md border border-[#D7E3D8] bg-white p-8 shadow-xl">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-[#355E3B]">
              ARSFAMTECH
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Administration Portal
            </p>
          </div>

          <form onSubmit={login} className="mt-8 space-y-5">
            <label className="block text-sm font-semibold text-[#24452A]">
              Admin Email
              <input
                className="mt-2 w-full border border-[#D7E3D8] px-4 py-3 outline-none focus:border-[#355E3B]"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email"
              />
            </label>

            <label className="block text-sm font-semibold text-[#24452A]">
              Password
              <input
                className="mt-2 w-full border border-[#D7E3D8] px-4 py-3 outline-none focus:border-[#355E3B]"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
              />
            </label>

            {message && (
              <p className="text-sm text-red-600">{message}</p>
            )}

            <button
              disabled={loading}
              className="w-full bg-[#355E3B] px-5 py-3 font-bold text-white hover:bg-[#24452A] disabled:opacity-60"
            >
              {loading ? 'Please wait...' : 'Admin Login'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F1F6F0] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7E3D8] pb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#355E3B]">
              ARSFAMTECH Admin
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Internship Management Dashboard
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadApplications}
              className="border border-[#355E3B] px-4 py-2 text-sm font-bold text-[#355E3B]"
            >
              Refresh
            </button>
            <button
              onClick={logout}
              className="bg-[#355E3B] px-4 py-2 text-sm font-bold text-white"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            ['Total Applicants', applications.length],
            ['Pending', applications.filter(a => a.status === 'pending').length],
            ['Approved', applications.filter(a => a.status === 'approved').length],
          ].map(([label, value]) => (
            <div key={label} className="border border-[#D7E3D8] bg-white p-5">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-extrabold text-[#355E3B]">
                {value}
              </p>
            </div>
          ))}
        </section>

        {message && (
          <div className="mt-6 border border-[#D7E3D8] bg-white p-4 text-sm text-[#24452A]">
            {message}
          </div>
        )}

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-extrabold text-[#24452A]">
              Internship Applications
            </h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-[#D7E3D8] bg-white px-4 py-2 text-sm"
            >
              <option value="all">All Applications</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <p className="mt-8 text-slate-500">Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <p className="mt-8 border border-[#D7E3D8] bg-white p-8 text-center text-slate-500">
              No applications found.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {filteredApplications.map((application) => (
                <article
                  key={application.id}
                  className="border border-[#D7E3D8] bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#24452A]">
                        {application.full_name}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {application.email}
                      </p>
                    </div>

                    <span className="bg-[#EAF2E8] px-3 py-1 text-xs font-bold uppercase text-[#355E3B]">
                      {application.status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <p><strong>Program:</strong> {application.program || '—'}</p>
                    <p><strong>Qualification:</strong> {application.qualification || '—'}</p>
                    <p><strong>Institute:</strong> {application.institute || '—'}</p>
                    <p><strong>City:</strong> {application.city || '—'}</p>
                    <p><strong>WhatsApp:</strong> {application.whatsapp || '—'}</p>
                    <p><strong>Applied:</strong> {date(application.applied_at)}</p>
                    <p><strong>Intern ID:</strong> {application.intern_id || 'Not issued'}</p>
                    <p><strong>Offer issued:</strong> {date(application.offer_letter_issued_at)}</p>
                    <p><strong>Portal deadline:</strong> {date(application.portal_deadline_at)}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[#EAF2E8] pt-4">
                    {application.status === 'pending' && (
                      <>
                        <button
                          disabled={busyId === application.id}
                          onClick={() => updateStatus(application, 'approved')}
                          className="bg-[#355E3B] px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                        >
                          Approve
                        </button>

                        <button
                          disabled={busyId === application.id}
                          onClick={() => updateStatus(application, 'rejected')}
                          className="border border-red-300 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {application.status === 'approved' && !application.intern_id && (
                      <button
                        disabled={busyId === application.id}
                        onClick={() => issueOffer(application)}
                        className="bg-[#355E3B] px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        {busyId === application.id ? 'Processing...' : 'Issue Offer & Create Intern ID'}
                      </button>
                    )}

                    {application.intern_id && (
                      <span className="border border-[#D7E3D8] px-4 py-2 text-sm font-semibold text-[#355E3B]">
                        Intern ID Created
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

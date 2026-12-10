
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Application = {
  id: string;
  full_name: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  program: string | null;
  qualification: string | null;
  institute: string | null;
  city: string | null;
  whatsapp: string | null;
  applied_at: string | null;
  intern_id: string | null;
  portal_deadline_at: string | null;
  offer_letter_issued_at: string | null;
  admin_notes: string | null;
};

type Props = {
  onBack: () => void;
};

export default function AdminDashboard({ onBack }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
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

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setApplications((data || []) as Application[]);
    }

    setLoading(false);
  }, []);

  const verifyAdmin = useCallback(async (userId: string) => {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (profileError || profile?.role !== 'admin') {
      await supabase.auth.signOut();
      setLoggedIn(false);
      setError('Access denied. Admin account required.');
      return false;
    }

    setLoggedIn(true);
    setError('');
    await loadApplications();
    return true;
  }, [loadApplications]);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (active && data.session?.user) {
        await verifyAdmin(data.session.user.id);
      }

      if (active) {
        setCheckingSession(false);
      }
    };

    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (!session) {
        setLoggedIn(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [verifyAdmin]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginLoading(true);
    setError('');
    setMessage('');

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (loginError || !data.user) {
      setError(loginError?.message || 'Login failed.');
      setLoginLoading(false);
      return;
    }

    const isAdmin = await verifyAdmin(data.user.id);

    if (!isAdmin) {
      setLoginLoading(false);
      return;
    }

    setMessage('Admin login successful.');
    setPassword('');
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setApplications([]);
    setMessage('');
    setError('');
  };

  const updateApplicationStatus = async (
    applicationId: string,
    status: 'approved' | 'rejected'
  ) => {
    const action = status === 'approved' ? 'approve' : 'reject';

    if (!window.confirm(`Are you sure you want to ${action} this application?`)) {
      return;
    }

    setBusyId(applicationId);
    setError('');
    setMessage('');

    const { error: updateError } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', applicationId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(`Application ${status} successfully.`);
      await loadApplications();
    }

    setBusyId(null);
  };

  const issueOffer = async (applicationId: string) => {
    if (
      !window.confirm(
        'Issue an offer for this applicant? The portal deadline will be set to 14 days after issuance.'
      )
    ) {
      return;
    }

    setBusyId(applicationId);
    setError('');
    setMessage('');

    const { data, error: functionError } =
      await supabase.functions.invoke('issue-offer', {
        body: { application_id: applicationId },
      });

    if (functionError) {
      setError(functionError.message || 'Could not issue offer.');
    } else if (data?.error) {
      setError(data.error);
    } else {
      setMessage(
        `Offer issued successfully. Intern ID: ${data?.intern_id || 'Created'}`
      );
      await loadApplications();
    }

    setBusyId(null);
  };

  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      application.full_name?.toLowerCase().includes(searchText) ||
      application.email?.toLowerCase().includes(searchText) ||
      application.intern_id?.toLowerCase().includes(searchText) ||
      application.program?.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === 'all' || application.status === filter;

    return matchesSearch && matchesFilter;
  });

  const total = applications.length;
  const pending = applications.filter((a) => a.status === 'pending').length;
  const approved = applications.filter((a) => a.status === 'approved').length;
  const rejected = applications.filter((a) => a.status === 'rejected').length;

  const formatDate = (date: string | null) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8F4]">
        <p className="font-semibold text-[#355E3B]">Checking admin session...</p>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8F4] px-5 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[#E0E9DE] bg-white p-8 shadow-lg">
          <button
            onClick={onBack}
            className="mb-7 text-sm font-semibold text-[#355E3B] hover:underline"
          >
            ← Back to Website
          </button>

          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2E8] text-2xl font-black text-[#355E3B]">
              A
            </div>

            <h1 className="text-2xl font-black text-[#24452B]">
              ARSFAMTECH
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Administration Portal
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Admin Gmail
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#355E3B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#355E3B]"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-lg bg-[#355E3B] px-5 py-3 font-bold text-white transition hover:bg-[#24452B] disabled:opacity-60"
            >
              {loginLoading ? 'Signing in...' : 'Admin Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-400">
            Secure access for authorized administrators only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8F4]">
      <header className="border-b border-[#E0E9DE] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div>
            <h1 className="text-xl font-black tracking-wide text-[#24452B]">
              ARSFAMTECH
            </h1>
            <p className="text-sm text-gray-500">Admin Dashboard</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={loadApplications}
              disabled={loading}
              className="rounded-lg border border-[#355E3B] px-4 py-2 text-sm font-bold text-[#355E3B] hover:bg-[#EAF2E8] disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>

            <button
              onClick={onBack}
              className="rounded-lg border border-[#355E3B] px-4 py-2 text-sm font-bold text-[#355E3B] hover:bg-[#EAF2E8]"
            >
              Website
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-[#355E3B] px-4 py-2 text-sm font-bold text-white hover:bg-[#24452B]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-[#24452B]">
            Applications Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Review applicants, manage approvals and issue internship offers.
          </p>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Applications', value: total },
            { label: 'Pending', value: pending },
            { label: 'Approved', value: approved },
            { label: 'Rejected', value: rejected },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#E0E9DE] bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-gray-500">
                {item.label}
              </p>
              <p className="mt-2 text-3xl font-black text-[#355E3B]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-xl border border-[#E0E9DE] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
            <h3 className="text-lg font-bold text-[#24452B]">
              Applicant Records
            </h3>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, field or ID..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#355E3B] sm:w-72"
              />

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#355E3B]"
              >
                <option value="all">All Applications</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading && applications.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              Loading applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No applications found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-[#F5F8F4] text-xs uppercase tracking-wide text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Program</th>
                    <th className="px-5 py-4">Education</th>
                    <th className="px-5 py-4">Applied</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Intern ID / Deadline</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredApplications.map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      <td className="px-5 py-5">
                        <p className="font-bold text-gray-900">
                          {application.full_name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {application.email}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {application.whatsapp || application.city || ''}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-gray-700">
                        {application.program || 'Not specified'}
                      </td>

                      <td className="px-5 py-5 text-gray-700">
                        <p>{application.qualification || '—'}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {application.institute || ''}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-gray-600">
                        {formatDate(application.applied_at)}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            application.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : application.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        {application.intern_id ? (
                          <>
                            <p className="font-bold text-[#355E3B]">
                              {application.intern_id}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Deadline: {formatDate(application.portal_deadline_at)}
                            </p>
                          </>
                        ) : (
                          <span className="text-gray-400">Not issued</span>
                        )}
                      </td>

                      <td className="px-5 py-5">
                        <div className="flex flex-wrap gap-2">
                          {application.status === 'pending' && (
                            <>
                              <button
                                onClick={() =>
                                  updateApplicationStatus(application.id, 'approved')
                                }
                                disabled={busyId === application.id}
                                className="rounded-md bg-green-700 px-3 py-2 text-xs font-bold text-white hover:bg-green-800 disabled:opacity-50"
                              >
                                Approve
                              </button>

                              <button
                                onClick={() =>
                                  updateApplicationStatus(application.id, 'rejected')
                                }
                                disabled={busyId === application.id}
                                className="rounded-md bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {application.status === 'approved' &&
                            !application.offer_letter_issued_at && (
                              <button
                                onClick={() => issueOffer(application.id)}
                                disabled={busyId === application.id}
                                className="rounded-md bg-[#355E3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#24452B] disabled:opacity-50"
                              >
                                {busyId === application.id
                                  ? 'Processing...'
                                  : 'Issue Offer'}
                              </button>
                            )}

                          {application.offer_letter_issued_at && (
                            <span className="text-xs font-semibold text-green-700">
                              Offer Issued
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
            Showing {filteredApplications.length} of {applications.length} applications
          </div>
        </section>
      </main>
    </div>
  );
}

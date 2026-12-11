
import { useState, type FormEvent } from 'react';

interface PortalLoginProps {
  onBack: () => void;
  onAdminLogin: () => void;
  onInternLogin: (email: string, internId: string) => Promise<void>;
}

export default function PortalLogin({
  onBack,
  onAdminLogin,
  onInternLogin,
}: PortalLoginProps) {
  const [email, setEmail] = useState('');
  const [internId, setInternId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setError('');
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanInternId = internId.trim().toUpperCase();

      await onInternLogin(cleanEmail, cleanInternId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8F4] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        <button
          type="button"
          onClick={onBack}
          className="mb-6 text-sm font-semibold text-[#355E3B] hover:underline"
        >
          ← Back to Website
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-[#E2EAE0] p-8">

          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#EAF2E8] flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✦</span>
            </div>

            <h1 className="text-2xl font-bold text-[#24452A]">
              Internship Portal
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Access your ARSFAMTECH internship journey.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Registered Email
              </label>

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#355E3B] focus:ring-2 focus:ring-[#355E3B]/10 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Intern ID
              </label>

              <input
                type="text"
                required
                autoComplete="off"
                value={internId}
                onChange={(e) => setInternId(e.target.value.toUpperCase())}
                placeholder="Example: ARS-2026-000001"
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#355E3B] focus:ring-2 focus:ring-[#355E3B]/10 disabled:bg-gray-100"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#355E3B] hover:bg-[#24452A] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 transition"
            >
              {loading ? 'Verifying Details...' : 'Intern Login →'}
            </button>

          </form>

          <div className="relative my-7">
            <div className="border-t border-gray-200" />
            <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-3 text-xs text-gray-400">
              ADMIN ACCESS
            </span>
          </div>

          <button
            type="button"
            onClick={onAdminLogin}
            disabled={loading}
            className="w-full rounded-xl border border-[#355E3B] text-[#355E3B] hover:bg-[#EAF2E8] disabled:opacity-60 font-semibold py-3 transition"
          >
            Admin Login
          </button>

          <p className="text-center text-xs text-gray-400 mt-7">
            ARSFAMTECH · Learn. Build. Innovate.
          </p>

        </div>
      </div>
    </div>
  );
}

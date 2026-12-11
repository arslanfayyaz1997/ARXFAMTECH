
import { useState } from 'react';

interface PortalLoginProps {
  onBack: () => void;
  onAdminLogin: () => void;
  onInternLogin: (email: string, internId: string) => void;
}

export default function PortalLogin({
  onBack,
  onAdminLogin,
  onInternLogin,
}: PortalLoginProps) {
  const [email, setEmail] = useState('');
  const [internId, setInternId] = useState('');

  return (
    <div className="min-h-screen bg-[#F5F8F4] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        <button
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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onInternLogin(email.trim(), internId.trim());
            }}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Registered Email
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#355E3B] focus:ring-2 focus:ring-[#355E3B]/10"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Intern ID
              </label>

              <input
                type="text"
                required
                value={internId}
                onChange={(e) => setInternId(e.target.value)}
                placeholder="Example: ARS-2026-000001"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#355E3B] focus:ring-2 focus:ring-[#355E3B]/10"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#355E3B] hover:bg-[#24452A] text-white font-semibold py-3.5 transition"
            >
              Intern Login →
            </button>
          </form>

          <div className="relative my-7">
            <div className="border-t border-gray-200" />
            <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-3 text-xs text-gray-400">
              ADMIN ACCESS
            </span>
          </div>

          <button
            onClick={onAdminLogin}
            className="w-full rounded-xl border border-[#355E3B] text-[#355E3B] hover:bg-[#EAF2E8] font-semibold py-3 transition"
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

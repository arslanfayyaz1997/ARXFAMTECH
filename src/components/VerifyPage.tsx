
import { FormEvent, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ShieldCheck,
  Search,
  FileCheck2,
  Award,
  FileText,
  CheckCircle2,
  XCircle,
  Loader2
} from 'lucide-react';

type DocumentType = 'offer_letter' | 'lor' | 'certificate';

type VerifyResult = {
  valid: boolean;
  document_type: DocumentType;
  document_name: string;
  full_name: string;
  intern_id: string;
  program: string;
  issue_date: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: string;
  message?: string;
};

const documents: {
  id: DocumentType;
  label: string;
  icon: typeof FileCheck2;
  description: string;
}[] = [
  {
    id: 'offer_letter',
    label: 'Offer Letter',
    icon: FileCheck2,
    description: 'Internship selection and offer confirmation'
  },
  {
    id: 'lor',
    label: 'Letter of Recommendation',
    icon: FileText,
    description: 'Recommendation issued by ARSFAMTECH'
  },
  {
    id: 'certificate',
    label: 'Certificate',
    icon: Award,
    description: 'Successful internship completion'
  }
];

function getDocumentType(value: string | null): DocumentType {
  if (
    value === 'offer_letter' ||
    value === 'lor' ||
    value === 'certificate'
  ) {
    return value;
  }

  return 'certificate';
}

export default function VerifyPage() {
  const params = new URLSearchParams(window.location.search);

  const initialId =
    params.get('intern_id') ||
    params.get('certificate') ||
    '';

  const initialType = getDocumentType(
    params.get('type') || params.get('document')
  );

  const initialDocumentId =
    params.get('document_id') || '';

  const [internId, setInternId] = useState(
    initialId.toUpperCase()
  );

  const [documentType, setDocumentType] =
    useState<DocumentType>(initialType);

  const [documentId, setDocumentId] =
    useState(initialDocumentId);

  const [result, setResult] =
    useState<VerifyResult | null>(null);

  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);

  const verify = async (event?: FormEvent) => {
    event?.preventDefault();

    const cleanId = internId.trim().toUpperCase();

    if (!cleanId) {
      setError('Please enter a valid Intern ID.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('verify-document', {
          body: {
            intern_id: cleanId,
            document_type: documentType,
            document_id: documentId.trim() || null
          }
        });

      if (functionError) {
        throw functionError;
      }

      if (
        !data ||
        typeof data.valid !== 'boolean'
      ) {
        throw new Error(
          'Verification service returned an invalid response.'
        );
      }

      setResult(data as VerifyResult);

      const next = new URL(window.location.href);

      next.searchParams.set('intern_id', cleanId);
      next.searchParams.set('type', documentType);

      if (documentId.trim()) {
        next.searchParams.set(
          'document_id',
          documentId.trim()
        );
      } else {
        next.searchParams.delete('document_id');
      }

      next.searchParams.delete('document');

      window.history.replaceState(
        {},
        '',
        next.toString()
      );

    } catch (err) {
      console.error(
        'Document verification failed:',
        err
      );

      setError(
        'Verification service is not available right now. Please try again later.'
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      void verify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen bg-[#F4F7F3] px-4 py-10 text-[#183B22] sm:py-16">
      <div className="mx-auto max-w-3xl">

        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E4EEE3] text-[#355E3B]">
            <ShieldCheck size={30} />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#66836A]">
            Official Document Check
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#24452A] sm:text-4xl">
            Document Verification
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
            Verify the authenticity of documents issued by ARSFAMTECH using the Intern ID printed on the document or its QR code.
          </p>
        </header>

        <section className="rounded-2xl border border-[#DCE7DC] bg-white p-5 shadow-sm sm:p-8">

          <h2 className="text-sm font-bold uppercase tracking-wider text-[#55745A]">
            Select document type
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">

            {documents.map(item => {
              const Icon = item.icon;
              const active = documentType === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDocumentType(item.id);
                    setDocumentId('');
                    setResult(null);
                    setError('');
                  }}
                  className={`rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-[#355E3B] bg-[#EFF5EE] ring-2 ring-[#355E3B]/10'
                      : 'border-slate-200 bg-white hover:border-[#9DB69F]'
                  }`}
                >
                  <Icon
                    className={
                      active
                        ? 'text-[#355E3B]'
                        : 'text-slate-400'
                    }
                    size={23}
                  />

                  <span className="mt-3 block text-sm font-bold text-[#24452A]">
                    {item.label}
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    {item.description}
                  </span>
                </button>
              );
            })}

          </div>

          <form onSubmit={verify} className="mt-7">

            <label
              htmlFor="intern-id"
              className="block text-sm font-semibold text-[#24452A]"
            >
              Intern ID
            </label>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row">

              <input
                id="intern-id"
                value={internId}
                onChange={e =>
                  setInternId(e.target.value.toUpperCase())
                }
                placeholder="e.g. ARS-2026-******"
                className="min-w-0 flex-1 rounded-lg border border-[#D7E3D8] bg-white px-4 py-3 text-sm outline-none focus:border-[#355E3B] focus:ring-2 focus:ring-[#355E3B]/15"
              />

              <button
                disabled={loading}
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#355E3B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#294B2E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Search size={17} />
                )}

                {loading ? 'Checking...' : 'Verify Document'}
              </button>

            </div>

            {documentId && (
              <p className="mt-3 break-all text-xs text-slate-500">
                Document ID: {documentId}
              </p>
            )}

          </form>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {result && (
            <div
              className={`mt-7 overflow-hidden rounded-xl border ${
                result.valid
                  ? 'border-emerald-200'
                  : 'border-red-200'
              }`}
            >

              <div
                className={`flex items-center gap-3 px-5 py-4 ${
                  result.valid
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-red-50 text-red-800'
                }`}
              >
                {result.valid ? (
                  <CheckCircle2 size={25} />
                ) : (
                  <XCircle size={25} />
                )}

                <div>
                  <p className="font-extrabold tracking-wide">
                    {result.valid
                      ? 'VALID DOCUMENT'
                      : 'INVALID / NOT VERIFIED'}
                  </p>

                  <p className="text-xs opacity-80">
                    {result.message || result.status}
                  </p>
                </div>
              </div>

              <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Document
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {result.document_name}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Full Name
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {result.full_name}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Intern ID
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {result.intern_id}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Program
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {result.program}
                  </dd>
                </div>

                {result.start_date && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Start Date
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {result.start_date}
                    </dd>
                  </div>
                )}

                {result.end_date && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      End Date
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {result.end_date}
                    </dd>
                  </div>
                )}

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Issue Date
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {result.issue_date || 'Not issued'}
                  </dd>
                </div>

              </dl>
            </div>
          )}

        </section>

        <footer className="mt-6 text-center text-xs text-slate-500">
          ARSFAMTECH · Official Document Verification · Only issued and approved documents can be verified as valid.
        </footer>

      </div>
    </main>
  );
}

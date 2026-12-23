import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import {
  Award,
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Clock3,
  CreditCard,
  Copy,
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
  Star,
  Target,
  X,
} from 'lucide-react';


declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

let pdfJsLoadingPromise: Promise<any> | null = null;

const loadPdfJsFromCdn = (): Promise<any> => {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfJsLoadingPromise) return pdfJsLoadingPromise;

  pdfJsLoadingPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById('arsfamtech-pdfjs-cdn') as HTMLScriptElement | null;
    const script = existingScript || document.createElement('script');

    const handleLoad = () => {
      if (!window.pdfjsLib) {
        pdfJsLoadingPromise = null;
        reject(new Error('PDF.js loaded but its browser API was not found.'));
        return;
      }
      resolve(window.pdfjsLib);
    };

    const handleError = () => {
      pdfJsLoadingPromise = null;
      reject(new Error('Could not load the PDF preview library.'));
    };

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (!existingScript) {
      script.id = 'arsfamtech-pdfjs-cdn';
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return pdfJsLoadingPromise;
};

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
  certificate_pdf_path?: string | null;
  lor_pdf_path?: string | null;
  admin_notes: string | null;
  test_mode?: boolean;
  profile_photo_path?: string | null;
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
  attempt_number?: number | null;
  status?: string | null;
};

type McqQuestion = {
  id: string;
  question_order: number;
  question_text: string;
  options: string[] | Record<string, string>;
};

type McqTest = {
  id: string;
  field: string | null;
  status: string;
};

type McqReviewItem = {
  id: string;
  question_text: string;
  options: string[];
  selected_answer: string;
  correct_answer: string;
  explanation: string;
  is_correct: boolean;
};

type McqResult = {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  attemptNumber: number;
  review: McqReviewItem[];
  completedAt: string;
};

type Tab =
  | 'overview'
  | 'lor'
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

const parseLocalDate = (value: string) => {
  // Date-only values from Supabase are calendar dates, not UTC timestamps.
  // Parse them locally to prevent a one-day timezone shift.
  const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    );
  }

  return new Date(value);
};

const formatDate = (value?: string | null) => {
  if (!value) return 'Not available';

  const date = parseLocalDate(value);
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

const downloadDocument = async (url?: string | null, fileName = 'ARSFAMTECH-Project-Guide.pdf') => {
  if (!url) return;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Download request failed');
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch (error) {
    console.error('Project guide download error:', error);
    openDocument(url);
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
  const tabStorageKey = `arsfamtech:intern:last-tab:${intern.application_id}`;
  const validTabs: Tab[] = ['overview', 'lor', 'internship', 'mcq', 'project', 'payment', 'certificate'];
  // Every new portal open starts on Overview. In-session navigation still
  // works normally, but an old URL hash/localStorage/server tab cannot force
  // the intern directly into Final Project or another workflow section.
  const getSavedTab = (): Tab => 'overview';
  const [activeTab, setActiveTab] = useState<Tab>(getSavedTab);
  const activeTabRef = useRef<Tab>(activeTab);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [application, setApplication] = useState<Application | null>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [profilePhotoBusy, setProfilePhotoBusy] = useState(false);
  const [profilePhotoMessage, setProfilePhotoMessage] = useState('');
  const [project, setProject] = useState<InternProject | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [attempts, setAttempts] = useState<McqAttempt[]>([]);
  const [offerPreviewUrl, setOfferPreviewUrl] = useState<string | null>(null);
  const [offerDownloadBusy, setOfferDownloadBusy] = useState(false);
  const [offerPreviewStatus, setOfferPreviewStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [offerPreviewError, setOfferPreviewError] = useState('');
  const [offerPreviewRetry, setOfferPreviewRetry] = useState(0);
  const offerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [lorPreviewUrl, setLorPreviewUrl] = useState<string | null>(null);
  const [lorPreviewStatus, setLorPreviewStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [lorPreviewError, setLorPreviewError] = useState('');
  const [lorPreviewRetry, setLorPreviewRetry] = useState(0);
  const lorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [certificatePreviewStatus, setCertificatePreviewStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [certificatePreviewError, setCertificatePreviewError] = useState('');
  const [certificatePreviewRetry, setCertificatePreviewRetry] = useState(0);
  const certificateCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: any = null;
    let pdfDocument: any = null;
    let renderTask: any = null;

    // The canvas exists only while the My Internship tab is mounted.
    // Re-run when the intern opens that tab, even if the URL loaded earlier.
    if (!offerPreviewUrl || activeTab !== 'internship') {
      return () => {
        cancelled = true;
      };
    }

    const renderOfferLetter = async () => {
      setOfferPreviewStatus('loading');
      setOfferPreviewError('');

      try {
        const canvas = offerCanvasRef.current;
        if (!canvas) throw new Error('The offer letter preview area is not ready.');

        // Fetch the signed Supabase URL first, as in the working Internlytic flow.
        // Passing PDF bytes to PDF.js avoids its separate cross-origin URL request.
        const response = await fetch(offerPreviewUrl);
        if (!response.ok) {
          throw new Error(`Offer letter could not be fetched (${response.status}).`);
        }

        const pdfBlob = await response.blob();
        if (!pdfBlob.size) throw new Error('The offer letter file is empty.');

        const pdfBytes = new Uint8Array(await pdfBlob.arrayBuffer());
        const pdfSignature = String.fromCharCode(...pdfBytes.slice(0, 5));
        if (pdfSignature !== '%PDF-') {
          throw new Error('The stored offer letter is not a valid PDF file.');
        }
        if (cancelled) return;

        const pdfjs = await loadPdfJsFromCdn();
        if (cancelled) return;

        pdfjs.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        loadingTask = pdfjs.getDocument({ data: pdfBytes });
        pdfDocument = await loadingTask.promise;
        if (cancelled) return;

        const page = await pdfDocument.getPage(1);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const availableWidth = canvas.parentElement?.clientWidth || 430;
        const targetWidth = Math.min(860, Math.max(320, availableWidth * 2));
        const viewport = page.getViewport({ scale: targetWidth / baseViewport.width });
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Could not prepare the offer letter preview.');

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.style.width = '100%';
        canvas.style.height = 'auto';

        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;
        if (!cancelled) setOfferPreviewStatus('ready');
      } catch (error: any) {
        if (cancelled) return;
        console.error('Offer letter preview failed:', error);
        setOfferPreviewError(error?.message || 'The offer letter preview could not be loaded.');
        setOfferPreviewStatus('error');
      }
    };

    void renderOfferLetter();

    return () => {
      cancelled = true;
      try { renderTask?.cancel(); } catch { /* render may already be complete */ }
      try { void pdfDocument?.destroy(); } catch { /* PDF may already be destroyed */ }
      try { void loadingTask?.destroy(); } catch { /* loading may already be complete */ }
    };
  }, [offerPreviewUrl, activeTab, offerPreviewRetry]);

  const [certificatePreviewUrl, setCertificatePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: any = null;
    let pdfDocument: any = null;
    let renderTask: any = null;
    if (!lorPreviewUrl || activeTab !== 'lor') return () => { cancelled = true; };
    const renderPdf = async () => {
      setLorPreviewStatus('loading'); setLorPreviewError('');
      try {
        const canvas = lorCanvasRef.current;
        if (!canvas) throw new Error('The LOR preview area is not ready.');
        const response = await fetch(lorPreviewUrl);
        if (!response.ok) throw new Error(`LOR could not be fetched (${response.status}).`);
        const blob = await response.blob();
        if (!blob.size) throw new Error('The LOR file is empty.');
        const bytes = new Uint8Array(await blob.arrayBuffer());
        if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('The stored LOR is not a valid PDF file.');
        if (cancelled) return;
        const pdfjs = await loadPdfJsFromCdn(); if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        loadingTask = pdfjs.getDocument({ data: bytes }); pdfDocument = await loadingTask.promise;
        const page = await pdfDocument.getPage(1); if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const width = Math.min(860, Math.max(320, (canvas.parentElement?.clientWidth || 430) * 2));
        const viewport = page.getViewport({ scale: width / base.width });
        const context = canvas.getContext('2d'); if (!context) throw new Error('Could not prepare the LOR preview.');
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height); canvas.style.width = '100%'; canvas.style.height = 'auto';
        renderTask = page.render({ canvasContext: context, viewport }); await renderTask.promise;
        if (!cancelled) setLorPreviewStatus('ready');
      } catch (error: any) { if (!cancelled) { console.error('LOR preview failed:', error); setLorPreviewError(error?.message || 'The LOR preview could not be loaded.'); setLorPreviewStatus('error'); } }
    };
    void renderPdf();
    return () => { cancelled = true; try { renderTask?.cancel(); } catch {} try { void pdfDocument?.destroy(); } catch {} try { void loadingTask?.destroy(); } catch {} };
  }, [lorPreviewUrl, activeTab, lorPreviewRetry]);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: any = null;
    let pdfDocument: any = null;
    let renderTask: any = null;
    if (!certificatePreviewUrl || activeTab !== 'certificate') return () => { cancelled = true; };
    const renderPdf = async () => {
      setCertificatePreviewStatus('loading'); setCertificatePreviewError('');
      try {
        const canvas = certificateCanvasRef.current;
        if (!canvas) throw new Error('The certificate preview area is not ready.');
        const response = await fetch(certificatePreviewUrl);
        if (!response.ok) throw new Error(`Certificate could not be fetched (${response.status}).`);
        const blob = await response.blob();
        if (!blob.size) throw new Error('The certificate file is empty.');
        const bytes = new Uint8Array(await blob.arrayBuffer());
        if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('The stored certificate is not a valid PDF file.');
        if (cancelled) return;
        const pdfjs = await loadPdfJsFromCdn(); if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        loadingTask = pdfjs.getDocument({ data: bytes }); pdfDocument = await loadingTask.promise;
        const page = await pdfDocument.getPage(1); if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const width = Math.min(860, Math.max(320, (canvas.parentElement?.clientWidth || 430) * 2));
        const viewport = page.getViewport({ scale: width / base.width });
        const context = canvas.getContext('2d'); if (!context) throw new Error('Could not prepare the certificate preview.');
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height); canvas.style.width = '100%'; canvas.style.height = 'auto';
        renderTask = page.render({ canvasContext: context, viewport }); await renderTask.promise;
        if (!cancelled) setCertificatePreviewStatus('ready');
      } catch (error: any) { if (!cancelled) { console.error('Certificate preview failed:', error); setCertificatePreviewError(error?.message || 'The certificate preview could not be loaded.'); setCertificatePreviewStatus('error'); } }
    };
    void renderPdf();
    return () => { cancelled = true; try { renderTask?.cancel(); } catch {} try { void pdfDocument?.destroy(); } catch {} try { void loadingTask?.destroy(); } catch {} };
  }, [certificatePreviewUrl, activeTab, certificatePreviewRetry]);

  const [projectInstructionsUrl, setProjectInstructionsUrl] = useState<string | null>(null);
  const [projectGenerationBusy, setProjectGenerationBusy] = useState(false);
  const [projectGenerationMessage, setProjectGenerationMessage] = useState('');
  const [mcqTest, setMcqTest] = useState<McqTest | null>(null);
  const [mcqAttemptId, setMcqAttemptId] = useState<string | null>(null);
  const [mcqQuestions, setMcqQuestions] = useState<McqQuestion[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqBusy, setMcqBusy] = useState(false);
  const [mcqMessage, setMcqMessage] = useState('');
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const mcqResultStorageKey = `arsfamtech:intern:mcq-result:${intern.application_id}`;
  const [mcqResult, setMcqResult] = useState<McqResult | null>(() => {
    try {
      const saved = window.localStorage.getItem(mcqResultStorageKey);
      return saved ? JSON.parse(saved) as McqResult : null;
    } catch {
      return null;
    }
  });
  const [submissionBusy, setSubmissionBusy] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState('');
  const [selectedProjectFileName, setSelectedProjectFileName] = useState('');
  const [replaceProjectMode, setReplaceProjectMode] = useState(false);
  const [submissionHistory, setSubmissionHistory] = useState<any[]>([]);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');
  const [selectedPaymentFile, setSelectedPaymentFile] = useState<File | null>(null);
  const [paymentPreviewUrl, setPaymentPreviewUrl] = useState<string | null>(null);
  const [experienceMessage, setExperienceMessage] = useState('');
  const [experienceRating, setExperienceRating] = useState(5);
  const [experienceConsent, setExperienceConsent] = useState(false);
  const [experienceRecord, setExperienceRecord] = useState<any>(null);
  const [experienceBusy, setExperienceBusy] = useState(false);
  const [experienceNotice, setExperienceNotice] = useState('');
  const [experienceError, setExperienceError] = useState('');
  const [experienceLoading, setExperienceLoading] = useState(false);
  const [showGraduationCelebration, setShowGraduationCelebration] = useState(false);

  useEffect(() => {
    return () => {
      if (paymentPreviewUrl) URL.revokeObjectURL(paymentPreviewUrl);
    };
  }, [paymentPreviewUrl]);

  useEffect(() => {
    if (loading || (payment?.status || '').toLowerCase() !== 'approved') {
      setShowGraduationCelebration(false);
      return;
    }

    // Celebrate as soon as this intern's own payment is confirmed, including
    // when they return to the portal after the admin has approved it.
    setShowGraduationCelebration(true);
    const timer = window.setTimeout(() => setShowGraduationCelebration(false), 6500);
    return () => window.clearTimeout(timer);
  }, [loading, payment?.status, intern.application_id]);

  useEffect(() => {
    if (activeTab !== 'certificate') return;

    let cancelled = false;

    // Clear any previous intern's review before requesting the current intern's data.
    setExperienceRecord(null);
    setExperienceMessage('');
    setExperienceConsent(false);
    setExperienceRating(5);
    setExperienceNotice('');
    setExperienceError('');
    setExperienceLoading(true);

    const loadExperience = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('intern-experience', {
          body: {
            action: 'get_own',
            application_id: intern.application_id,
            email: intern.email,
            intern_id: intern.intern_id,
          },
        });

        if (error) throw error;
        if (cancelled) return;

        if (data?.success && data?.experience) {
          setExperienceRecord(data.experience);
          setExperienceMessage(data.experience.message || '');
          setExperienceConsent(Boolean(data.experience.consent_public));
          setExperienceRating(data.experience.rating || 5);
        }
      } catch (e) {
        if (!cancelled) console.error('Experience could not be loaded:', e);
      } finally {
        if (!cancelled) setExperienceLoading(false);
      }
    };

    void loadExperience();

    return () => {
      cancelled = true;
    };
  }, [activeTab, intern.application_id, intern.email, intern.intern_id]);

  const submitExperience = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (experienceMessage.trim().length < 10) { setExperienceError('Please write at least 10 characters.'); return; }
    setExperienceBusy(true); setExperienceError(''); setExperienceNotice('');
    try {
      const { data, error } = await supabase.functions.invoke('intern-experience', {
        body: { action: 'submit', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id, message: experienceMessage.trim(), rating: experienceRating, consent_public: experienceConsent },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Your experience could not be saved.');
      setExperienceRecord(data.experience);
      setExperienceNotice('Your message has been submitted to the ARSFAMTECH team for review.');
    } catch (e: any) {
      console.error('Experience submission error:', e);

      let errorMessage = e?.message || 'Your message could not be submitted.';
      const response = e?.context;

      // Supabase FunctionsHttpError exposes the server Response as `context`.
      // Read its body so validation/auth/database errors are visible instead
      // of showing only the generic Edge Function message.
      if (response && typeof response.clone === 'function') {
        try {
          const responseText = await response.clone().text();
          if (responseText) {
            try {
              const payload = JSON.parse(responseText);
              errorMessage = payload.error || payload.message || responseText;
              if (payload.stage) errorMessage += ` (Stage: ${payload.stage})`;
              if (payload.code) errorMessage += ` (Code: ${payload.code})`;
              if (payload.details) errorMessage += ` — ${payload.details}`;
            } catch {
              errorMessage = responseText;
            }
          }
          errorMessage = `HTTP ${response.status}: ${errorMessage}`;
        } catch (readError) {
          console.error('Could not read experience error response:', readError);
        }
      } else if (
        e?.name === 'FunctionsFetchError' ||
        /failed to send a request/i.test(errorMessage)
      ) {
        // A fetch/preflight failure happens before the Edge Function handler,
        // so it may produce no function invocation log at all.
        errorMessage =
          'The browser could not reach the intern-experience function. This is usually a deployment, URL, network, or CORS/OPTIONS preflight issue (the function may not receive the request). Check the Network tab for the OPTIONS request status.';
      }

      setExperienceError(errorMessage);
    }
    finally { setExperienceBusy(false); }
  };

  const deleteExperience = async () => {
    if (!window.confirm('Delete your experience message permanently?')) return;
    setExperienceBusy(true); setExperienceError(''); setExperienceNotice('');
    try {
      const { data, error } = await supabase.functions.invoke('intern-experience', {
        body: { action: 'delete_own', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Your message could not be deleted.');
      setExperienceRecord(null); setExperienceMessage(''); setExperienceRating(5); setExperienceConsent(false);
      setExperienceNotice('Your message has been deleted.');
    } catch (e: any) { setExperienceError(e?.message || 'Your message could not be deleted.'); }
    finally { setExperienceBusy(false); }
  };

  const [logoutLoading, setLogoutLoading] = useState(false);
  const mcqResultStateIsPassed = () => Boolean(mcqResult?.passed);

  const loadDashboard = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    // Do not leave a previous intern's certificate details visible during a fresh load.
    setPayment(null);
    setCertificate(null);
    setCertificatePreviewUrl(null);
    setCertificatePreviewStatus('idle');
    setCertificatePreviewError('');

    setLoadError('');

    try {
      const appResult = await supabase
        .from('applications')
        .select(
          'id,full_name,email,intern_id,status,program,city,internship_start_date,internship_end_date,offer_letter_issued_at,offer_letter_path,certificate_pdf_path,lor_pdf_path,admin_notes,test_mode,profile_photo_path'
        )
        .eq('id', intern.application_id)
        .maybeSingle();

      // Fetch authoritative state first. This endpoint uses the verified intern
      // identity and service role, so desktop/mobile RLS differences cannot
      // hide a passed MCQ or an existing project submission.
      let serverState: any = null;
      try {
        const { data: stateData, error: stateError } = await supabase.functions.invoke('generate-project', {
          body: { action: 'get-state', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id },
        });
        if (stateError) throw stateError;
        if (!stateData?.success) throw new Error(stateData?.error || 'Could not load your saved internship progress.');
        serverState = stateData;
        // Deliberately ignore portal_state.last_tab on initial load. The intern
        // always lands on Overview; navigation choices are only for this session.
      } catch (stateError) {
        console.error('Could not load authoritative intern progress:', stateError);
        throw stateError;
      }

      if (appResult.error && !serverState?.application) throw appResult.error;
      const directApplication = (appResult.data || {}) as Partial<Application>;
      const serverApplication = (serverState?.application || {}) as Partial<Application>;
      const app = {
        ...directApplication,
        ...serverApplication,
        // Apps Script writes these fields directly to public.applications.
        // Preserve them from the direct row if the progress endpoint returns
        // a partial application projection without offer-letter columns.
        offer_letter_path:
          directApplication.offer_letter_path || serverApplication.offer_letter_path || null,
        certificate_pdf_path:
          directApplication.certificate_pdf_path || serverApplication.certificate_pdf_path || null,
        lor_pdf_path:
          directApplication.lor_pdf_path || serverApplication.lor_pdf_path || null,
        offer_letter_issued_at:
          directApplication.offer_letter_issued_at || serverApplication.offer_letter_issued_at || null,
        internship_start_date:
          directApplication.internship_start_date || serverApplication.internship_start_date || null,
        internship_end_date:
          directApplication.internship_end_date || serverApplication.internship_end_date || null,
      } as Application;
      setApplication(app);
      if (app.profile_photo_path) {
        const { data: photoUrlData, error: photoUrlError } = await supabase.storage
          .from('intern-profile-photos')
          .createSignedUrl(app.profile_photo_path, 60 * 60);
        if (photoUrlError) console.warn('Could not load profile photo:', photoUrlError.message);
        setProfilePhotoUrl(photoUrlData?.signedUrl || null);
      } else {
        setProfilePhotoUrl(null);
      }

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
            .not('submitted_at', 'is', null)
            .order('submitted_at', { ascending: false }),
        ]);

      // Project data is resolved below through the secure server endpoint as well.
      setPayment(serverState ? serverState.payment as Payment | null : paymentResult.error ? null : paymentResult.data as Payment | null);
      setCertificate(
        serverState ? serverState.certificate as Certificate | null : certificateResult.error
          ? null
          : certificateResult.data as Certificate | null
      );
      const loadedAttempts = serverState ? (serverState.attempts as McqAttempt[] || []) : mcqResult.error ? [] : (mcqResult.data as McqAttempt[] || []);
      setAttempts(loadedAttempts);
      // Restore the pass state from the server record if the intern opens the portal on another device.
      const passedAttemptIndex = loadedAttempts.findIndex((item) =>
        Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50
      );
      if (passedAttemptIndex >= 0 && !mcqResultStateIsPassed()) {
        const passedAttempt = loadedAttempts[passedAttemptIndex];
        const total = Number(passedAttempt.total_questions || 0);
        const score = Number(passedAttempt.score || 0);
        const restoredResult: McqResult = {
          score,
          total,
          percentage: total ? (score / total) * 100 : 0,
          passed: true,
          attemptNumber: passedAttemptIndex + 1,
          review: [],
          completedAt: passedAttempt.submitted_at || new Date().toISOString(),
        };
        setMcqResult(restoredResult);
        try { window.localStorage.setItem(mcqResultStorageKey, JSON.stringify(restoredResult)); } catch { /* storage may be disabled */ }
      }
      // The assessment service keeps answer keys server-side; the browser receives only review-safe data.

      const resolveStorageUrl = async (bucket: string, path?: string | null) => {
        if (!path) return null;
        const cleanPath = String(path).trim().replace(/^\/+/, '');
        if (!cleanPath) return null;
        if (/^https?:\/\//i.test(cleanPath)) return cleanPath;

        const storage = supabase.storage.from(bucket);
        const { data, error } = await storage.createSignedUrl(cleanPath, 60 * 60 * 24);
        if (!error && data?.signedUrl) return data.signedUrl;

        console.error(`Could not create ${bucket} signed URL for ${cleanPath}:`, error);
        // Public buckets can still render if signed URL creation is unavailable.
        const publicUrl = storage.getPublicUrl(cleanPath)?.data?.publicUrl;
        return publicUrl || null;
      };

      // The object path is the source of truth. Do not require the issue-date
      // field as an extra gate: a valid uploaded PDF should still be previewed.
      setOfferPreviewUrl(
        app?.offer_letter_path
          ? await resolveStorageUrl('offer-letters', app.offer_letter_path)
          : null
      );
      setLorPreviewUrl(
        app?.lor_pdf_path
          ? await resolveStorageUrl('offer-letters', app.lor_pdf_path)
          : null
      );
      const loadedCertificate = serverState ? serverState.certificate as Certificate | null : certificateResult.error ? null : certificateResult.data as Certificate | null;
      const certificateIsIssued = Boolean(loadedCertificate && ['issued', 'approved', 'completed'].includes((loadedCertificate.status || '').toLowerCase()));
      const issuedCertificatePath = app?.certificate_pdf_path || (certificateIsIssued ? loadedCertificate?.pdf_url : null);
      setCertificatePreviewUrl(
        issuedCertificatePath
          ? await resolveStorageUrl(app?.certificate_pdf_path ? 'offer-letters' : 'certificates', issuedCertificatePath)
          : null
      );
      let loadedProject: InternProject | null = serverState ? serverState.project as InternProject | null : projectResult.error ? null : projectResult.data as InternProject | null;
      let projectGuideUrl: string | null = null;
      // Always ask the service-role endpoint for the assigned project. This also
      // recovers the project row when browser RLS hides it from the direct query.
      try {
        const { data: guideData, error: guideError } = await supabase.functions.invoke('generate-project', {
          body: { action: 'get-url', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id },
        });
        if (guideError) throw guideError;
        if (guideData?.success) {
          if (guideData.project) loadedProject = guideData.project as InternProject;
          if (guideData.signed_url) projectGuideUrl = guideData.signed_url;
        } else if (guideData?.error && guideData.error !== 'Your project PDF has not been generated yet.') {
          console.error('Project guide URL error:', guideData.error);
        }
      } catch (guideError) {
        console.error('Server could not prepare project guide URL:', guideError);
      }
      if (!projectGuideUrl && loadedProject?.instructions_pdf_path) {
        projectGuideUrl = await resolveStorageUrl('project-instructions', loadedProject.instructions_pdf_path);
      }
      setProject(loadedProject);
      setSubmissionHistory(Array.isArray(serverState?.submission_history) ? serverState.submission_history : []);
      setProjectInstructionsUrl(projectGuideUrl);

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

    const start = parseLocalDate(startDate);
    const end = parseLocalDate(endDate);
    const now = new Date();

    // Compare calendar dates, not elapsed hours. This avoids counting 15 days
    // when the inclusive internship period is exactly 14 calendar days.
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const DAY_MS = 86400000;

    const totalDays = Math.max(
      1,
      Math.round((endDay.getTime() - startDay.getTime()) / DAY_MS) + 1
    );

    const day = Math.min(
      totalDays,
      Math.max(1, Math.round((today.getTime() - startDay.getTime()) / DAY_MS) + 1)
    );

    const started = today >= startDay;
    const ended = today > endDay;

    return {
      day: started ? (ended ? totalDays : day) : 0,
      totalDays,
      remaining: ended ? 0 : started ? Math.max(0, totalDays - day) : totalDays,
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
    { id: 'project' as Tab, label: 'Final Project', icon: FolderKanban },
    { id: 'payment' as Tab, label: 'Payment', icon: CreditCard },
    { id: 'certificate' as Tab, label: 'Claimed Certificate', icon: Award },
  ];

  // Interns can access the overview and exactly one active workflow stage.
  // Stage changes are based on saved admin approvals, not on navigation clicks.
  const assessmentPassed = Boolean(mcqResult?.passed) || attempts.some((item) =>
    Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50
  );
  const projectApprovedForAccess = ['approved', 'completed'].includes((project?.status || '').toLowerCase());
  const paymentApprovedForAccess = (payment?.status || '').toLowerCase() === 'approved';
  const currentStageTab: Tab = !application?.offer_letter_issued_at
    ? 'internship'
    : !assessmentPassed
      ? 'mcq'
      : !projectApprovedForAccess
        ? 'project'
        : !paymentApprovedForAccess
          ? 'payment'
          : 'certificate';
  const tabOrder: Tab[] = ['overview', 'lor', 'internship', 'mcq', 'project', 'payment', 'certificate'];
  const canOpenTab = (tab: Tab) => tabOrder.indexOf(tab) !== -1 && tabOrder.indexOf(tab) <= tabOrder.indexOf(currentStageTab);

  const selectTab = (tab: Tab) => {
    if (!canOpenTab(tab)) {
      setMobileMenu(false);
      return;
    }
    if (tab !== activeTabRef.current) {
      activeTabRef.current = tab;
      setActiveTab(tab);
      try { window.localStorage.setItem(tabStorageKey, tab); } catch { /* storage may be unavailable */ }
      void supabase.functions.invoke('generate-project', { body: { action: 'set-tab', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id, tab } }).then(({ error }) => { if (error) console.error('Could not save portal section:', error); });
      window.history.pushState({ arsFamtechInternPortal: true, internTab: tab }, '', `#intern-${tab}`);
    }
    setMobileMenu(false);
  };

  useEffect(() => {
    if (!canOpenTab(activeTabRef.current)) {
      const nextTab: Tab = currentStageTab;
      activeTabRef.current = nextTab;
      setActiveTab(nextTab);
      try { window.localStorage.setItem(tabStorageKey, nextTab); } catch { /* storage may be unavailable */ }
      window.history.replaceState({ ...(window.history.state || {}), arsFamtechInternPortal: true, internTab: nextTab }, '', `#intern-${nextTab}`);
      void supabase.functions.invoke('generate-project', { body: { action: 'set-tab', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id, tab: nextTab } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [application?.offer_letter_issued_at, assessmentPassed, project?.status, payment?.status]);

  // Keep dashboard sections in browser history. Back/Forward changes the section,
  // never the authenticated portal session.
  useEffect(() => {
    const saved = getSavedTab();
    activeTabRef.current = saved;
    setActiveTab(saved);
    try { window.localStorage.setItem(tabStorageKey, saved); } catch { /* storage may be unavailable */ }
    window.history.replaceState({ ...(window.history.state || {}), arsFamtechInternPortal: true, internTab: saved }, '', `#intern-${saved}`);
    window.history.pushState({ arsFamtechInternPortal: true, internTab: saved }, '', `#intern-${saved}`);

    const handlePopState = (event: PopStateEvent) => {
      const stateTab = event.state?.arsFamtechInternPortal ? event.state.internTab as Tab : null;
      if (stateTab && validTabs.includes(stateTab) && canOpenTab(stateTab)) {
        activeTabRef.current = stateTab;
        setActiveTab(stateTab);
        try { window.localStorage.setItem(tabStorageKey, stateTab); } catch { /* storage may be unavailable */ }
        return;
      }
      // Prevent browser Back from leaving the portal. The intern exits only via Logout.
      const current = activeTabRef.current;
      window.history.pushState({ arsFamtechInternPortal: true, internTab: current }, '', `#intern-${current}`);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // The identity and storage key remain fixed for this mounted dashboard.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intern.application_id]);

  const goBack = () => {
    if (window.history.state?.arsFamtechInternPortal) {
      window.history.back();
    } else if (activeTabRef.current !== 'overview') {
      selectTab('overview');
    }
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await onLogout();
    } finally {
      setLogoutLoading(false);
    }
  };

  const uploadProfilePhoto = async (file: File | null) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfilePhotoMessage('Please choose a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfilePhotoMessage('Profile picture must be 5 MB or smaller.');
      return;
    }

    setProfilePhotoBusy(true);
    setProfilePhotoMessage('Uploading profile picture…');
    try {
      const path = `${intern.application_id}/profile-photo`;
      const { error: uploadError } = await supabase.storage
        .from('intern-profile-photos')
        .upload(path, file, { contentType: file.type, upsert: true, cacheControl: '3600' });
      if (uploadError) throw uploadError;

      const { data: saveData, error: saveError } = await supabase.rpc('set_own_profile_photo', {
        p_application_id: intern.application_id,
        p_profile_photo_path: path,
      });
      if (saveError) throw saveError;
      if (saveData === false) throw new Error('Your profile photo could not be linked to your account.');

      const { data: signedData, error: signedError } = await supabase.storage
        .from('intern-profile-photos')
        .createSignedUrl(path, 60 * 60);
      if (signedError) throw signedError;
      setProfilePhotoUrl(signedData.signedUrl);
      setApplication(current => current ? { ...current, profile_photo_path: path } : current);
      setProfilePhotoMessage('Profile picture updated successfully.');
    } catch (error: any) {
      console.error('Profile photo upload failed:', error);
      setProfilePhotoMessage(error?.message || 'Could not update your profile picture.');
    } finally {
      setProfilePhotoBusy(false);
    }
  };

  const displayName = application?.full_name || intern.full_name || 'Not available';

  const program = application?.program || 'Not available';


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
              <div className="pt-2">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">14-day time progress</span>
                  <span className="font-bold text-[#355E3B]">{journey.dateProgress}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#355E3B] to-[#80A985] transition-all" style={{ width: `${journey.dateProgress}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  {journey.started ? `Day ${journey.day} of 14 · ${journey.remaining} days remaining` : 'Your 14-day timeline starts when the offer letter is issued.'}
                </p>
              </div>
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

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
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
          <QuickLink
            icon={<FileCheck size={21} />}
            title="LOR"
            onClick={() => selectTab('lor')}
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

        <div className="mt-5">
          {offerPreviewUrl ? (
            <>
              <div className="mx-auto w-full max-w-[430px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {offerPreviewStatus === 'loading' && (
                  <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500">
                    <RefreshCw size={18} className="animate-spin" />
                    Preparing your offer letter preview...
                  </div>
                )}
                <canvas
                  ref={offerCanvasRef}
                  aria-label="Complete ARSFAMTECH internship offer letter"
                  className={`block h-auto w-full bg-white ${offerPreviewStatus === 'ready' ? '' : 'hidden'}`}
                />
                {offerPreviewStatus === 'error' && (
                  <div className="p-5 text-center text-sm text-red-700">
                    <p className="font-semibold">Preview could not be displayed.</p>
                    <p className="mt-1 text-xs leading-5">{offerPreviewError}</p>
                    <button
                      type="button"
                      onClick={() => setOfferPreviewRetry((value) => value + 1)}
                      className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold hover:bg-red-50"
                    >
                      Retry preview
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  disabled={offerDownloadBusy}
                  onClick={async () => {
                    setOfferDownloadBusy(true);
                    try {
                      await downloadDocument(offerPreviewUrl, `ARSFAMTECH-Offer-Letter-${intern.intern_id}.pdf`);
                    } finally {
                      setOfferDownloadBusy(false);
                    }
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#274A2E] disabled:cursor-wait disabled:opacity-60"
                >
                  <Download size={17} /> {offerDownloadBusy ? 'Preparing download...' : 'Download Offer Letter'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <FileText className="text-[#64816A]" size={42} />
              <p className="mt-5 text-sm font-extrabold tracking-[0.12em] text-slate-700">OFFER LETTER NOT ISSUED YET</p>
              <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">Your official offer letter will appear here after it is issued by the ARSFAMTECH team.</p>
            </div>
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

  const renderLor = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Your documents"
        title="Letter of Recommendation"
        description="Your issued ARSFAMTECH Letter of Recommendation."
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-[#355E3B]"><FileCheck size={22} /></div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900">Your Letter of Recommendation</h3>
            <p className="text-sm text-slate-500">Your official LOR from ARSFAMTECH.</p>
          </div>
          {lorPreviewUrl && <StatusBadge status="issued" />}
        </div>
        <div className="mt-5">
          {lorPreviewUrl ? (
            <>
              <div className="mx-auto w-full max-w-[430px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {lorPreviewStatus === 'loading' && <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500"><RefreshCw size={18} className="animate-spin" /> Preparing your LOR preview...</div>}
                <canvas ref={lorCanvasRef} aria-label="Complete ARSFAMTECH Letter of Recommendation" className={`block h-auto w-full bg-white ${lorPreviewStatus === 'ready' ? '' : 'hidden'}`} />
                {lorPreviewStatus === 'error' && <div className="p-5 text-center text-sm text-red-700"><p className="font-semibold">Preview could not be displayed.</p><p className="mt-1 text-xs leading-5">{lorPreviewError}</p><button type="button" onClick={() => setLorPreviewRetry((v) => v + 1)} className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold hover:bg-red-50">Retry preview</button></div>}
              </div>
              <div className="mt-4 flex justify-center"><button type="button" onClick={() => void downloadDocument(lorPreviewUrl, `ARSFAMTECH-LOR-${intern.intern_id}.pdf`)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#274A2E]"><Download size={17} /> Download LOR</button></div>
            </>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center"><FileText className="text-[#64816A]" size={42} /><p className="mt-5 text-sm font-extrabold tracking-[0.12em] text-slate-700">LOR NOT ISSUED YET</p><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">Your Letter of Recommendation will appear here after it is issued.</p></div>
          )}
        </div>
      </div>
    </div>
  );

  const startMcqTest = async () => {
    const alreadyPassed = Boolean(mcqResult?.passed) || attempts.some((item) =>
      Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50
    );
    if (alreadyPassed) {
      setMcqMessage('You have already passed this assessment. Your Final Project is unlocked, so another MCQ attempt is not available.');
      return;
    }
    setMcqBusy(true);
    setMcqMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('generate-mcqs', {
        body: { action: 'start', application_id: intern.application_id },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || data?.message || 'The MCQ assessment could not be prepared.');
      if (!data.attempt_id || !data.test_id || !Array.isArray(data.questions) || !data.questions.length) {
        throw new Error('The assessment service returned an incomplete test. Please contact the ARSFAMTECH team.');
      }
      setMcqTest({ id: data.test_id, field: program, status: 'in_progress' });
      setMcqAttemptId(data.attempt_id);
      setMcqQuestions(data.questions as McqQuestion[]);
      setMcqAnswers({});
      setCurrentQuestionIndex(0);
      if (typeof data.attempt_number === 'number') {
        setMcqMessage(`Attempt ${data.attempt_number} is ready. Best of luck!`);
      }
    } catch (error: any) {
      console.error('MCQ start error:', error);
      setMcqMessage(error?.message || 'Unable to start the test right now.');
    } finally {
      setMcqBusy(false);
    }
  };

  const submitMcqTest = async () => {
    if (!mcqAttemptId || !mcqQuestions.length) return;
    if (Object.keys(mcqAnswers).length !== mcqQuestions.length) {
      setMcqMessage('Please answer all questions before submitting.');
      return;
    }
    setMcqBusy(true);
    setMcqMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('generate-mcqs', {
        body: { action: 'submit', application_id: intern.application_id, attempt_id: mcqAttemptId, answers: mcqAnswers },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || data?.message || 'Your test could not be submitted.');

      const score = Number(data.score ?? 0);
      const total = Number(data.total_questions ?? mcqQuestions.length);
      const percentage = Number(data.percentage ?? (total ? (score / total) * 100 : 0));
      const passed = percentage >= 50;
      const reviewRoot = data.review ?? data.result_review ?? data.results ?? [];
      const reviewRows = Array.isArray(reviewRoot)
        ? reviewRoot
        : Array.isArray(reviewRoot?.questions)
          ? reviewRoot.questions
          : Array.isArray(reviewRoot?.items)
            ? reviewRoot.items
            : [];

      const getOptionText = (value: any, options: string[]) => {
        if (value === null || value === undefined || value === '') return 'Not recorded';
        if (typeof value === 'number') return options[value] ?? options[value - 1] ?? String(value);
        const raw = String(value).trim();
        const letter = raw.match(/^([A-D])(?:[.)])?$/i);
        if (letter) return options[letter[1].toUpperCase().charCodeAt(0) - 65] ?? raw;
        const numeric = raw.match(/^(?:option\s*)?(\d+)$/i);
        if (numeric) return options[Number(numeric[1]) - 1] ?? options[Number(numeric[1])] ?? raw;
        return raw;
      };

      const review: McqReviewItem[] = mcqQuestions.map((question, index) => {
        const rawOptions = question.options;
        const options = Array.isArray(rawOptions) ? rawOptions.map(String) : Object.values(rawOptions || {}).map(String);
        const item = reviewRows.find((row: any) => row?.question_id === question.id || row?.id === question.id) || reviewRows[index] || {};
        const selectedRaw = item.selected_answer ?? item.user_answer ?? item.your_answer ?? item.selected_option ?? item.selected ?? mcqAnswers[question.id];
        const correctRaw = item.correct_answer ?? item.correct_option_text ?? item.answer_text ?? item.correct_option ?? item.correct_option_index ?? item.answer_index ?? item.answer ?? (typeof item.correct === 'boolean' ? undefined : item.correct);
        const selectedText = getOptionText(selectedRaw, options);
        const correctText = getOptionText(correctRaw, options);
        const explicitCorrect = item.is_correct ?? item.isCorrect ?? (typeof item.correct === 'boolean' ? item.correct : undefined);
        const isCorrect = typeof explicitCorrect === 'boolean'
          ? explicitCorrect
          : selectedText !== 'Not recorded' && selectedText === correctText;
        return {
          id: question.id,
          question_text: String(item.question_text ?? item.question ?? question.question_text),
          options,
          selected_answer: selectedText,
          correct_answer: correctText,
          explanation: String(item.explanation ?? item.reason ?? item.feedback ?? 'Review the correct option and use this concept in your final project.'),
          is_correct: isCorrect,
        };
      });

      const result: McqResult = {
        score,
        total,
        percentage,
        passed,
        attemptNumber: Number(data.attempt_number ?? (attempts.length + 1)),
        review,
        completedAt: new Date().toISOString(),
      };
      setMcqResult(result);
      try { window.localStorage.setItem(mcqResultStorageKey, JSON.stringify(result)); } catch { /* browser storage may be disabled */ }
      setMcqQuestions([]);
      setMcqAnswers({});
      setMcqAttemptId(null);
      setCurrentQuestionIndex(0);
      setMcqMessage('');
      await loadDashboard(true);
    } catch (error: any) {
      console.error('MCQ submit error:', error);
      setMcqMessage(error?.message || 'Unable to submit your test.');
    } finally {
      setMcqBusy(false);
    }
  };

  const renderMcq = () => {
    const answeredCount = Object.keys(mcqAnswers).length;
    const question = mcqQuestions[currentQuestionIndex];
    const questionOptions = question
      ? (Array.isArray(question.options) ? question.options : Object.values(question.options || {}))
      : [];
    const resultPassed = Boolean(mcqResult?.passed) || attempts.some((item) => Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50);
    const passedAttempts = attempts.filter((item) => Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50).length;
    const failedAttempts = attempts.length - passedAttempts;
    const orderedAttempts = [...attempts].sort((a, b) => new Date(b.submitted_at || 0).getTime() - new Date(a.submitted_at || 0).getTime());

    return (
      <div className="mx-auto w-full max-w-4xl space-y-5">
        <SectionHeading
          eyebrow="Week 1 · Knowledge assessment"
          title="MCQ Assessment"
          description="One question at a time. Your progress is saved while you complete this assessment."
        />

        <section className="rounded-2xl border border-[#DCE8DC] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h3 className="text-sm font-extrabold text-slate-900">Your assessment record</h3><p className="mt-1 text-xs text-slate-500">All previous submitted attempts are saved here.</p></div>
            <span className="rounded-full bg-[#EDF4EC] px-3 py-1.5 text-xs font-bold text-[#355E3B]">{attempts.length} total attempts</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Given</p><p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">{attempts.length}</p></div>
            <div className="rounded-xl bg-emerald-50 p-3"><p className="text-[11px] text-emerald-700">Passed</p><p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-800">{passedAttempts}</p></div>
            <div className="rounded-xl bg-rose-50 p-3"><p className="text-[11px] text-rose-700">Not passed</p><p className="mt-1 text-xl font-extrabold tabular-nums text-rose-800">{failedAttempts}</p></div>
          </div>
          {orderedAttempts.length > 0 && <div className="mt-4 overflow-hidden rounded-xl border border-slate-100">
            <div className="grid grid-cols-[1fr_auto_auto] gap-3 bg-slate-50 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-500"><span>Attempt history</span><span>Score</span><span>Result</span></div>
            {orderedAttempts.map((item, index) => {
              const total = Number(item.total_questions || 0); const score = Number(item.score || 0); const passed = total > 0 && score * 100 >= total * 50;
              return <div key={item.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-slate-100 px-3 py-3 text-xs">
                <div><p className="font-bold text-slate-800">Attempt {item.attempt_number || (orderedAttempts.length - index)}</p><p className="mt-0.5 text-[10px] text-slate-400">{item.submitted_at ? formatDate(item.submitted_at) : 'Date unavailable'}</p></div>
                <span className="font-extrabold tabular-nums text-slate-800">{score}/{total || 20}</span>
                <span className={`rounded-full px-2.5 py-1 font-bold ${passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>{passed ? 'Passed' : 'Failed'}</span>
              </div>;
            })}
          </div>}
          {resultPassed && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">Assessment passed. Further attempts are disabled.</p>}
        </section>

        {mcqMessage && (
          <div className="rounded-xl border border-[#DCE8DC] bg-[#F2F6F1] p-3 text-sm text-[#355E3B]" role="status">
            {mcqMessage}
          </div>
        )}

        {showSubmitConfirm && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby="mcq-submit-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#355E3B]"><FileCheck size={27} /></div>
            <h3 id="mcq-submit-title" className="mt-4 text-center text-xl font-extrabold text-slate-900">Submit your assessment?</h3>
            <p className="mt-2 text-center text-sm leading-6 text-slate-600">You have answered <strong>{answeredCount} of {mcqQuestions.length}</strong> questions. Once submitted, your answers will be evaluated and this attempt will be closed.</p>
            <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600"><div className="flex justify-between"><span>Answered</span><strong>{answeredCount}/{mcqQuestions.length}</strong></div><div className="mt-2 flex justify-between"><span>Unanswered</span><strong>{Math.max(0, mcqQuestions.length - answeredCount)}</strong></div></div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => setShowSubmitConfirm(false)} disabled={mcqBusy} className="min-h-11 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Review answers</button>
              <button type="button" onClick={() => { setShowSubmitConfirm(false); void submitMcqTest(); }} disabled={mcqBusy || answeredCount !== mcqQuestions.length} className="min-h-11 rounded-xl bg-[#355E3B] px-4 py-3 text-sm font-bold text-white hover:bg-[#274A2E] disabled:opacity-50">{mcqBusy ? 'Submitting...' : 'Yes, submit test'}</button>
            </div>
          </div>
        </div>}

        {mcqQuestions.length > 0 && question ? (
          <div className="overflow-hidden rounded-2xl border border-[#DCE8DC] bg-white shadow-sm">
            <div className="bg-[#274A2E] px-4 py-4 text-white sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-100/80">{program} · Assessment</p>
                  <p className="mt-1 text-sm font-semibold">Question {currentQuestionIndex + 1} of {mcqQuestions.length}</p>
                </div>
                <div className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-right">
                  <p className="text-lg font-extrabold tabular-nums">{Math.round((answeredCount / mcqQuestions.length) * 100)}%</p>
                  <p className="text-[10px] text-green-100">Completed</p>
                </div>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-white transition-all" style={{ width: `${((currentQuestionIndex + 1) / mcqQuestions.length) * 100}%` }} />
              </div>
            </div>

            <div className="p-4 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDF4EC] text-sm font-extrabold text-[#355E3B]">{currentQuestionIndex + 1}</span>
                <h3 className="pt-1 text-base font-bold leading-7 text-slate-900 sm:text-lg">{question.question_text}</h3>
              </div>

              <div className="mt-5 space-y-3">
                {questionOptions.map((option, optionIndex) => {
                  const selected = mcqAnswers[question.id] === optionIndex;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      onClick={() => setMcqAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                      className={`flex min-h-[58px] w-full items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4 ${selected ? 'border-[#527B57] bg-[#F0F5EF] ring-2 ring-[#355E3B]/10' : 'border-slate-200 bg-white hover:border-[#A9C1A9] hover:bg-[#FAFCF9]'}`}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${selected ? 'bg-[#355E3B] text-white' : 'bg-slate-100 text-slate-600'}`}>{String.fromCharCode(65 + optionIndex)}</span>
                      <span className="min-w-0 flex-1 text-sm leading-6 text-slate-700">{option}</span>
                      {selected && <CheckCircle2 size={19} className="shrink-0 text-[#355E3B]" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIndex((index) => Math.max(0, index - 1))}
                  disabled={currentQuestionIndex === 0 || mcqBusy}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                ><ChevronLeft size={17} /> Previous</button>
                <p className="text-center text-xs text-slate-500">{answeredCount} / {mcqQuestions.length} answered</p>
                {currentQuestionIndex < mcqQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentQuestionIndex((index) => Math.min(mcqQuestions.length - 1, index + 1))}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#274A2E]"
                  >Next question <ChevronRight size={17} /></button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(true)}
                    disabled={mcqBusy || answeredCount !== mcqQuestions.length}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#355E3B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#274A2E] disabled:cursor-not-allowed disabled:opacity-50"
                  >{mcqBusy ? 'Submitting...' : 'Submit assessment'} <CheckCircle2 size={17} /></button>
                )}
              </div>
              {answeredCount !== mcqQuestions.length && currentQuestionIndex === mcqQuestions.length - 1 && (
                <p className="mt-3 text-center text-xs text-amber-700">Please answer all {mcqQuestions.length} questions before submitting.</p>
              )}
            </div>
          </div>
        ) : mcqResult ? (
          <div className="space-y-5">
            <div className={`overflow-hidden rounded-2xl border p-5 shadow-sm sm:p-7 ${resultPassed ? 'border-[#C9DDC8] bg-gradient-to-br from-[#F0F7EF] to-white' : 'border-slate-200 bg-white'}`}>
              <div className="mx-auto max-w-xl text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#355E3B] text-white shadow-sm"><Award size={34} /></div>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#64816A]">Week 1 assessment · Result</p>
                <h3 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{resultPassed ? 'Outstanding work!' : 'Assessment completed'}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{resultPassed ? 'Wah! You did a great job. Your hard work is showing — congratulations!' : 'Thank you for completing your assessment. Review your answers below and keep improving.'}</p>
                <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Your score</p><p className="mt-1 text-2xl font-extrabold text-[#355E3B]">{mcqResult.score}/{mcqResult.total}</p></div>
                  <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Percentage</p><p className="mt-1 text-2xl font-extrabold text-[#355E3B]">{Math.round(mcqResult.percentage)}%</p></div>
                </div>
                {!resultPassed && <button type="button" onClick={startMcqTest} disabled={mcqBusy} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#274A2E] disabled:opacity-50">{mcqBusy ? 'Preparing your next attempt...' : 'Start Reattempt'} <RefreshCw size={17} /></button>}
                {resultPassed ? (
                  <div className="mt-5 rounded-xl border border-[#C9DDC8] bg-white p-4 text-left">
                    <p className="font-bold text-[#355E3B]">Your next milestone is unlocked: Week 2 · Final Project</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">Your assigned Final Project Guide is available in the Final Project section. Download the PDF, review the two suggested ideas, complete one project of your choice, and submit your documentation PDF through the portal. You can replace or resubmit your project PDF whenever needed before payment approval.</p>
                    <button type="button" onClick={() => selectTab('project')} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#274A2E] sm:w-auto">Go to Final Project <ChevronRight size={17} /></button>
                  </div>
                ) : (
                  <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Your result is recorded. Review the detailed feedback below and use your remaining assessment attempt if available.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div><h3 className="font-bold text-slate-900">Answer review</h3><p className="mt-1 text-xs text-slate-500">See what you selected and which answer was correct.</p></div>
                <span className="rounded-full bg-[#EDF4EC] px-3 py-1 text-xs font-semibold text-[#355E3B]">Attempt {mcqResult.attemptNumber}</span>
              </div>
              {mcqResult.review.length ? (
                <div className="space-y-4">
                  {mcqResult.review.map((item, index) => (
                    <div key={item.id} className={`rounded-xl border p-4 ${item.is_correct ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/40'}`}>
                      <div className="flex items-start gap-2">
                        {item.is_correct ? <CheckCircle2 className="mt-0.5 shrink-0 text-green-700" size={19} /> : <X className="mt-0.5 shrink-0 text-red-600" size={19} />}
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Question {index + 1} · {item.is_correct ? 'Correct' : 'Needs review'}</p>
                          <h4 className="mt-1 text-sm font-semibold leading-6 text-slate-900">{item.question_text}</h4>
                          <p className="mt-3 text-xs text-slate-500">Your answer</p><p className={`mt-1 text-sm font-semibold ${item.is_correct ? 'text-green-800' : 'text-red-700'}`}>{item.selected_answer}</p>
                          {!item.is_correct && <><p className="mt-3 text-xs text-slate-500">Correct answer</p><p className="mt-1 text-sm font-semibold text-green-800">{item.correct_answer}</p></>}
                          {item.is_correct && <p className="mt-2 text-sm font-medium text-green-800">Correct answer: {item.correct_answer}</p>}
                          <p className="mt-3 text-sm leading-6 text-slate-600">{item.explanation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">Your score has been saved, but the assessment service did not return the answer-by-answer review. Please ask the ARSFAMTECH team to enable the review payload in the MCQ submit function.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mx-auto max-w-lg text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#355E3B]"><BookOpen size={27} /></div>
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-[#64816A]">Week 1 · Assessment</p>
              <h3 className="mt-2 text-xl font-extrabold text-slate-900">Ready to begin?</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">You will answer {mcqQuestions.length || 20} field-related questions, one at a time. No long scrolling is needed. You can move back to change an answer before submitting.</p>
              <div className="mt-5 grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl bg-[#F2F6F1] p-3"><p className="text-xs text-slate-500">Questions</p><p className="mt-1 font-bold text-slate-900">20</p></div>
                <div className="rounded-xl bg-[#F2F6F1] p-3"><p className="text-xs text-slate-500">Attempts</p><p className="mt-1 font-bold text-slate-900">Unlimited until pass</p></div>
              </div>
              <button type="button" onClick={startMcqTest} disabled={mcqBusy || resultPassed} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#274A2E] disabled:opacity-50">{mcqBusy ? 'Preparing your test...' : resultPassed ? 'Assessment already passed' : attempts.length ? 'Start Reattempt' : 'Start MCQ Assessment'} <ChevronRight size={17} /></button>
              <p className="mt-3 text-xs text-slate-400">Your answers are submitted securely for evaluation.</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const generateProjectPack = async () => {
    if (!application?.offer_letter_issued_at) {
      setProjectGenerationMessage('Your internship offer must be issued before your project task can be assigned. Please contact the ARSFAMTECH team.');
      return;
    }

    setProjectGenerationBusy(true);
    setProjectGenerationMessage('Checking your personalized two-project guide. Please wait...');
    try {
      const { data, error } = await supabase.functions.invoke('generate-project', {
        body: {
          action: 'generate',
          application_id: intern.application_id,
          email: intern.email,
          intern_id: intern.intern_id,
        },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Your project guide could not be prepared. Please try again.');
      setProjectGenerationMessage(
        data.already_generated
          ? 'Your project task has already been assigned. Your download is available below.'
          : 'Your project task has been assigned successfully. Your PDF is ready to download below.'
      );

      // Refresh only the newly generated project and its download URL.
      // A full dashboard reload here repeats unrelated application, payment,
      // certificate, MCQ, and progress requests and makes generation feel slower.
      const { data: guideData, error: guideError } = await supabase.functions.invoke('generate-project', {
        body: {
          action: 'get-url',
          application_id: intern.application_id,
          email: intern.email,
          intern_id: intern.intern_id,
        },
      });

      if (guideError) throw guideError;
      if (!guideData?.success || !guideData?.project || !guideData?.signed_url) {
        throw new Error(guideData?.error || 'Your project was generated, but its download link could not be prepared. Please refresh the portal.');
      }

      setProject(guideData.project as InternProject);
      setProjectInstructionsUrl(guideData.signed_url);
    } catch (error: any) {
      console.error('Final project guide generation error:', error);
      setProjectGenerationMessage(error?.message || 'The project guide could not be prepared. Please try again in a moment.');
    } finally {
      setProjectGenerationBusy(false);
    }
  };

  const renderProject = () => {
    const assessmentPassed = Boolean(mcqResult?.passed) || attempts.some((item) =>
      Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50
    );
    const projectApproved = ['approved', 'completed'].includes((project?.status || '').toLowerCase());
    const paymentApproved = (payment?.status || '').toLowerCase() === 'approved';
    const certificateClaimPage = activeTab === 'certificate' && paymentApproved;
    const progress = certificateClaimPage ? 100 : paymentApproved ? 75 : projectApproved ? 50 : 25;
    const submitted = Boolean(project?.submission_pdf_path);
    const stages = [
      { title: 'Internship Started', note: assessmentPassed ? 'Completed' : 'In progress', done: assessmentPassed },
      { title: 'Project Submission', note: projectApproved ? 'Approved' : submitted ? 'Under Review' : 'Current stage', done: projectApproved },
      { title: 'Payment', note: paymentApproved ? 'Approved' : projectApproved ? 'Payment unlocked' : 'After project approval', done: paymentApproved },
      { title: 'Certificate', note: certificateClaimPage ? 'Claim page opened' : paymentApproved ? 'Ready to claim' : 'Final stage', done: certificateClaimPage },
    ];

    if (!assessmentPassed) return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#DCE8DC] bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#355E3B]"><ShieldCheck size={28} /></div>
        <h2 className="mt-4 text-center text-xl font-extrabold text-slate-900">Final Project is locked</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-6 text-slate-600">Complete your MCQ assessment and achieve at least 50%. Your assigned Final Project will unlock after you pass.</p>
        <div className="mt-5 text-center"><button type="button" onClick={() => selectTab('mcq')} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#274A2E]">Go to MCQ Assessment <ChevronRight size={17} /></button></div>
      </div>
    );

    if (!project) return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#DCE8DC] bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#355E3B]"><FolderKanban size={27} /></div>
        <p className="mt-4 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#64816A]">Week 2 · Final Project</p>
        <h2 className="mt-2 text-center text-xl font-extrabold text-slate-900">Your Final Project Guide</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-6 text-slate-600">Your personalized project task is being prepared. You can assign it here when it becomes available.</p>
        <div className="mt-5 text-center"><button type="button" onClick={generateProjectPack} disabled={projectGenerationBusy} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#355E3B] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{projectGenerationBusy ? <RefreshCw size={16} className="animate-spin" /> : <FolderKanban size={16} />}{projectGenerationBusy ? 'Preparing your project...' : 'Get My Final Project Guide'}</button></div>
        {projectGenerationMessage && <p className="mt-4 text-center text-sm text-[#355E3B]">{projectGenerationMessage}</p>}
      </div>
    );

    return (
      <div className="mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
        {/* Journey summary */}
        <section className="overflow-hidden rounded-3xl border border-[#DDE8DC] bg-white shadow-[0_12px_35px_rgba(31,66,38,0.06)]">
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#355E3B]">WEEK 2 · FINAL PROJECT</p>
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${projectApproved ? 'bg-emerald-100 text-emerald-800' : submitted ? 'bg-amber-100 text-amber-800' : 'bg-[#FCE9DF] text-[#A84A16]'}`}>{projectApproved ? 'Approved' : submitted ? 'Under Review' : 'In Progress'}</span>
            </div>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#294B30] sm:text-3xl">Your Project Journey</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Complete your project and submit your work for review.</p>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#EEF1EE]">
              <div className="h-full rounded-full bg-[#355E3B] transition-[width] duration-1000 ease-out" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-lg font-extrabold tabular-nums text-slate-900">{progress}% Completed</p>
              <p className="text-xs font-medium text-slate-500 sm:text-sm">Current progress</p>
            </div>
          </div>
          <div className="border-t border-slate-100 px-5 py-5 sm:px-7 sm:py-6">
            <h3 className="text-base font-bold text-slate-900">Your progress</h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {stages.map((stage, index) => (
                <div key={stage.title} className="flex min-w-0 gap-3 rounded-2xl border border-slate-100 bg-[#FCFDFC] p-3.5 sm:p-4">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${stage.done ? 'bg-[#DDF2E5] text-emerald-700' : index === 1 && submitted ? 'bg-[#FCE9DF] text-[#A84A16]' : 'bg-slate-100 text-slate-500'}`}>
                    {stage.done ? <CheckCircle2 size={18} /> : index === 1 && submitted ? <Clock3 size={18} /> : index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900">{stage.title}</p>
                    <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${stage.done ? 'bg-emerald-100 text-emerald-800' : index === 1 && submitted ? 'bg-[#FCE9DF] text-[#A84A16]' : 'bg-slate-100 text-slate-600'}`}>{stage.note}</span>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{index === 0 ? 'Your MCQ assessment has been passed.' : index === 1 ? 'Upload one PDF containing your complete project report.' : index === 2 ? 'Payment becomes available after project approval.' : 'Open the certificate section to claim your certificate.'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Assigned guide — deliberately no PDF preview */}
        <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#DDE8DC] bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#355E3B]"><FileText size={23} /></div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#64816A]">Your assigned project</p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">{project.title || 'Final Project Guide – 2 Options'}</h3>
              <p className="mt-1 text-sm text-slate-500">{project.field || program} <span className="px-1">·</span> Assigned {formatDate(project.generated_at)}</p>
            </div>
          </div>
          {projectInstructionsUrl ? (
            <button type="button" onClick={() => downloadDocument(projectInstructionsUrl, `ARSFAMTECH-${intern.intern_id}-Final-Project-Guide.pdf`)} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-none bg-[#355E3B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#2D5032] disabled:opacity-60">
              <Download size={18} /> Download Project
            </button>
          ) : (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm leading-6 text-amber-900">
                Your assigned project is saved, but its PDF guide is not available yet. You can safely retry preparing the guide. Your existing project instructions and submission history will be preserved.
              </p>
              <button
                type="button"
                onClick={generateProjectPack}
                disabled={projectGenerationBusy}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2D5032] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {projectGenerationBusy ? <RefreshCw size={18} className="animate-spin" /> : <FileText size={18} />}
                {projectGenerationBusy ? 'Preparing Your Project Guide...' : 'Generate My Project Guide'}
              </button>
              {projectGenerationMessage && (
                <p role="status" aria-live="polite" className="mt-3 text-sm leading-6 text-amber-950">
                  {projectGenerationMessage}
                </p>
              )}
            </div>
          )}
          <p className="mt-3 text-center text-xs text-slate-500">Your original assigned guide remains the same whenever you download it.</p>
        </section>

        {/* Upload / correction area */}
        <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#DDE8DC] bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EDF4EC] text-[#355E3B]"><FolderKanban size={21} /></div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Submit your final project</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">Prepare one complete PDF report. Include all project details and links inside it.</p>
            </div>
          </div>

          {submitted ? (
            <div className="mt-5 rounded-2xl border border-[#DDE8DC] bg-[#F8FBF7] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="font-bold text-slate-900">My Submitted Project</p><p className="mt-1 text-xs text-slate-500">{project.status?.toLowerCase() === 'approved' ? 'Your project has been approved.' : 'Submitted successfully. Your project is awaiting admin review.'}</p><p className="mt-1 text-xs font-semibold text-[#355E3B]">Submission {submissionHistory.filter((item: any) => ['submitted', 'replaced'].includes(String(item.event_type || '').toLowerCase())).length || 1} · Saved to your account</p></div>
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${projectApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-[#FCE9DF] text-[#A84A16]'}`}>{projectApproved ? 'Approved' : 'Under Review'}</span>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600"><FileText size={21} /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-900">{project.submission_pdf_path?.split('/').pop() || 'My-Project-Report.pdf'}</p><p className="mt-1 text-xs text-slate-500">PDF report · Submitted {formatDate(project.submitted_at)}</p></div>
                <CheckCircle2 size={19} className="shrink-0 text-emerald-600" />
              </div>
              <div className="mt-4 rounded-xl bg-white p-3 text-sm leading-6 text-slate-600">
                <p className="font-bold text-slate-800">Need to make a correction?</p>
                <p className="mt-1">Your report is saved and is already with the ARSFAMTECH review team. Refreshing, logging out or opening your account on another device will not remove it. To send a corrected report, use Replace PDF.</p><p className="mt-2 rounded-lg bg-[#F2F6F1] px-3 py-2 text-xs font-semibold text-[#355E3B]">Already submitted? Please do not submit again. Your report is Under Review. Use Replace PDF only if you need to correct it.</p>
              </div>
              <div className="mt-4 grid w-full min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap">
              {!paymentApproved && !['issued', 'approved', 'completed'].includes((certificate?.status || '').toLowerCase()) && <button type="button" onClick={() => setReplaceProjectMode(true)} className="inline-flex min-h-10 w-full min-w-0 items-center justify-center gap-2 rounded-md border border-[#355E3B] bg-white px-3 py-2 text-xs font-bold text-[#355E3B] transition hover:bg-[#F2F6F1] sm:w-auto sm:px-4 sm:text-sm"> <RefreshCw size={16} /> Replace PDF</button>}
              <button type="button" disabled={submissionBusy || paymentApproved || ['issued', 'approved', 'completed'].includes((certificate?.status || '').toLowerCase())} onClick={async () => {
                if (!window.confirm('Delete your submitted project report? You can upload a corrected PDF afterwards. Your assigned Project Guide will not be deleted.')) return;
                setSubmissionBusy(true); setSubmissionMessage('');
                try {
                  const { data, error } = await supabase.functions.invoke('generate-project', { body: { action: 'delete-submission', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id } });
                  if (error) throw error;
                  if (!data?.success) throw new Error(data?.error || 'Your project report could not be deleted.');
                  setSubmissionMessage(data.message || 'Your submission has been deleted. You can upload a corrected PDF now.');
                  await loadDashboard(true);
                } catch (error: any) {
                  console.error('Project deletion error:', error);
                  setSubmissionMessage(error?.message || 'Could not delete your submission. Please try again.');
                } finally { setSubmissionBusy(false); }
              }} className="inline-flex min-h-10 w-full min-w-0 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-4 sm:text-sm">
                {submissionBusy ? <RefreshCw size={16} className="animate-spin" /> : <X size={16} />} {submissionBusy ? 'Please wait...' : 'Delete My Project'}
              </button>
              </div>
              {paymentApproved && <p className="mt-3 text-xs text-slate-500">Project changes are locked after payment approval.</p>}
            </div>
          ) : null}
          {(!submitted || replaceProjectMode) && (
            <form className="mt-5 w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5" onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const fileInput = form.elements.namedItem('projectPdf') as HTMLInputElement;
              const file = fileInput.files?.[0];
              if (!file || (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) { setSubmissionMessage('Please select a PDF file.'); return; }
              if (file.size > 15 * 1024 * 1024) { setSubmissionMessage('PDF must be 15 MB or smaller.'); return; }
              setSubmissionBusy(true); setSubmissionMessage('Uploading your project report...');
              try {
                const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                const path = `${intern.application_id}/project-report-${Date.now()}-${safeName}`;
                const { error: uploadError } = await supabase.storage.from('project-submissions').upload(path, file, { contentType: 'application/pdf', upsert: false });
                if (uploadError) throw uploadError;
                const { data: savedSubmission, error: saveError } = await supabase.functions.invoke('generate-project', {
                  body: { action: 'submit-submission', application_id: intern.application_id, email: intern.email, intern_id: intern.intern_id, project_id: project.id, storage_path: path, file_name: file.name, replace: replaceProjectMode },
                });
                if (saveError) { await supabase.storage.from('project-submissions').remove([path]); throw saveError; }
                if (!savedSubmission?.success) { await supabase.storage.from('project-submissions').remove([path]); throw new Error(savedSubmission?.error || 'Your report could not be saved.'); }
                setSubmissionMessage(`Your project report has been saved successfully. Submission ${savedSubmission.submission_number} is now Under Review.`);
                setSelectedProjectFileName('');
                setReplaceProjectMode(false);
                form.reset();
                await loadDashboard(true);
              } catch (error: any) {
                console.error('Project submission error:', error);
                setSubmissionMessage(error?.message || 'Could not submit your project. Please try again.');
              } finally { setSubmissionBusy(false); }
            }}>
              <div className="mb-4 flex items-center gap-2"><FileText size={21} className="text-red-500" /><div><p className="text-sm font-bold text-slate-900">Final Project Report.pdf</p><p className="mt-1 text-xs text-slate-500">PDF only · Maximum 15 MB · One file per submission</p></div></div>
              <label htmlFor="projectPdf" className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${selectedProjectFileName ? 'border-[#7DA783] bg-[#F1F7F0]' : 'border-[#D5DED4] bg-[#FCFDFC] hover:border-[#7DA783] hover:bg-[#F7FAF6]'}`}>
                {selectedProjectFileName ? <CheckCircle2 size={30} className="text-[#355E3B]" /> : <FolderKanban size={30} className="text-slate-500" />}
                <span className="mt-3 max-w-full break-all text-sm font-bold text-slate-900">{selectedProjectFileName || 'Choose your project PDF'}</span>
                <span className="mt-1 text-xs text-slate-500">{selectedProjectFileName ? 'PDF selected · Click to change file' : 'Your complete project documentation'}</span>
                <span className="mt-3 rounded-md bg-[#355E3B] px-4 py-2 text-xs font-bold text-white">Browse files</span>
              </label>
              <input id="projectPdf" name="projectPdf" type="file" accept="application/pdf,.pdf" required className="sr-only" onChange={(event) => setSelectedProjectFileName(event.currentTarget.files?.[0]?.name || '')} />
              {submissionBusy && <div className="mt-4 rounded-xl border border-[#DCE8DC] bg-[#F7FAF6] p-4" role="status" aria-live="polite"><div className="flex items-center gap-3"><RefreshCw size={19} className="animate-spin text-[#355E3B]" /><div><p className="text-sm font-bold text-[#294B30]">Uploading your project...</p><p className="mt-0.5 text-xs text-slate-600">Please keep this page open while we securely upload your PDF.</p></div></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E4ECE2]"><div className="h-full w-2/3 rounded-full bg-[#355E3B] animate-pulse" /></div></div>}
              {submissionMessage && !submissionBusy && <p className="mt-4 rounded-xl bg-[#F2F6F1] p-3 text-sm leading-5 text-[#355E3B]" role="status">{submissionMessage}</p>}
              {replaceProjectMode && <button type="button" onClick={() => { setReplaceProjectMode(false); setSelectedProjectFileName(''); }} className="mt-4 mr-2 inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Cancel replacement</button>}
              <button type="submit" disabled={submissionBusy || !selectedProjectFileName} className="mt-3 flex min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-md bg-[#355E3B] px-3 py-2.5 text-xs font-bold leading-5 text-white transition hover:bg-[#294B30] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:text-sm">
                {submissionBusy ? <><RefreshCw size={17} className="animate-spin" /> Uploading & submitting...</> : <><FileCheck size={17} /> Submit Project for Review</>}
              </button>
            </form>
          )}
          {submissionMessage && submitted && <p className="mt-4 rounded-xl bg-[#F2F6F1] p-3 text-sm text-[#355E3B]" role="status">{submissionMessage}</p>}
          {projectApproved && <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-emerald-900">Project approved!</p><p className="mt-1 text-sm text-emerald-800">Your progress is now 50%. Complete your payment for further process.</p></div><button type="button" onClick={() => selectTab('payment')} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-bold text-white">Continue to Payment <ChevronRight size={17} /></button></div>}
        </section>
      </div>
    );
  };

  const JourneyProgressCard = () => {
    const assessmentPassed = Boolean(mcqResult?.passed) || attempts.some((item) => Number(item.total_questions || 0) > 0 && Number(item.score || 0) * 100 >= Number(item.total_questions || 0) * 50);
    const projectApproved = ['approved', 'completed'].includes((project?.status || '').toLowerCase());
    const paymentApproved = (payment?.status || '').toLowerCase() === 'approved';
    const certificateClaimPage = activeTab === 'certificate' && paymentApproved;
    const progress = certificateClaimPage ? 100 : paymentApproved ? 75 : projectApproved ? 50 : 25;
    const stages = [
      { title: 'Internship Started', note: 'Completed', done: assessmentPassed },
      { title: 'Project Submission', note: projectApproved ? 'Approved' : project?.submission_pdf_path ? 'Under Review' : 'Waiting', done: projectApproved },
      { title: 'Payment', note: paymentApproved ? 'Approved' : projectApproved ? 'In Progress' : 'Locked', done: paymentApproved },
      { title: 'Certificate', note: certificateClaimPage ? 'Claim page opened' : paymentApproved ? 'Ready to claim' : 'Locked', done: certificateClaimPage },
    ];
    return <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#DDE8DC] bg-white p-4 shadow-sm sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#64816A]">Your journey</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">Internship Progress</h3></div><p className="text-2xl font-extrabold tabular-nums text-[#355E3B]">{progress}%</p></div><div className="mt-4 h-3 overflow-hidden rounded-full bg-[#EEF1EE]"><div className="h-full rounded-full bg-[#355E3B] transition-all duration-700" style={{ width: `${progress}%` }} /></div><div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">{stages.map((stage, index) => <div key={stage.title} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-[#FCFDFC] p-3"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${stage.done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{stage.done ? <CheckCircle2 size={17} /> : index + 1}</span><span className="min-w-0"><span className="block text-sm font-bold text-slate-900">{stage.title}</span><span className="mt-1 block text-xs text-slate-500">{stage.note}</span></span></div>)}</div></section>;
  };

  const renderPayment = () => {
    const projectApproved = ['approved', 'completed'].includes((project?.status || '').toLowerCase());
    const paymentApproved = (payment?.status || '').toLowerCase() === 'approved';
    const rejected = ['rejected', 'declined', 'failed'].includes((payment?.status || '').toLowerCase());
    const paymentPending = Boolean(payment && !rejected && !paymentApproved);

    const copyPaymentDetail = async (value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setPaymentMessage('Account detail copied.');
      } catch {
        setPaymentMessage('Copy is not available in this browser. Please select and copy the number.');
      }
    };

    if (!projectApproved && !paymentApproved) {
      return (
        <div className="space-y-6">
          <JourneyProgressCard />
          <SectionHeading eyebrow="Payment locked" title="Payment" description="Payment will become available after the ARSFAMTECH team approves your final project." />
          <div className="rounded-2xl border border-[#DDE8DC] bg-white p-6 text-center shadow-sm">
            <ShieldCheck className="mx-auto text-[#64816A]" size={34} />
            <h3 className="mt-3 text-lg font-extrabold text-slate-900">Payment is locked</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">Your current stage is Final Project. Once your project is approved by the ARSFAMTECH team, this payment section will unlock automatically.</p>
            <button type="button" onClick={() => selectTab('project')} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-bold text-white">Go to Final Project <ChevronRight size={17} /></button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <JourneyProgressCard />
        <SectionHeading eyebrow="ARSFAMTECH · Intern Portal" title="Payment" description="Submit your certification fee securely and upload your transaction receipt for verification." />

        <section className="overflow-hidden rounded-3xl border border-[#DDE8DC] bg-white shadow-sm">
          <div className="bg-gradient-to-br from-[#274A2E] via-[#355E3B] to-[#527B57] px-5 py-6 text-white sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-100/80">ARSFAMTECH</p>
                <h3 className="mt-2 text-xl font-extrabold">Certification Fee</h3>
                <p className="mt-1 text-sm text-green-50/85">Submit your certification fee securely and upload your transaction receipt for verification.</p>
              </div>
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white">Payment Unlocked</span>
            </div>
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-50/80">Total Amount</p>
              <p className="mt-1 text-4xl font-black tracking-tight">PKR 300</p>
              <p className="mt-1 text-xs text-green-50/80">One-time certification processing fee</p>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-7">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">Available Payment Methods</h4>
              <p className="mt-1 text-sm text-slate-500">Please transfer the exact amount to one of the accounts below. Make sure the account title is correct before confirming your transaction.</p>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[#DDE8DC] bg-[#F8FBF7] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div><p className="text-base font-extrabold text-slate-900">United Bank Limited (UBL)</p><p className="mt-1 text-xs font-semibold text-[#64816A]">Bank Transfer</p></div>
                    <span className="rounded-xl bg-[#EAF2E8] p-2 text-[#355E3B]"><CreditCard size={21} /></span>
                  </div>
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Account Number</p>
                  <div className="mt-1 flex items-center justify-between gap-2"><p className="text-lg font-extrabold tracking-wide text-slate-900">0964262992259</p><button type="button" onClick={() => copyPaymentDetail('0964262992259')} aria-label="Copy UBL account number" className="rounded-lg border border-[#DDE8DC] bg-white p-2 text-[#355E3B] hover:bg-[#EDF4EC]"><Copy size={16} /></button></div>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Account Title</p>
                  <p className="mt-1 text-sm font-bold text-slate-800">Arslan Fayyaz</p>
                </div>

                <div className="rounded-2xl border border-[#DDE8DC] bg-[#F8FBF7] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div><p className="text-base font-extrabold text-slate-900">Easypaisa</p><p className="mt-1 text-xs font-semibold text-[#64816A]">Mobile Wallet</p></div>
                    <span className="rounded-xl bg-[#EAF2E8] p-2 text-[#355E3B]"><CreditCard size={21} /></span>
                  </div>
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Account Number</p>
                  <div className="mt-1 flex items-center justify-between gap-2"><p className="text-lg font-extrabold tracking-wide text-slate-900">03103321891</p><button type="button" onClick={() => copyPaymentDetail('03103321891')} aria-label="Copy Easypaisa account number" className="rounded-lg border border-[#DDE8DC] bg-white p-2 text-[#355E3B] hover:bg-[#EDF4EC]"><Copy size={16} /></button></div>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Account Title</p>
                  <p className="mt-1 text-sm font-bold text-slate-800">Arsalan Fayyaz</p>
                </div>

                <div className="rounded-2xl border border-[#DDE8DC] bg-[#F8FBF7] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div><p className="text-base font-extrabold text-slate-900">Easypaisa QR Payment</p><p className="mt-1 text-xs font-semibold text-[#64816A]">Scan & Pay</p></div>
                    <span className="rounded-xl bg-[#EAF2E8] p-2 text-[#355E3B]"><CreditCard size={21} /></span>
                  </div>
                  <div className="mt-4 flex justify-center rounded-xl bg-white p-2"><img src="/payment-qr.webp" alt="Easypaisa merchant QR code" className="h-auto w-full max-w-[250px] object-contain" /></div>
                  <p className="mt-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">Merchant Till Number</p>
                  <div className="mt-1 flex items-center justify-center gap-2"><p className="text-lg font-extrabold tracking-[0.18em] text-slate-900">992275670</p><button type="button" onClick={() => copyPaymentDetail('992275670')} aria-label="Copy Easypaisa merchant till number" className="rounded-lg border border-[#DDE8DC] bg-white p-2 text-[#355E3B] hover:bg-[#EDF4EC]"><Copy size={16} /></button></div>
                  <p className="mt-2 text-center text-sm font-extrabold text-slate-800">Internlytic Technologies</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <h4 className="font-extrabold text-slate-900">How to Complete Your Payment</h4>
              <ol className="mt-3 space-y-2.5 text-sm leading-6 text-slate-600">
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2E8] text-xs font-extrabold text-[#355E3B]">1</span><span>Select UBL Bank Transfer, Easypaisa, or scan the Easypaisa merchant QR code.</span></li>
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2E8] text-xs font-extrabold text-[#355E3B]">2</span><span>Transfer the exact amount of <strong>PKR 300</strong>.</span></li>
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2E8] text-xs font-extrabold text-[#355E3B]">3</span><span>Save a clear screenshot of your successful transaction.</span></li>
                <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2E8] text-xs font-extrabold text-[#355E3B]">4</span><span>Upload the screenshot below and submit it for admin verification.</span></li>
              </ol>
            </div>

            {payment && (
              <div className="rounded-2xl border border-slate-200 bg-[#FAFCFA] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-extrabold text-slate-900">Payment status</h4><StatusBadge status={payment.status} /></div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><DateBox label="Submitted on" value={formatDate(payment.submitted_at)} /><DateBox label="Reviewed on" value={formatDate(payment.reviewed_at)} /></div>
                {payment.admin_notes && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-800">Message from ARSFAMTECH: {payment.admin_notes}</p>}
              </div>
            )}

            {paymentApproved ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3"><CheckCircle2 size={23} className="mt-0.5 shrink-0 text-emerald-700" /><div><h4 className="font-extrabold text-emerald-900">Payment approved</h4><p className="mt-1 text-sm leading-6 text-emerald-800">Your payment has been verified by the ARSFAMTECH team. Continue to your certificate stage.</p></div></div>
                <button type="button" onClick={() => selectTab('certificate')} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-bold text-white">Continue to Certificate <ChevronRight size={17} /></button>
              </div>
            ) : paymentPending ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="flex items-center gap-2"><Clock3 size={19} className="text-amber-700" /><h4 className="font-extrabold text-amber-900">Awaiting Admin Verification</h4></div><p className="mt-1 text-sm leading-6 text-amber-800">Your payment screenshot has been submitted. The ARSFAMTECH team will review it and update your portal status.</p></div>
            ) : (
              <form className="space-y-5 rounded-2xl border border-[#DDE8DC] bg-[#F8FBF7] p-4 sm:p-6" onSubmit={async (event) => {
                event.preventDefault();
                const file = selectedPaymentFile;
                if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                  setPaymentMessage('Error: Please select a JPG, PNG, or WEBP transaction receipt.');
                  return;
                }
                if (file.size > 10 * 1024 * 1024) {
                  setPaymentMessage('Error: The receipt must be 10 MB or smaller.');
                  return;
                }

                setPaymentBusy(true);
                setPaymentMessage('Uploading your receipt…');
                let uploadedPath: string | null = null;
                try {
                  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                  uploadedPath = `${intern.application_id}/${Date.now()}-${safeName}`;
                  const { error: uploadError } = await supabase.storage
                    .from('payment-proofs')
                    .upload(uploadedPath, file, { contentType: file.type, upsert: false });
                  if (uploadError) {
                    throw new Error(`Receipt upload failed: ${uploadError.message}`);
                  }

                  setPaymentMessage('Receipt uploaded. Sending it for verification…');
                  const { data, error: submitError } = await supabase.functions.invoke('generate-project', {
                    body: {
                      action: 'submit-payment',
                      application_id: intern.application_id,
                      email: intern.email,
                      intern_id: intern.intern_id,
                      storage_path: uploadedPath,
                      file_name: file.name,
                    },
                  });

                  if (submitError) {
                    let serverMessage = submitError.message || 'The payment service rejected the request.';
                    const response = (submitError as any).context;
                    if (response && typeof response.clone === 'function') {
                      const responseText = await response.clone().text().catch(() => '');
                      if (responseText) {
                        try {
                          const payload = JSON.parse(responseText);
                          serverMessage = payload.error || payload.message || responseText;
                          if (payload.stage) serverMessage += ` (Stage: ${payload.stage})`;
                          if (payload.code) serverMessage += ` (Code: ${payload.code})`;
                          if (payload.details) serverMessage += ` — ${payload.details}`;
                        } catch {
                          serverMessage = responseText;
                        }
                      }
                      serverMessage = `HTTP ${response.status}: ${serverMessage}`;
                    }
                    throw new Error(serverMessage);
                  }
                  if (!data?.success) {
                    throw new Error(data?.error || 'The payment service could not save your receipt.');
                  }

                  setPaymentMessage('Success: Your receipt has been submitted. It is now awaiting admin verification.');
                  setSelectedPaymentFile(null);
                  setPaymentPreviewUrl(null);
                  await loadDashboard(true);
                } catch (error: any) {
                  console.error('Payment proof submission error:', {
                    message: error?.message,
                    uploadedPath,
                    error,
                  });
                  const message = error?.message || 'An unexpected error occurred.';
                  setPaymentMessage(`Error: ${message}`);
                } finally {
                  setPaymentBusy(false);
                }
              }}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF2E8] text-[#355E3B]"><ShieldCheck size={18} /></span>
                    <div>
                      <h4 className="font-extrabold text-slate-900">Upload Transaction Receipt</h4>
                      <p className="mt-0.5 text-sm text-slate-500">Attach a clear screenshot of your successful payment.</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-medium text-slate-500">Accepted formats: JPG, PNG, WEBP · Maximum file size: 10 MB</p>
                </div>

                <label className="group flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B8CBB8] bg-white px-4 py-6 text-center transition duration-200 hover:border-[#355E3B] hover:bg-[#F2F7F1]">
                  <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF2E8] text-[#355E3B] transition group-hover:scale-105"><Download size={20} /></span>
                  <span className="text-sm font-bold text-slate-800">{selectedPaymentFile ? 'Choose a different receipt' : 'Click to choose your receipt'}</span>
                  <span className="mt-1 text-xs text-slate-500">Browse files from your device</span>
                  <input
                    name="paymentProof"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    disabled={paymentBusy}
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      setSelectedPaymentFile(file);
                      setPaymentMessage('');
                      setPaymentPreviewUrl(
                        file && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
                          ? URL.createObjectURL(file)
                          : null
                      );
                    }}
                  />
                </label>

                {selectedPaymentFile && (
                  <div className="flex flex-col gap-3 rounded-2xl border border-[#DDE8DC] bg-white p-3 sm:flex-row sm:items-center">
                    {paymentPreviewUrl && <img src={paymentPreviewUrl} alt="Selected payment receipt preview" className="h-28 w-full rounded-xl border border-slate-100 object-contain bg-slate-50 sm:w-36" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#64816A]">Selected File</p>
                      <p className="mt-1 break-all text-sm font-semibold text-slate-800">{selectedPaymentFile.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{(selectedPaymentFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                    <button type="button" disabled={paymentBusy} onClick={() => {
                      setSelectedPaymentFile(null);
                      setPaymentPreviewUrl(null);
                      setPaymentMessage('');
                      const input = document.querySelector<HTMLInputElement>('input[name="paymentProof"]');
                      if (input) input.value = '';
                    }} className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed">
                      Remove
                    </button>
                  </div>
                )}

                {paymentMessage && (
                  <div className={`rounded-xl border p-3 text-sm leading-6 ${
                    paymentMessage.startsWith('Success:')
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : paymentMessage.startsWith('Error:')
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-[#DDE8DC] bg-white text-[#355E3B]'
                  }`} role="status" aria-live="polite">
                    {paymentBusy && <span className="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-r-transparent align-[-2px]" />}
                    {paymentMessage}
                  </div>
                )}

                <button type="submit" disabled={paymentBusy || !selectedPaymentFile} className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#274A2E] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#355E3B]/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm">
                  {paymentBusy ? 'Submitting Receipt…' : 'Submit Receipt for Verification'}
                  {paymentBusy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" /> : <ChevronRight size={17} />}
                </button>
                <p className="text-center text-xs leading-5 text-slate-500">Your receipt is stored securely and shared only with the ARSFAMTECH administration team for manual verification.</p>
              </form>
            )}
            <p className="text-center text-xs text-slate-400">Your payment proof is shared securely with the ARSFAMTECH admin team for manual verification.</p>
          </div>
        </section>
      </div>
    );
  };

  const renderCertificate = () => {
    if (loading || refreshing) {
      return (
        <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
          <RefreshCw size={18} className="animate-spin" />
          Loading your latest certificate information...
        </div>
      );
    }

    const paymentApproved = (payment?.status || '').toLowerCase() === 'approved';
    const credentialId = certificate?.certificate_id || intern.intern_id;
    const credentialName = `${certificate?.internship_track || program} Internship Certificate`;
    const issueDateValue = certificate?.issue_date || payment?.reviewed_at || null;
    const issueDate = issueDateValue ? parseLocalDate(issueDateValue) : null;
    const credentialUrl = `https://www.arsfamtech.site/verify?certificate=${encodeURIComponent(credentialId)}`;
    const linkedInParams = new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: credentialName,
      organizationName: 'ARSFAMTECH',
      certId: credentialId,
      certUrl: credentialUrl,
    });
    if (issueDate && !Number.isNaN(issueDate.getTime())) {
      linkedInParams.set('issueYear', String(issueDate.getFullYear()));
      linkedInParams.set('issueMonth', String(issueDate.getMonth() + 1));
    }
    const linkedInCredentialUrl = `https://www.linkedin.com/profile/add?${linkedInParams.toString()}`;
    return (
    <div className="space-y-6">
      <JourneyProgressCard />
      <SectionHeading
        eyebrow="Your achievement"
        title={paymentApproved ? 'Claim Your Certificate' : 'Certificate'}
        description={paymentApproved ? 'Your payment is approved. Your internship journey progress is now complete.' : 'Your official ARSFAMTECH internship completion certificate.'}
      />
      {paymentApproved && <button type="button" onClick={() => { setShowGraduationCelebration(true); window.setTimeout(() => setShowGraduationCelebration(false), 6500); }} className="inline-flex items-center gap-2 border border-[#355E3B] bg-white px-4 py-2 text-sm font-bold text-[#355E3B] transition hover:bg-[#F0F5EF]"><Sparkles size={16} /> Celebrate Again</button>}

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
          {certificatePreviewUrl ? (
            <>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-[#355E3B]"><CheckCircle2 size={24} /></div>
                <div><h4 className="font-bold text-slate-900">Your issued certificate is ready.</h4><p className="text-sm text-slate-500">Your original issued PDF is shown below. You can download the same document.</p></div>
              </div>
              <div className="mt-5 mx-auto w-full max-w-[430px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {certificatePreviewStatus === 'loading' && <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500"><RefreshCw size={18} className="animate-spin" /> Preparing your certificate preview...</div>}
                <canvas ref={certificateCanvasRef} aria-label="Complete ARSFAMTECH issued completion certificate" className={`block h-auto w-full bg-white ${certificatePreviewStatus === 'ready' ? '' : 'hidden'}`} />
                {certificatePreviewStatus === 'error' && <div className="p-5 text-center text-sm text-red-700"><p className="font-semibold">Preview could not be displayed.</p><p className="mt-1 text-xs leading-5">{certificatePreviewError}</p><button type="button" onClick={() => setCertificatePreviewRetry((v) => v + 1)} className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold hover:bg-red-50">Retry preview</button></div>}
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DateBox label="Certificate ID" value={certificate?.certificate_id || intern.intern_id} />
                <DateBox label="Issue date" value={formatDate(certificate?.issue_date || payment?.reviewed_at)} />
                <DateBox label="Internship track" value={certificate?.internship_track || program} />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" disabled={!certificatePreviewUrl} onClick={() => certificatePreviewUrl && void downloadDocument(certificatePreviewUrl, `ARSFAMTECH-Certificate-${intern.intern_id}.pdf`)} className="inline-flex items-center gap-2 rounded-xl bg-[#355E3B] px-6 py-3 font-semibold text-white transition hover:bg-[#274A2E] disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={18} /> Download Certificate
                </button>
                <a href={linkedInCredentialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[#355E3B] px-6 py-3 font-semibold text-[#355E3B] transition hover:bg-[#F0F5EF]">Add to LinkedIn</a>
              </div>
              <div className="mt-8 border-t border-slate-200 pt-7">
                <div className="relative overflow-hidden rounded-2xl border border-[#E5EBDD] bg-gradient-to-br from-[#F7FAF5] via-white to-[#F4F0E5] p-5 shadow-sm sm:p-7">
                  <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#E8EFE5]/70 blur-2xl" />
                  <div className="relative">
                    <div className="mb-5 flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#355E3B] text-white shadow-md shadow-[#355E3B]/20">
                        <Sparkles size={22} />
                      </div>
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#64816A]">Your voice matters</p>
                        <h4 className="mt-1 text-xl font-extrabold tracking-tight text-[#243D28] sm:text-2xl">Share Your Experience</h4>
                        <p className="mt-1 text-sm leading-6 text-slate-600">Your feedback helps us create a better learning experience for every intern.</p>
                      </div>
                    </div>
                    {experienceLoading ? (
                      <p className="flex items-center gap-2 text-sm text-slate-500" role="status">
                        <RefreshCw size={16} className="animate-spin" />
                        Loading your experience...
                      </p>
                    ) : (
                    <form onSubmit={submitExperience} className="space-y-5">
                      <fieldset>
                        <legend className="mb-2 text-sm font-bold text-slate-800">Rate your experience</legend>
                        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Rating from one to five stars">
                          {[1, 2, 3, 4, 5].map((value) => (
                            <button key={value} type="button" role="radio" aria-checked={experienceRating === value} aria-label={`${value} star${value > 1 ? 's' : ''}`} onClick={() => setExperienceRating(value)} className="rounded-lg p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#D7A83E]">
                              <Star size={30} className={value <= experienceRating ? 'fill-[#E5B544] text-[#D5A12C]' : 'fill-transparent text-slate-300'} />
                            </button>
                          ))}
                          <span className="ml-1 rounded-full bg-[#F5EBD1] px-3 py-1 text-xs font-extrabold text-[#8A641B]">{experienceRating}.0 / 5</span>
                        </div>
                      </fieldset>
                      <label className="block text-sm font-bold text-slate-800">Tell us about your journey
                        <textarea value={experienceMessage} onChange={(e) => setExperienceMessage(e.target.value)} rows={5} maxLength={3000} placeholder="What did you learn? How did ARSFAMTECH help you grow? Share your experience..." className="mt-2 w-full rounded-xl border border-[#DCE5D8] bg-white/90 px-4 py-3 text-sm font-normal leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#64816A] focus:ring-4 focus:ring-[#355E3B]/10" required />
                        <span className="mt-1 block text-right text-[11px] font-medium text-slate-400">{experienceMessage.length}/3000</span>
                      </label>
                      <label className="flex items-start gap-3 rounded-xl border border-[#E6E9DF] bg-white/80 p-4 text-xs leading-5 text-slate-600">
                        <input type="checkbox" checked={experienceConsent} onChange={(e) => setExperienceConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#355E3B]" />
                        <span>I give ARSFAMTECH permission to display my name, Intern ID, internship program, and review publicly after admin approval. If unchecked, my feedback will remain visible only to the administration team.</span>
                      </label>
                      {experienceRecord?.status && <p className="text-xs text-slate-500">Review status: <strong className="text-[#355E3B]">{statusLabel(experienceRecord.status)}</strong></p>}
                      {experienceNotice && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{experienceNotice}</p>}
                      {experienceError && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{experienceError}</p>}
                      <div className="flex flex-wrap items-center gap-3">
                        <button type="submit" disabled={experienceBusy || experienceMessage.trim().length < 10} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#355E3B] to-[#527B57] px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-[#355E3B]/20 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
                          {experienceBusy ? <><RefreshCw size={16} className="animate-spin" /> Submitting...</> : <><Star size={16} className="fill-current" /> {experienceRecord ? 'Update Review' : 'Submit Review'}</>}
                        </button>
                        {experienceRecord && <button type="button" disabled={experienceBusy} onClick={() => void deleteExperience()} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-rose-200 bg-white px-5 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">Delete Review</button>}
                      </div>
                      <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={14} className="text-[#64816A]" /> Reviews are checked by our team and published only after admin approval.</p>
                    </form>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto max-w-[720px] overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
                <div className="flex aspect-[297/210] flex-col items-center justify-center bg-white p-6 text-center">
                  <Award className="text-[#64816A]" size={42} />
                  <p className="mt-5 text-sm font-extrabold tracking-[0.14em] text-slate-700">COMPLETE JOURNEY FOR CERTIFICATION</p>
                  <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">Your certificate unlocks automatically after your payment is approved by the ARSFAMTECH admin team.</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-500">Certificate status: {paymentApproved ? 'Ready to claim' : statusLabel(certificate?.status || 'not_issued')}</p>
            </>
          )}
        </div>
      </div>
    </div>
    );
  };

  const safeActiveTab: Tab = canOpenTab(activeTab) ? activeTab : currentStageTab;
  const content = {
    overview: renderOverview,
    lor: renderLor,
    internship: renderInternship,
    mcq: renderMcq,
    project: renderProject,
    payment: renderPayment,
    certificate: renderCertificate,
  }[safeActiveTab]();

  return (
    <div className="min-h-screen bg-[#F5F7F4] text-slate-800 [&_button]:!rounded-md">
      {showGraduationCelebration && <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden bg-[#17351F]/20" aria-hidden="true"><style>{`@keyframes arsBalloonRise{0%{transform:translateY(115vh) rotate(-8deg);opacity:0}12%{opacity:1}100%{transform:translateY(-130vh) rotate(10deg);opacity:.85}}@keyframes arsConfettiFall{0%{transform:translateY(-12vh) rotate(0)}100%{transform:translateY(115vh) rotate(720deg)}}@keyframes arsCelebratePop{0%{transform:scale(.65);opacity:0}65%{transform:scale(1.05);opacity:1}100%{transform:scale(1);opacity:1}}`}</style><div className="absolute inset-0 flex items-center justify-center"><div className="animate-[arsCelebratePop_.8s_ease-out_both] rounded-2xl border border-white/60 bg-white/95 px-7 py-8 text-center shadow-2xl sm:px-12"><div className="text-4xl">🎓</div><p className="mt-3 text-xs font-extrabold uppercase tracking-[.25em] text-[#64816A]">A milestone worth celebrating</p><h2 className="mt-2 text-3xl font-black text-[#24452B] sm:text-5xl">Congratulations, {displayName}!</h2><p className="mt-3 text-sm font-semibold text-slate-600">{intern.intern_id} · {program}</p><p className="mt-2 text-sm text-slate-500">Your ARSFAMTECH journey is a proud achievement.</p></div></div>{Array.from({length:22},(_,i)=><span key={`b${i}`} className="absolute bottom-[-15vh] block rounded-[50%] shadow-lg" style={{left:`${(i*47)%97}%`,width:`${28+(i*13)%30}px`,height:`${38+(i*17)%38}px`,background:['#D94B4B','#E5B84B','#4D9560','#F5F1E8','#B9A5D6','#E99CBA'][i%6],animation:`arsBalloonRise ${5+(i%5)*.7}s ${(i%8)*.19}s ease-in infinite`}}><span className="absolute left-1/2 top-full h-12 border-l border-slate-500/50" /></span>)}{Array.from({length:70},(_,i)=><i key={`c${i}`} className="absolute top-[-5vh] h-2 w-1" style={{left:`${(i*31)%100}%`,background:['#D6A83D','#355E3B','#D96A6A','#A7C8A5'][i%4],animation:`arsConfettiFall ${3+(i%5)*.55}s ${(i%11)*.12}s linear infinite`}} />)}</div>}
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
              <label className={`relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/30 bg-[#DDEBDD] text-lg font-bold text-[#355E3B] ${profilePhotoBusy ? 'pointer-events-none opacity-60' : ''}`} title={profilePhotoUrl ? 'Change profile picture' : 'Upload profile picture'}>
                {profilePhotoUrl ? <img src={profilePhotoUrl} alt="Your profile" className="h-full w-full object-cover" /> : displayName.charAt(0).toUpperCase()}
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition hover:opacity-100"><Camera size={15} /></span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={profilePhotoBusy} onChange={(event) => { void uploadProfilePhoto(event.target.files?.[0] || null); event.currentTarget.value = ''; }} />
              </label>
              <p className="mt-3 truncate text-sm font-bold">{displayName}</p>
              <p className="mt-1 text-[10px] leading-4 text-green-100/60">{profilePhotoBusy ? 'Uploading picture…' : profilePhotoMessage || 'Click photo to upload or replace'}</p>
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
              const unlocked = canOpenTab(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  disabled={!unlocked}
                  aria-disabled={!unlocked}
                  title={unlocked ? item.label : 'This stage is locked until the previous stage is approved.'}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? 'bg-white text-[#355E3B] shadow-sm'
                      : unlocked
                        ? 'text-green-50/80 hover:bg-white/10 hover:text-white'
                        : 'cursor-not-allowed text-green-100/35 opacity-55'
                  }`}
                >
                  <Icon size={18} />
                  <span className="flex-1">{item.label}</span>
                  {selected ? <ChevronRight size={16} /> : !unlocked ? <ShieldCheck size={14} /> : null}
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
              className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-green-50/80 transition hover:bg-red-500/15 hover:text-white disabled:opacity-50"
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
              <button
                onClick={goBack}
                className="rounded-md border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                aria-label="Go back to previous portal section"
                title="Back"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {navigation.find((item) => item.id === safeActiveTab)?.label || (safeActiveTab === 'lor' ? 'Letter of Recommendation' : '')}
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
              <label className={`relative flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#DDE8DC] bg-[#EAF1E9] font-bold text-[#355E3B] ${profilePhotoBusy ? 'pointer-events-none opacity-60' : ''}`} title={profilePhotoUrl ? 'Change profile picture' : 'Upload profile picture'}>
                {profilePhotoUrl ? <img src={profilePhotoUrl} alt="Your profile" className="h-full w-full object-cover" /> : displayName.charAt(0).toUpperCase()}
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition hover:opacity-100"><Camera size={14} /></span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={profilePhotoBusy} onChange={(event) => { void uploadProfilePhoto(event.target.files?.[0] || null); event.currentTarget.value = ''; }} />
              </label>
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
      className="flex min-h-[105px] flex-col items-start justify-between rounded-md border border-slate-200 bg-white p-4 text-left transition hover:border-[#A9C1A9] hover:bg-[#F7FAF6]"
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

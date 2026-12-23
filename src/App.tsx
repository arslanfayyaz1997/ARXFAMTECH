import { supabase } from './lib/supabase';
import AdminDashboard from './components/AdminDashboard';
import PortalLogin from './components/PortalLogin';
import InternDashboard from './components/InternDashboard';
import ApprovedInternExperiences from './components/ApprovedInternExperiences';
import VerifyPage from './components/VerifyPage';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  Menu, X, ArrowUp, ChevronRight, BadgeCheck, Clock, Award,
  Mail, Linkedin, Instagram, Facebook, MessageCircle, Sparkles
} from 'lucide-react';
import { CONFIG } from './config';
import { tracks, trackFilters, services, projects, partners } from './data';

/* ================= CONFIGURATION ================= */

const nav = [
  ['Home', 'home'],
  ['Internships', 'internships'],
  ['Services', 'services'],
  ['Courses', 'courses'],
  ['Projects', 'projects'],
  ['About Us', 'founder']
];

const field = 'mt-2 w-full border border-[#D7E3D8] bg-white px-4 py-3 text-sm text-[#183B22] outline-none transition placeholder:text-slate-400 focus:border-[#355E3B] focus:ring-2 focus:ring-[#355E3B]/15';
const labelClass = 'block text-sm font-semibold text-[#24452A]';

/* ================= LOGO ================= */

function Logo() {
  return (
    <a href="#home" className="flex items-center gap-2">
      <span
        role="img"
        aria-label="ARSFAMTECH logo"
        className="h-11 w-11 shrink-0 bg-[#355E3B]"
        style={{
          WebkitMaskImage: "url('/logo-symbol.png')",
          maskImage: "url('/logo-symbol.png')",
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskSize: 'contain',
          maskSize: 'contain'
        }}
      />
      <span className="font-display text-xl font-extrabold tracking-tight text-[#355E3B]">
        ARSFAMTECH
      </span>
    </a>
  );
}

/* ================= HEADER ================= */


function Header({ onPortalClick }: { onPortalClick: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-40% 0px -50% 0px' });

    nav.forEach(([, id]) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#355E3B]/15 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {nav.map(([label, id]) => (
            <a key={id} href={`#${id}`}
              className={`relative px-3 py-2 text-sm font-semibold transition ${
                active === id ? 'text-[#355E3B]' : 'text-slate-600 hover:text-[#355E3B]'
              }`}>
              {label}
              {active === id && (
                <motion.span layoutId="nav-indicator"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-[#355E3B]" />
              )}
            </a>
          ))}

          <a
            href="/verify-documents"
            className="relative px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#355E3B]"
          >
            Verify Documents
          </a>

          <button onClick={onPortalClick}
            className="ml-3 bg-[#355E3B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#24452A]">
            Internship Portal
          </button>
        </nav>

        <button className="text-[#355E3B] lg:hidden"
          aria-label="Toggle menu" aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#355E3B]/10 bg-white px-5 pb-4 lg:hidden">

            {nav.map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setOpen(false)}
                className="block px-3 py-3 font-semibold text-[#355E3B] hover:bg-[#F1F6F0]">
                {label}
              </a>
            ))}

            <a
              href="/verify-documents"
              onClick={() => setOpen(false)}
              className="block px-3 py-3 font-semibold text-[#355E3B] hover:bg-[#F1F6F0]"
            >
              Verify Documents
            </a>

            <button onClick={() => {
              setOpen(false);
              onPortalClick();
            }}
              className="mt-2 w-full bg-[#355E3B] px-4 py-3 text-left font-bold text-white">
              Internship Portal
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}


/* ================= HORIZONTAL HERO ALERT ================= */


/* ================= HORIZONTAL HIRING ALERT ================= */

function HorizontalAlert() {
  const message = 'ALERT  ·  ARSFAMTECH IS HIRING ITS NEW BATCH  ·  APPLY NOW';

  return (
    <a
      href="#apply"
      aria-label="ARSFAMTECH is hiring its new batch. Apply now."
      className="relative z-20 block w-full overflow-hidden border-y border-white/20 bg-[#24452A] py-4 text-white"
    >
      <div className="hiring-marquee flex w-max items-center whitespace-nowrap">
        {[0, 1, 2, 3].map((item) => (
          <span
            key={item}
            className="shrink-0 px-10 text-sm font-extrabold tracking-[0.15em] sm:text-base"
          >
            {message}
          </span>
        ))}
      </div>

      <style>{`
        @keyframes hiring-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        .hiring-marquee {
          animation: hiring-marquee 22s linear infinite;
          white-space: nowrap;
          flex-wrap: nowrap;
        }

        .hiring-marquee span {
          white-space: nowrap;
          flex-shrink: 0;
        }

        @media (prefers-reduced-motion: reduce) {
          .hiring-marquee {
            animation: none;
          }
        }
      `}</style>
    </a>
  );
}


/* ================= ANIMATED STATISTICS ================= */

function StatCard({ value, label, index, color }: {
  value: number; label: string; index: number; color: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const start = performance.now();
    let frame = 0;

    const update = (now: number) => {
      const progress = Math.min(1, (now - start) / 1800);
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [visible, value]);

  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15 }}
      className="border-b border-white/20 pb-5 last:border-0">
      <p className="font-display text-5xl font-black leading-none sm:text-6xl md:text-7xl"
        style={{ color }}>
        {count.toLocaleString('en-US')}+
      </p>
      <p className="mt-2 text-xs font-bold uppercase tracking-[0.17em] text-white/85 md:text-sm">
        {label}
      </p>
    </motion.div>
  );
}

/* ================= HERO ================= */


function Hero() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#355E3B] px-5 pb-10 pt-28 text-white"
    >

      {/* PREMIUM HUNTER GREEN BACKGROUND DESIGN */}

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">

        {/* Deep Hunter Green Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#183D27] via-[#355E3B] to-[#456B4A]" />

        {/* Top Left Glow */}
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#A8C9A8]/20 blur-[130px]" />

        {/* Right Glow */}
        <div className="absolute -right-32 top-1/4 h-[450px] w-[450px] rounded-full bg-[#B8D5B8]/15 blur-[130px]" />

        {/* Bottom Glow */}
        <div className="absolute -bottom-48 left-1/4 h-[500px] w-[500px] rounded-full bg-[#183A20]/50 blur-[130px]" />

        {/* Technology Grid */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "55px 55px"
          }}
        />

        {/* Decorative Circle Outline */}
        <div className="absolute -right-32 top-16 h-[500px] w-[500px] rounded-full border border-white/[0.08]" />
        <div className="absolute -right-16 top-32 h-[370px] w-[370px] rounded-full border border-white/[0.08]" />

        {/* Bottom Light Line */}
        <div className="absolute bottom-0 h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 pr-8 md:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] md:gap-14 md:pr-10">

        <div className="max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 inline-flex items-center gap-2 border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-[#DCE9DC] backdrop-blur">
            <Sparkles size={15} />
            GLOBAL INTERNSHIP & TECHNOLOGY PLATFORM
          </motion.div>

          <motion.p initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-3 font-display text-xs font-extrabold uppercase tracking-[0.25em] text-[#BDD2BE] md:text-base">
            LEARN · BUILD · INNOVATE
          </motion.p>

          <motion.h1 initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl">
            Build Skills.<br />
            <span className="text-[#DCE9DC]">Gain Experience.</span><br />
            Shape Your Future.
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-5 max-w-xl text-sm leading-7 text-white/80 md:text-base">
            ARSFAMTECH is a technology and internship platform helping students and aspiring professionals develop practical skills through remote internships, real-world projects, and industry-focused learning. Build your portfolio, explore emerging technologies, and take the next step toward your career.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-7 flex flex-wrap gap-3">

            <a href="#services"
              className="inline-flex items-center gap-3 border border-white/35 bg-white px-6 py-3.5 text-sm font-bold text-[#355E3B] transition hover:-translate-y-1 hover:bg-[#DCE9DC]">
              Explore Programs <ChevronRight size={17} />
            </a>

            <a href="#apply"
              className="inline-flex items-center gap-3 border border-white/50 bg-transparent px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/15">
              Apply for Internship <ChevronRight size={17} />
            </a>
          </motion.div>
        </div>

        <motion.aside initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35, duration: 0.75 }}
          className="w-full max-w-sm justify-self-start md:justify-self-end"
          aria-label="ARSFAMTECH highlights">

          <p className="mb-6 text-xs font-extrabold tracking-[0.22em] text-[#BDD2BE]">
            OUR IMPACT
          </p>

          <div className="space-y-6">
            <StatCard value={300} label="Interns Mentored" index={0} color="#FDE68A" />
            <StatCard value={tracks.length} label="Internship Tracks" index={1} color="#93C5FD" />
            <StatCard value={services.length} label="Digital Services" index={2} color="#F9A8D4" />
          </div>
        </motion.aside>

        <div className="col-span-full flex items-center gap-3 text-[10px] font-semibold tracking-wide text-white/60 md:text-xs">
          <span className="h-px w-10 bg-white/50" />
          PRACTICAL LEARNING · REAL PROJECTS · CAREER GROWTH
        </div>
      </div>
    </section>
  );
}


/* ================= INTERNSHIPS ================= */

function Internships() {
  const [filter, setFilter] = useState('All');
  const list = tracks.filter(track => filter === 'All' || track.c === filter);

  const photos = [
    'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1556075798-4825dfaaf498?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1535378620166-273708d44e4c?auto=format&fit=crop&w=900&q=80'
  ];

  return (
    <section id="internships" className="mx-auto max-w-7xl px-5 py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-white/75">
          Find Your Direction · Build Your Future
        </p>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-white md:text-5xl">
          Explore Our Internship Programs
        </h2>
        <h3 className="mt-4 font-display text-lg font-bold text-white md:text-2xl">
          Choose Your Learning Path
        </h3>
        <p className="mt-2 text-sm leading-7 text-white/85 md:text-base">
          Choose a program that matches your ambition. Develop in-demand skills, gain hands-on experience through practical projects, and create work you can confidently showcase in your professional portfolio.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {trackFilters.map(item => (
          <button key={item} aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`border px-4 py-2 text-xs font-bold transition ${
              filter === item
                ? 'border-white bg-white text-[#355E3B]'
                : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
            }`}>
            {item}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(track => {
          const originalIndex = tracks.findIndex(item => item.n === track.n);
          return (
            <motion.article layout key={track.n}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group overflow-hidden border border-white/20 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">

              <div className="relative h-44 overflow-hidden bg-[#EAF2E8]">
                <img src={photos[originalIndex % photos.length]}
                  alt={`${track.n} internship`} loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#355E3B]">
                  <BadgeCheck size={13} /> Verified Internship
                </span>
              </div>

              <div className="p-5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#527653]">{track.c}</p>
                <h3 className="mt-1 min-h-12 font-display text-lg font-bold leading-snug text-[#24452A]">{track.n}</h3>
                <p className="mt-2 min-h-12 text-sm leading-5 text-slate-600">{track.d}</p>

                <div className="mt-4 space-y-2 border-t border-[#EAF2E8] pt-3 text-xs text-slate-600">
                  <p className="flex items-center gap-2"><Clock size={14} /> Practical project-based learning</p>
                  <p className="flex items-center gap-2"><Award size={14} /> Certificate + Letter of Recommendation*</p>
                </div>

                <a href="#apply"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#355E3B] px-4 py-2.5 text-sm font-bold text-[#355E3B] transition hover:bg-[#355E3B] hover:text-white">
                  Apply Now <ChevronRight size={16} />
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
      <p className="mt-8 text-center text-xs text-white/70">
        *Certificates and recognition are subject to successful completion and program requirements.
      </p>
    </section>
  );
}


/* ================= APPLICATION FORM ================= */

type ApplicationData = {
  fullName: string;
  email: string;
  whatsapp: string;
  city: string;
  gender: string;
  qualification: string;
  institute: string;
  status: string;
  program: string;
  duration: string;
  feeAgreement: boolean;
  github: string;
  linkedin: string;
  laptop: string;
  source: string;
  question: string;
};

const initialApplication: ApplicationData = {
  fullName: '',
  email: '',
  whatsapp: '',
  city: '',
  gender: '',
  qualification: '',
  institute: '',
  status: '',
  program: tracks[0]?.n || '',
  duration: '2 weeks',
  feeAgreement: false,
  github: '',
  linkedin: '',
  laptop: '',
  source: '',
  question: ''
};

function Apply() {
  const [data, setData] = useState<ApplicationData>(initialApplication);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const update = <K extends keyof ApplicationData>(
    key: K,
    value: ApplicationData[K]
  ) => {
    setData(previous => ({
      ...previous,
      [key]: value
    }));
    setMessage('');
  };

  const stepValid = () => {
    if (step === 0) {
      if (
        !data.fullName.trim() ||
        !data.email.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()) ||
        !data.whatsapp.trim() ||
        !data.city.trim() ||
        !data.gender
      ) {
        setMessage('Please complete all personal details correctly.');
        return false;
      }
    }

    if (step === 1) {
      if (
        !data.qualification ||
        !data.institute.trim() ||
        !data.status
      ) {
        setMessage('Please complete all education details.');
        return false;
      }
    }

    if (step === 2) {
      if (!data.program || !data.duration) {
        setMessage('Please select your internship program and duration.');
        return false;
      }
    }

    if (step === 3) {
      if (!data.feeAgreement) {
        setMessage('Please read and accept the internship fee policy.');
        return false;
      }
    }

    if (step === 4) {
      if (!data.laptop || !data.source) {
        setMessage('Please complete the required additional information.');
        return false;
      }
    }

    setMessage('');
    return true;
  };

  const next = () => {
    if (stepValid()) {
      setStep(current => Math.min(4, current + 1));
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stepValid()) return;

    setBusy(true);
    setMessage('');

    try {
      const { data: result, error } = await supabase.functions.invoke(
        'submit-application',
        {
          body: {
            fullName: data.fullName.trim(),
            email: data.email.trim().toLowerCase(),
            whatsapp: data.whatsapp.trim(),
            city: data.city.trim(),
            gender: data.gender,
            qualification: data.qualification,
            institute: data.institute.trim(),
            status: data.status,
            program: data.program,
            duration: data.duration,
            feeAgreement: data.feeAgreement,
            github: data.github.trim(),
            linkedin: data.linkedin.trim(),
            laptop: data.laptop,
            source: data.source,
            question: data.question.trim()
          }
        }
      );

      if (error) {
        console.error('Application submission error:', error);
        throw new Error(
          'Application could not be submitted. Please try again later.'
        );
      }

      if (!result?.success) {
        throw new Error(
          result?.message || 'We could not submit your application.'
        );
      }

      setShowSuccess(true);
      setMessage('');
      setData(initialApplication);
      setStep(0);

    } catch (error) {
      console.error('Application submission failed:', error);

      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const formSteps = [
    'Personal Details',
    'Education Details',
    'Internship Selection',
    'Fee & Payment Policy',
    'Additional Information'
  ];

  return (
    <section id="apply" className="bg-transparent px-5 py-20 md:py-24">
      <div className="mx-auto max-w-4xl">

        <div className="mx-auto mb-9 max-w-2xl text-center">
          <span className="inline-flex border border-white/30 bg-white/15 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[.18em] text-white">
            Your next step starts here
          </span>

          <h2 className="mt-4 font-display text-3xl font-extrabold text-white md:text-5xl">
            Apply for an Internship
          </h2>

          <p className="mt-4 text-sm leading-7 text-white/85 md:text-base">
            Take the first step towards practical experience. Complete your application accurately. Our team will review your details and contact shortlisted applicants.
          </p>
        </div>

        <div className="overflow-hidden border border-white/80 bg-white shadow-[0_24px_80px_rgba(24,59,34,0.14)]">

          <div className="bg-gradient-to-r from-[#24452A] via-[#355E3B] to-[#527653] px-6 py-7 text-white md:px-9">

            <p className="text-xs font-bold uppercase tracking-[.2em] text-white/75">
              ARSFAMTECH
            </p>

            <h3 className="mt-2 font-display text-xl font-extrabold md:text-2xl">
              Internship Program 2027
            </h3>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
              Gain practical experience, develop in-demand technical skills, work on guided projects and build your professional portfolio through a remote internship.
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="border border-white/25 bg-white/15 px-3 py-1">2 Weeks</span>
              <span className="border border-white/25 bg-white/15 px-3 py-1">Remote</span>
              <span className="border border-white/25 bg-white/15 px-3 py-1">Practical Learning</span>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {formSteps.map((item, index) => (
                <div
                  key={item}
                  className={`h-1.5 flex-1 ${
                    index <= step ? 'bg-white' : 'bg-white/25'
                  }`}
                />
              ))}
            </div>

            <div className="mt-3 flex justify-between gap-3 text-xs font-semibold text-white/80">
              <span>
                Section {step + 1} of 5 · {formSteps[step]}
              </span>
              <span>
                {Math.round(((step + 1) / 5) * 100)}% complete
              </span>
            </div>
          </div>

          <form onSubmit={onSubmit} className="p-6 md:p-9">

            {/* STEP 1: PERSONAL DETAILS */}

            {step === 0 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">
                  Welcome to ARSFAMTECH!
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Start your professional journey with practical learning and guided technical projects.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">

                  <div className="bg-[#F4F8F4] p-4">
                    <p className="text-xs font-extrabold uppercase text-[#355E3B]">
                      Program Details
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      Duration: <strong>2 Weeks</strong><br />
                      Mode: <strong>100% Remote</strong><br />
                      Type: <strong>Unpaid Internship</strong>
                    </p>
                  </div>

                  <div className="bg-[#F4F8F4] p-4">
                    <p className="text-xs font-extrabold uppercase text-[#355E3B]">
                      What You Will Gain
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      Practical project experience<br />
                      Technical skill development<br />
                      Portfolio development<br />
                      Professional collaboration
                    </p>
                  </div>

                  <div className="bg-[#F4F8F4] p-4 sm:col-span-2">
                    <p className="text-xs font-extrabold uppercase text-[#355E3B]">
                      Completion & Recognition
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      Successfully completing the internship and fulfilling program requirements makes you eligible for an official Internship Completion Certificate. A Letter of Recommendation and Top Performer recognition may also be awarded according to performance and eligibility.
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm font-semibold text-[#355E3B]">
                  Please provide accurate information. Our team will review applications and contact selected candidates.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">

                  <label className={labelClass}>
                    Full Name (As per Certificate) *
                    <input
                      className={field}
                      value={data.fullName}
                      onChange={e => update('fullName', e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    Email Address *
                    <input
                      className={field}
                      type="email"
                      value={data.email}
                      onChange={e => update('email', e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    WhatsApp Number *
                    <input
                      className={field}
                      type="tel"
                      value={data.whatsapp}
                      onChange={e => update('whatsapp', e.target.value)}
                      placeholder="+92 3XX XXXXXXX"
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    City *
                    <input
                      className={field}
                      value={data.city}
                      onChange={e => update('city', e.target.value)}
                      placeholder="Your city"
                      required
                    />
                  </label>

                  <label className={`${labelClass} sm:col-span-2`}>
                    Gender *
                    <select
                      className={field}
                      value={data.gender}
                      onChange={e => update('gender', e.target.value)}
                      required
                    >
                      <option value="">Select your gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {/* STEP 2: EDUCATION DETAILS */}

            {step === 1 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">
                  Education Details
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Please provide your educational information.
                </p>

                <div className="mt-6 grid gap-5">

                  <label className={labelClass}>
                    Highest Qualification *
                    <select
                      className={field}
                      value={data.qualification}
                      onChange={e => update('qualification', e.target.value)}
                      required
                    >
                      <option value="">Select highest qualification</option>
                      <option>Matric</option>
                      <option>Intermediate</option>
                      <option>Diploma</option>
                      <option>Bachelor's</option>
                      <option>M.Phil / PhD</option>
                    </select>
                  </label>

                  <label className={labelClass}>
                    Institute / University Name *
                    <input
                      className={field}
                      value={data.institute}
                      onChange={e => update('institute', e.target.value)}
                      placeholder="Enter institute or university name"
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    Current Status *
                    <select
                      className={field}
                      value={data.status}
                      onChange={e => update('status', e.target.value)}
                      required
                    >
                      <option value="">Select current status</option>
                      <option>Student</option>
                      <option>Graduate</option>
                      <option>Other</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {/* STEP 3: INTERNSHIP SELECTION */}

            {step === 2 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">
                  Internship Selection
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Choose the program that best matches your interests and career goals.
                </p>

                <div className="mt-6 grid gap-5">

                  <label className={labelClass}>
                    Select Your Internship Program *
                    <select
                      className={field}
                      value={data.program}
                      onChange={e => update('program', e.target.value)}
                      required
                    >
                      {tracks.map(track => (
                        <option key={track.n} value={track.n}>
                          {track.n}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="border border-[#D7E3D8] bg-[#F4F8F4] p-5">
                    <p className="text-sm font-bold text-[#24452A]">
                      Internship Duration *
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      All internship programs have a fixed duration of two weeks.
                    </p>

                    <label className="mt-4 flex items-center gap-3 text-sm font-semibold text-[#24452A]">
                      <input
                        type="radio"
                        checked={data.duration === '2 weeks'}
                        onChange={() => update('duration', '2 weeks')}
                      />
                      2 weeks
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: FEE POLICY */}

            {step === 3 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">
                  Internship Fee & Certification Policy
                </h4>

                <div className="mt-5 border border-[#D7E3D8] bg-[#F4F8F4] p-5 text-sm leading-7 text-slate-700">
                  <p>
                    ARSFAMTECH follows a completion-based certification process. Participants are required to clear the applicable internship fee of PKR 300 after successfully completing their internship.
                  </p>

                  <p className="mt-3">
                    Eligible participants will receive their Internship Completion Certificate after successful completion of assigned tasks and fulfillment of certification requirements.
                  </p>

                  <p className="mt-3">
                    Letters of Recommendation and additional recognition are subject to program eligibility and performance.
                  </p>
                </div>

                <label className="mt-6 flex cursor-pointer items-start gap-3 border border-[#D7E3D8] p-4 text-sm font-semibold leading-6 text-[#24452A]">
                  <input
                    className="mt-1 h-4 w-4 accent-[#355E3B]"
                    type="checkbox"
                    checked={data.feeAgreement}
                    onChange={e => update('feeAgreement', e.target.checked)}
                  />

                  I understand and agree that the applicable internship fee of PKR 300 must be cleared after successful completion to receive eligible certification documents. *
                </label>
              </div>
            )}

            {/* STEP 5: ADDITIONAL INFORMATION */}

            {step === 4 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">
                  Additional Information
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  A few final details will help us understand your resources and how you found our program.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">

                  <label className={labelClass}>
                    GitHub Profile Link
                    <input
                      className={field}
                      type="url"
                      value={data.github}
                      onChange={e => update('github', e.target.value)}
                      placeholder="https://github.com/username"
                    />
                  </label>

                  <label className={labelClass}>
                    LinkedIn Profile Link
                    <input
                      className={field}
                      type="url"
                      value={data.linkedin}
                      onChange={e => update('linkedin', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </label>

                  <label className={labelClass}>
                    Do you have access to a laptop or computer? *
                    <select
                      className={field}
                      value={data.laptop}
                      onChange={e => update('laptop', e.target.value)}
                      required
                    >
                      <option value="">Select an option</option>
                      <option>Yes</option>
                      <option>No</option>
                    </select>
                  </label>

                  <label className={labelClass}>
                    How did you hear about ARSFAMTECH? *
                    <select
                      className={field}
                      value={data.source}
                      onChange={e => update('source', e.target.value)}
                      required
                    >
                      <option value="">Select a source</option>
                      <option>Facebook</option>
                      <option>Instagram</option>
                      <option>LinkedIn</option>
                      <option>WhatsApp</option>
                      <option>Friend / Referral</option>
                    </select>
                  </label>

                  <label className={`${labelClass} sm:col-span-2`}>
                    Any Questions or Concerns?
                    <textarea
                      className={field}
                      rows={4}
                      value={data.question}
                      onChange={e => update('question', e.target.value)}
                      placeholder="Write your question here (optional)"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* SUBMISSION MESSAGE */}

            {message && (
              <p
                role="status"
                className="mt-5 border border-[#D7E3D8] bg-[#F4F8F4] px-4 py-3 text-sm font-medium text-[#24452A]"
              >
                {message}
              </p>
            )}

            {/* FORM NAVIGATION */}

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">

              <button
                type="button"
                onClick={() => {
                  setMessage('');
                  setStep(current => Math.max(0, current - 1));
                }}
                disabled={step === 0 || busy}
                className="border border-[#D7E3D8] px-6 py-3 text-sm font-bold text-[#355E3B] transition hover:bg-[#F4F8F4] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={next}
                  disabled={busy}
                  className="bg-[#355E3B] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#24452A] disabled:opacity-60"
                >
                  Next Section <ChevronRight className="ml-2 inline" size={16} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-[#355E3B] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#24452A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? 'Submitting...' : 'Submit Application'}
                </button>
              )}
            </div>

            <p className="mt-5 text-center text-xs leading-5 text-slate-500">
              By submitting this form, you confirm that the information provided is accurate and complete.
            </p>
          </form>
        </div>
      </div>
      {showSuccess && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="application-success-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
              ✓
            </div>

            <h3
              id="application-success-title"
              className="mt-4 text-xl font-extrabold text-[#24452A]"
            >
              Thank You for Submitting Your Application!
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              We appreciate your interest in ARSFAMTECH. Our team has received
              your application and will carefully review the information
              provided. If you are shortlisted, our team will contact you
              through your registered email address.
            </p>

            <p className="mt-3 text-sm font-semibold text-[#355E3B]">
              Thank you for choosing ARSFAMTECH. We wish you the very best!
            </p>

            <button
              type="button"
              onClick={() => setShowSuccess(false)}
              className="mt-6 w-full rounded-xl bg-[#355E3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#24452A]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}


/* ================= SERVICES ================= */

function Services() {
  const serviceImages = [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1559028006-448665bd7c7f?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85'
  ];

  return (
    <section id="services" className="mx-auto max-w-7xl px-5 py-24">
      <div className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-white/75">What We Do</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold text-white md:text-5xl">Ideas Into Digital Reality</h2>
        <p className="mt-3 text-sm leading-7 text-white/90 md:text-base">
          From software and websites to creative branding and AI-powered solutions, we build digital experiences that help businesses grow.
        </p>
        <p className="mt-2 font-bold text-white">Technology. Creativity. Innovation. Your ideas, our expertise.</p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(([name, description], index) => (
          <motion.article key={name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group overflow-hidden border border-white/20 bg-white shadow-xl transition hover:-translate-y-2">
            <div className="h-52 overflow-hidden">
              <img src={serviceImages[index % serviceImages.length]} alt={name} loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            </div>
            <div className="p-6">
              <h3 className="font-display text-xl font-extrabold text-[#24452A]">{name}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
              <div className="mt-5 h-1 w-12 bg-[#355E3B] transition-all group-hover:w-20" />
            </div>
          </motion.article>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 bg-[#24452A] p-8 text-white">
        <div>
          <h3 className="font-display text-2xl font-bold">Have an idea or need a digital solution?</h3>
          <p className="mt-2 text-sm text-white/75">Let's turn your vision into something meaningful.</p>
        </div>
        <a href={`mailto:${CONFIG.email}`}
          className="bg-white px-6 py-3 font-bold text-[#355E3B] transition hover:bg-[#EAF2E8]">
          Contact Us
        </a>
      </div>
    </section>
  );
}

/* ================= COURSES ================= */

function Courses() {
  const courses = [
    { name: 'Artificial Intelligence & Generative AI', duration: '6 Weeks', level: 'Beginner', prerequisite: 'Basic computer knowledge', image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85' },
    { name: 'Full Stack Web Development', duration: '8 Weeks', level: 'Beginner to Intermediate', prerequisite: 'Basic HTML knowledge', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85' },
    { name: 'Python Programming & Automation', duration: '6 Weeks', level: 'Beginner', prerequisite: 'No prior experience required', image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=85' },
    { name: 'UI/UX Design & Prototyping', duration: '5 Weeks', level: 'Beginner', prerequisite: 'Basic computer knowledge', image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=900&q=85' },
    { name: 'Cloud Computing & DevOps', duration: '8 Weeks', level: 'Intermediate', prerequisite: 'Basic networking knowledge', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=85' }
  ];

  return (
    <section id="courses" className="mx-auto max-w-7xl px-5 py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-white/75">Learn New Skills</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold text-white md:text-5xl">Professional Courses</h2>
        <p className="mt-3 text-sm leading-7 text-white/90 md:text-base">
          Explore technology-focused learning paths designed to strengthen your knowledge, develop practical skills and prepare you for opportunities in the digital industry.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course, index) => (
          <motion.article key={course.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="group overflow-hidden bg-white shadow-xl transition hover:-translate-y-2">
            <div className="relative h-48 overflow-hidden">
              <img src={course.image} alt={course.name} loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute left-4 top-4 bg-white px-3 py-1 text-xs font-bold text-[#355E3B]">Verified Course</span>
            </div>
            <div className="p-6">
              <h3 className="min-h-14 font-display text-lg font-extrabold text-[#24452A]">{course.name}</h3>
              <div className="mt-4 space-y-3 border-t border-[#E5EDE5] pt-4 text-sm text-slate-600">
                <p className="flex justify-between gap-3"><strong className="text-[#355E3B]">Duration</strong>{course.duration}</p>
                <p className="flex justify-between gap-3"><strong className="text-[#355E3B]">Level</strong>{course.level}</p>
                <p><strong className="text-[#355E3B]">Prerequisites:</strong><br />{course.prerequisite}</p>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

/* ================= HOW IT WORKS ================= */

function How() {
  const journey = [
    ['Apply for Internship', 'Complete the online application with your personal and educational details.'],
    ['Application Review', 'Our team reviews applications and evaluates candidate information.'],
    ['Internship Selection', 'Selected candidates receive program details and onboarding instructions.'],
    ['Practical Tasks & Learning', 'Work on guided assignments, develop technical skills and complete practical projects.'],
    ['Internship Fee', 'After successfully completing the internship, clear the applicable fee to proceed with certification.'],
    ['Completion & Recognition', 'Receive eligible internship completion certification and recognition after fulfilling program requirements.']
  ];

  return (
    <section id="how" className="bg-transparent px-5 py-24">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-white/75">Your Learning Journey</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold text-white md:text-5xl">How Your Internship Works</h2>
        <p className="mt-3 text-white/85">Your journey from application to achievement.</p>

        <ol className="relative mt-12 space-y-6 border-l-2 border-white/40 pl-8">
          {journey.map(([title, description], index) => (
            <motion.li key={title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="relative border border-white/50 bg-white p-6 shadow-lg transition hover:-translate-y-1">
              <span className="absolute -left-[3.15rem] top-6 grid h-9 w-9 place-items-center bg-[#24452A] font-display text-sm font-bold text-white ring-4 ring-white/30">
                {index + 1}
              </span>
              <h3 className="font-display text-lg font-extrabold text-[#24452A]">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
/* ================= FOUNDER ================= */


function Founder() {
  return (
    <section id="founder"
      className="mx-auto grid max-w-5xl items-center gap-8 px-5 py-16 md:grid-cols-[0.85fr_1.15fr]">
      <div className="mx-auto aspect-[4/4.5] w-full max-w-[340px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#BDD2BE] to-[#527653] p-1 shadow-xl shadow-black/15">
        <img
          src="/founder.webp"
          alt="Arslan Fayyaz, Managing Director of ARSFAMTECH"
          className="h-full w-full rounded-[calc(1rem-2px)] object-cover object-center"
          loading="lazy"
        />
      </div>

      <div className="text-white">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">
          Leadership
        </p>

        <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
          Driving Leadership &amp; Innovation
        </h2>

        <p className="mt-3 text-2xl font-bold">Arslan Fayyaz</p>

        <p className="text-sm font-medium text-[#DCE9DC]">
          Managing Director, ARSFAMTECH
        </p>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
          Arslan Fayyaz leads the day-to-day operations and strategic direction
          of ARSFAMTECH. He oversees team management, coordinates internship
          programs, supervises digital initiatives, and works to strengthen
          the company's services and overall growth. With a focus on innovation,
          professional development, and organizational excellence, he helps
          drive ARSFAMTECH's mission forward.
        </p>

        <a
          href="https://www.linkedin.com/in/arslan-fayyaz-3a4781214/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Arslan Fayyaz's LinkedIn profile"
          className="mt-5 inline-flex items-center gap-3 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-left font-semibold text-white shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/20"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-[#0A66C2]">
            <Linkedin size={23} strokeWidth={2.4} />
          </span>

          <span className="min-w-0">
            <span className="block text-sm font-bold">
              View LinkedIn Profile
            </span>
            <span className="block text-xs text-white/75">
              Connect with Arslan on LinkedIn
            </span>
          </span>

          <span className="ml-2 text-lg leading-none text-white/80" aria-hidden="true">
            ↗
          </span>
        </a>
      </div>
    </section>
  );
}

/* ================= PROJECTS ================= */

function Projects() {
  const categories = ['All', ...Array.from(new Set(projects.map(p => p[1])))];
  const [filter, setFilter] = useState('All');

  const projectImages = [
    'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=85'
  ];

  return (
    <section id="projects" className="bg-transparent px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-white/75">Innovation in Action</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold text-white md:text-5xl">Our Project Portfolio</h2>
        <p className="mt-3 text-xl font-bold text-white">{CONFIG.projectsCount} Projects & Digital Experiences</p>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-white/85">
          Discover technology projects, creative solutions and practical implementations that demonstrate ideas transformed into digital experiences.
        </p>

        <div className="mt-7 flex flex-wrap gap-2">
          {categories.map(category => (
            <button key={category} aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={`border border-white/30 px-4 py-2 text-sm font-bold transition ${
                filter === category ? 'bg-white text-[#355E3B]' : 'bg-white/10 text-white hover:bg-white/20'
              }`}>
              {category}
            </button>
          ))}
        </div>

        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.filter(p => filter === 'All' || p[1] === filter).map(([name, category, description, tech], index) => (
            <motion.article key={name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group overflow-hidden border border-white/20 bg-white shadow-xl transition hover:-translate-y-2">
              <div className="h-52 overflow-hidden">
                <img src={projectImages[index % projectImages.length]} alt={name} loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              </div>
              <div className="p-6">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#527653]">{category}</p>
                <h3 className="mt-2 font-display text-xl font-extrabold text-[#24452A]">{name}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {tech.map(item => (
                    <span key={item} className="bg-[#EAF2E8] px-3 py-1 text-xs font-semibold text-[#355E3B]">{item}</span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= PARTNERS ================= */

function Partners() {
  const categories = ['All Partners', 'Technology', 'Learning', 'Campus Network'];
  const [filter, setFilter] = useState(categories[0]);
  const filtered = partners.filter(p => filter === categories[0] || p[1] === filter);
  const row = [...filtered, ...filtered, ...filtered, ...filtered];

  return (
    <section className="overflow-hidden px-5 py-24 text-white">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="font-display text-4xl font-extrabold">The Platform Behind Every Internship</h2>
        <p className="mt-2 font-bold text-[#DCE9DC]">Tools, Partners &amp; Campus Network</p>
        <p className="mt-2 text-white/85">Industry platforms and learning resources connected in one practical talent ecosystem.</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map(category => (
            <button key={category} aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={`border border-white/30 px-4 py-1.5 text-sm ${
                filter === category ? 'bg-white text-[#355E3B]' : 'bg-white/10 text-white'
              }`}>
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 overflow-hidden">
        <div className="marquee flex w-max gap-4" key={filter}>
          {row.map(([name], i) => (
            <span key={i} className="whitespace-nowrap border border-white/20 bg-white px-6 py-4 font-display font-bold text-[#355E3B]">
              {name}
            </span>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-6 max-w-xl text-center text-xs text-white/65">
        Names shown are tools and learning platforms used in the ecosystem, not official partnerships or endorsements.
      </p>
      <p className="mt-6 text-center font-display text-xl font-bold">One Network. Real Tools. Career-Ready Outcomes.</p>
    </section>
  );
}

/* ================= CONTACT ================= */

function Contact() {
  const [message, setMessage] = useState('');

  // Correct mapping: LinkedIn is the social key, Linkedin is the Lucide icon.
 const icons: Record<string, React.ElementType> = {
  LinkedIn: Linkedin,
  Instagram: Instagram,
  Facebook: Facebook,
  WhatsApp: MessageCircle
};

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('No form backend is connected yet. Email us directly: ' + CONFIG.email);
  };

  return (
    <section id="contact"
      className="mx-auto grid max-w-6xl gap-10 px-5 py-24 text-white md:grid-cols-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-white/70">Get In Touch</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold">Let's Build Something Amazing</h2>
        <p className="mt-3 text-white/85">
          Have a project, business idea, or collaboration opportunity? Let's connect.
        </p>

        <a href={`mailto:${CONFIG.email}`} className="mt-4 flex items-center gap-2 font-bold">
          <Mail size={18} /> {CONFIG.email}
        </a>

        <div className="mt-4 flex gap-3">
          {Object.entries(CONFIG.social).map(([name, url]) => {
            const Icon = icons[name] || MessageCircle;
            return (
              <a key={name}
                href={url && url !== '#' ? url : undefined}
                target={url && url !== '#' ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label={name}
                className="bg-white p-3 text-[#355E3B] ring-1 ring-white/30 transition hover:bg-[#DCE9DC]">
                <Icon size={18} />
              </a>
            );
          })}
        </div>
      </div>

      <form onSubmit={send} className="grid gap-3">
        {['Name', 'Email', 'Subject'].map(label => (
          <label key={label} className="text-sm font-medium">
            {label}
            <input required className={field} type={label === 'Email' ? 'email' : 'text'} />
          </label>
        ))}
        <label className="text-sm font-medium">Message
          <textarea required rows={4} className={field} />
        </label>
        <button type="submit"
          className="bg-white px-5 py-3 font-bold text-[#355E3B] transition hover:bg-[#DCE9DC]">
          Send Message
        </button>
        {message && <p role="status" className="text-sm text-white">{message}</p>}
      </form>
    </section>
  );
}

/* ================= FOOTER ================= */

function Footer() {
  const column = (title: string, links: [string, string][]) => (
    <div>
      <h4 className="font-display font-bold text-[#24452A]">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="text-[#24452A]/75 transition hover:text-[#183820] hover:underline">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer id="portal" className="bg-[#F1F6F0] px-5 pb-8 pt-16 text-[#24452A]">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-5">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-3 text-sm text-[#24452A]/75">
            Empowering learners, building digital solutions, and creating opportunities through technology and innovation.
          </p>
        </div>

        {column('Company', [
          ['Home', '#home'], ['About Us', '#founder'],
          ['Founder', '#founder'], ['Contact', '#contact']
        ])}

        {column('Explore', [
          ['Internships', '#internships'], ['Courses', '#courses'],
          ['Services', '#services'], ['Projects', '#projects']
        ])}

        {column('Resources', [
          ['Internship Portal', '#portal'], ['Verify Documents', '/verify-documents'],
          ['FAQs', '#how'], ['Privacy Policy', '#portal'],
          ['Terms & Conditions', '#portal']
        ])}

        {column('Connect', [
          ...Object.entries(CONFIG.social),
          ['Email', 'mailto:' + CONFIG.email]
        ] as [string, string][])}
      </div>

      {CONFIG.mapEmbedUrl && (
        <iframe title="Location" loading="lazy" src={CONFIG.mapEmbedUrl}
          className="mx-auto mt-10 h-56 w-full max-w-7xl" />
      )}

      <div className="mx-auto mt-10 flex max-w-7xl items-center justify-between border-t border-[#355E3B]/20 pt-6 text-sm">
        <p className="text-[#24452A]/75">© 2026 ARSFAMTECH</p>
        <a href="#home"
          className="inline-flex items-center gap-2 border border-[#355E3B] px-4 py-2 font-bold text-[#24452A] transition hover:bg-[#355E3B] hover:text-white">
          <ArrowUp size={16} /> Back to Top
        </a>
      </div>
    </footer>
  );
}


type InternInfo = {
  application_id: string;
  full_name: string;
  email: string;
  intern_id: string;
};

export default function App() {
  const [portalView, setPortalView] = useState<
    'website' | 'login' | 'admin' | 'intern'
  >(() => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/admin') return 'admin';
    if (path === '/intern-portal') return 'login';
    return 'website';
  });

  const [internInfo, setInternInfo] = useState<InternInfo | null>(null);
  const [restoringInternSession, setRestoringInternSession] = useState(() =>
    (window.location.pathname.replace(/\/+$/, '') || '/') === '/intern-portal'
  );

  // Keep portal navigation in sync with the browser URL and back/forward buttons.
  useEffect(() => {
    const syncPortalRoute = () => {
      const path = window.location.pathname.replace(/\/+$/, '');
      if (path === '/admin') {
        setPortalView('admin');
      } else if (path === '/intern-portal') {
        setPortalView(current => current === 'intern' ? current : 'login');
      } else if (path !== '/verify-documents' && path !== '/verify' && path !== '/docverify') {
        setPortalView('website');
      }
    };
    window.addEventListener('popstate', syncPortalRoute);
    return () => window.removeEventListener('popstate', syncPortalRoute);
  }, []);

  // Restore an intern session only inside /intern-portal.
  // Public pages and the admin route must never be converted into the intern dashboard.
  useEffect(() => {
    let cancelled = false;
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';

    if (currentPath !== '/intern-portal' || portalView !== 'login') {
      setRestoringInternSession(false);
      return () => { cancelled = true; };
    }

    const restoreSession = async () => {
      setRestoringInternSession(true);

      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const session = sessionData.session;

        if (session?.user?.id) {
          const { data: application, error: applicationError } = await supabase
            .from('applications')
            .select('id,full_name,email,intern_id')
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (applicationError) throw applicationError;
          if (application && !cancelled) {
            setInternInfo({
              application_id: application.id,
              full_name: application.full_name || '',
              email: application.email || session.user.email || '',
              intern_id: application.intern_id || '',
            });
            setPortalView('intern');
          }
        }
      } catch (error) {
        console.error('Could not restore intern session:', error);
        // Keep the saved auth session; do not sign the intern out automatically.
      } finally {
        if (!cancelled) setRestoringInternSession(false);
      }
    };

    restoreSession();
    return () => { cancelled = true; };
  }, [portalView]);

// PUBLIC DOCUMENT VERIFICATION PAGE
const currentPath = window.location.pathname.replace(/\/+$/, '');

if (
  currentPath === '/verify-documents' ||
  currentPath === '/verify' ||
  currentPath === '/docverify'
) {
  return <VerifyPage />;
}
  // INTERN / ADMIN LOGIN SCREEN
  if (portalView === 'login') {
    return (
      <PortalLogin
        onBack={() => {
          window.history.pushState({}, '', '/');
          setPortalView('website');
        }}
        onAdminLogin={() => {
          window.history.pushState({}, '', '/admin');
          setPortalView('admin');
        }}
        onInternLogin={async (email, internId) => {

          const { data, error } = await supabase.functions.invoke(
            'intern-login',
            {
              body: {
                email: email.trim().toLowerCase(),
                internId: internId.trim().toUpperCase()
              }
            }
          );

          if (error) {
            console.error('Intern login error:', error);
            throw new Error(
              'Login could not be completed. Please check your details and try again.'
            );
          }

          if (!data?.success || !data?.session || !data?.intern) {
            throw new Error(
              data?.error || 'Invalid email or Intern ID.'
            );
          }

          const { error: sessionError } = await supabase.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token
          });

          if (sessionError) {
            console.error('Session error:', sessionError);
            throw new Error('Unable to establish your login session.');
          }

          setInternInfo(data.intern);
          setPortalView('intern');
        }}
      />
    );
  }

 
  // ADMIN DASHBOARD
  if (portalView === 'admin') {
    return (
      <AdminDashboard
        onBack={() => {
          window.history.pushState({}, '', '/intern-portal');
          setPortalView('login');
        }}
      />
    );
  }

  // INTERN DASHBOARD
  if (portalView === 'intern' && internInfo) {
    const handleInternLogout = async () => {
      const { error } = await supabase.auth.signOut({ scope: 'local' });

      if (error) {
        console.error('Logout error:', error);
        return;
      }

      setInternInfo(null);
      setPortalView('login');
    };

    return (
      <InternDashboard
        intern={internInfo}
        onLogout={handleInternLogout}
      />
    );
  }

  if (restoringInternSession && currentPath === '/intern-portal') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7F4]">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-[#DCE8DC] border-t-[#355E3B]" />
          <p className="mt-4 text-sm font-medium text-slate-600">Restoring your secure portal session...</p>
        </div>
      </div>
    );
  }

  // PUBLIC WEBSITE
  return (
    <>
      <style>{`
        html { scroll-behavior: smooth; }
        body { margin: 0; }

        #root :where(button, a, input, select, textarea, article, [class*="rounded-"]) {
          border-radius: 0 !important;
        }

        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }
      `}</style>

      <Header
        onPortalClick={() => {
          if (window.location.pathname.replace(/\/+$/, '') !== '/intern-portal') {
            window.history.pushState({}, '', '/intern-portal');
          }
          setPortalView('login');
        }}
      />

      <main
        className="min-h-screen"
        style={{
          background: 'linear-gradient(180deg, #355E3B 0%, #3D6542 14%, #496F4E 29%, #5D805F 45%, #789879 61%, #91AC92 76%, #AFC6AF 89%, #C8DCC8 100%)'
        }}
      >
        <Hero />
        <HorizontalAlert />
        <Internships />
        <Apply />
        <ApprovedInternExperiences />
        <Services />
        <Courses />
        <How />
        <Founder />
        <Projects />
        <Partners />
        <Contact />
      </main>

      <Footer />
    </>
  );
}

    

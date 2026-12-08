import { useEffect, useRef, useState, FormEvent } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  Menu, X, ArrowUp, ChevronLeft, ChevronRight,
  BadgeCheck, Clock, Award, Mail, Linkedin,
  Instagram, Facebook, MessageCircle, Sparkles
} from 'lucide-react';
import { CONFIG } from './config';
import { tracks, trackFilters, services, steps, projects, partners } from './data';

const nav = [
  ['Home', 'home'],
  ['Internships', 'internships'],
  ['Services', 'services'],
  ['Courses', 'courses'],
  ['Projects', 'projects'],
  ['About Us', 'founder']
];

const scene = (h: number) => ({
  background: `radial-gradient(circle at 30% 20%,hsl(${h} 70% 85%),transparent 60%),linear-gradient(135deg,hsl(${h} 60% 92%),hsl(${h} 55% 72%))`
});

/* ================= LOGO ================= */

const Logo = () => (
  <a href="#home" className="flex items-center gap-2">
    <span
      role="img"
      aria-label="ARSFAMTECH logo"
      className="h-9 w-9 shrink-0 bg-[#355E3B]"
      style={{
        WebkitMaskImage: "url('/logo-symbol.png')",
        maskImage: "url('/logo-symbol.png')",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain"
      }}
    />
    <span className="font-display text-xl font-extrabold tracking-tight text-[#355E3B]">
      ARSFAMTECH
    </span>
  </a>
);

/* ================= HEADER ================= */

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      }),
      { rootMargin: '-40% 0px -50% 0px' }
    );

    nav.forEach(([, id]) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#355E3B]/10 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className={`relative px-3 py-2 text-sm font-semibold transition ${
                active === id ? 'text-[#355E3B]' : 'text-slate-600 hover:text-[#355E3B]'
              }`}
            >
              {label}
              {active === id && (
                <motion.span
                  layoutId="ind"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-[#355E3B]"
                />
              )}
            </a>
          ))}

          <a href="#portal" className="ml-3 rounded-lg bg-[#355E3B] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#24452A]">
            Internship Portal
          </a>
        </nav>

        <button
          className="text-[#355E3B] lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#355E3B]/10 bg-white px-5 pb-4 lg:hidden"
          >
            {[...nav, ['Internship Portal', 'portal']].map(([label, id]) => (
              <a
                key={id}
                onClick={() => setOpen(false)}
                href={`#${id}`}
                className="block rounded-lg px-3 py-3 font-semibold text-[#355E3B] transition hover:bg-[#F1F6F0]"
              >
                {label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ================= ANIMATED STATISTICS ================= */

function StatCard({
  value,
  label,
  index,
  color
}: {
  value: number;
  label: string;
  index: number;
  color: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const duration = 1900;
    const start = performance.now();
    let frame = 0;
    const update = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [visible, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.16, duration: 0.65 }}
      className="border-b border-white/20 pb-5 last:border-b-0 last:pb-0"
    >
      <p
        className="font-display text-5xl font-black leading-none tracking-tight drop-shadow-sm sm:text-6xl md:text-6xl xl:text-7xl"
        style={{ color }}
      >
        {count.toLocaleString('en-US')}<span className="ml-0.5">+</span>
      </p>
      <p className="mt-2 text-xs font-bold uppercase tracking-[0.17em] text-white/85 md:text-sm">
        {label}
      </p>
    </motion.div>
  );
}

/* ================= HOME / HERO ================= */

function Hero() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-transparent px-5 pb-8 pt-24 text-white sm:pt-28 md:pt-28 md:pb-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at 15% 20%, rgba(220,233,220,0.16), transparent 45%), radial-gradient(ellipse at 85% 75%, rgba(36,69,42,0.12), transparent 50%)'
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#9DBA9E]/15 blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-96 w-96 rounded-full bg-[#789879]/20 blur-[100px]" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 md:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] md:gap-14">
        <div className="max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold tracking-[0.15em] text-[#DCE9DC] backdrop-blur"
          >
            <Sparkles size={15} />
            GLOBAL INTERNSHIP & TECHNOLOGY PLATFORM
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-2 font-display text-xs font-extrabold uppercase tracking-[0.25em] text-[#BDD2BE] md:text-base"
          >
            LEARN · BUILD · GROW
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl"
          >
            Build Skills.
            <br />
            <span className="text-[#DCE9DC]">Gain Experience.</span>
            <br />
            Shape Your Future.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-4 max-w-xl text-sm leading-6 text-white/75 md:mt-5 md:text-base md:leading-7"
          >
            ARSFAMTECH is a global internship and technology learning
            platform designed to help students and aspiring professionals
            gain practical experience. Explore remote internship programs,
            work on real-world projects, strengthen in-demand technical
            skills, learn through guided tasks, and build a portfolio that
            supports your career journey. We also bring digital services,
            software solutions and emerging technologies together in one
            growing ecosystem.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-5 flex flex-wrap gap-3 md:mt-6"
          >
            <a
              href="#internships"
              className="inline-flex items-center gap-3 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white/20"
            >
              Explore Internships
              <ChevronRight size={17} />
            </a>
          </motion.div>
        </div>

        <motion.aside
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35, duration: 0.75 }}
          className="w-full max-w-sm justify-self-start md:justify-self-end"
          aria-label="ARSFAMTECH highlights"
        >
          <p className="mb-5 text-xs font-extrabold tracking-[0.22em] text-[#BDD2BE]">
            OUR IMPACT
          </p>
          <div className="space-y-5">
            <StatCard value={300} label="Interns Mentored" index={0} color="#FDE68A" />
            <StatCard value={tracks.length} label="Internship Tracks" index={1} color="#93C5FD" />
            <StatCard value={services.length} label="Digital Services" index={2} color="#F9A8D4" />
          </div>
        </motion.aside>

        <div className="col-span-full mt-0 flex items-center gap-3 text-[10px] font-semibold tracking-wide text-white/50 md:text-xs">
          <span className="h-px w-10 bg-white/40" />
          PRACTICAL LEARNING · REAL PROJECTS · CAREER GROWTH
        </div>
      </div>
    </section>
  );
}

/* ================= INTERNSHIP SECTION ================= */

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
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1535378620166-273708d44e4c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=900&q=85'
  ];

  return (
    <section id="internships" className="mx-auto max-w-7xl px-5 py-16 md:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-white/75">Find Your Direction · Build Your Future</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white md:text-5xl">Explore Our Internship Programs</h2>
        <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-white md:text-2xl">Choose Your Learning Path</h3>
        <p className="mt-2 text-sm leading-7 text-white/85 md:text-base md:leading-8">
          Choose a program that matches your ambition. Develop in-demand skills,
          gain hands-on experience through practical projects, and create work you can
          confidently showcase in your professional portfolio.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter tracks">
        {trackFilters.map(item => (
          <button
            key={item}
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`rounded-lg px-4 py-2 text-xs font-bold ring-1 ring-leaf-200 transition ${
              filter === item ? 'bg-leaf-900 text-white' : 'bg-white text-leaf-900 hover:bg-leaf-100'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(track => {
          const originalIndex = tracks.findIndex(item => item.n === track.n);
          return (
            <motion.article
              layout
              key={track.n}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-leaf-200 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-44 overflow-hidden bg-leaf-100">
                <img
                  src={photos[originalIndex % photos.length]}
                  alt={`${track.n} internship`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-leaf-900">
                  <BadgeCheck size={13} className="text-leaf-600" />
                  Verified Internship
                </span>
              </div>

              <div className="p-5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-leaf-700">{track.c}</p>
                <h3 className="mt-1 min-h-12 font-display text-lg font-bold leading-snug">{track.n}</h3>
                <p className="mt-2 min-h-12 text-sm leading-5 text-leaf-900/70">{track.d}</p>

                <div className="mt-4 space-y-2 border-t border-leaf-100 pt-3 text-xs text-leaf-900/75">
                  <p className="flex items-center gap-2"><Clock size={14} />Practical project-based learning</p>
                  <p className="flex items-center gap-2"><Award size={14} />Certificate + Letter of Recommendation*</p>
                </div>

                <a href="#apply" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-leaf-800 px-4 py-2.5 text-sm font-bold text-leaf-900 transition hover:bg-leaf-900 hover:text-white">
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

const field = 'mt-2 w-full rounded-xl border border-[#D7E3D8] bg-white px-4 py-3 text-sm text-[#183B22] outline-none transition placeholder:text-slate-400 focus:border-[#355E3B] focus:ring-4 focus:ring-[#355E3B]/10';
const labelClass = 'block text-sm font-semibold text-[#24452A]';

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
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ApplicationData>(initialApplication);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key: keyof ApplicationData, value: string | boolean) => {
    setData(current => ({ ...current, [key]: value }));
    setMessage('');
  };

  const stepValid = () => {
    if (step === 0) {
      return data.fullName.trim() && data.email.trim() && data.whatsapp.trim() &&
        data.city.trim() && data.gender;
    }
    if (step === 1) {
      return data.qualification && data.institute.trim() && data.status;
    }
    if (step === 2) return data.program && data.duration === '2 weeks';
    if (step === 3) return data.feeAgreement;
    if (step === 4) return data.laptop && data.source;
    return true;
  };

  const next = () => {
    if (!stepValid()) {
      setMessage('Please complete all required fields in this section before continuing.');
      return;
    }
    setMessage('');
    setStep(current => Math.min(4, current + 1));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!stepValid()) {
      setMessage('Please complete all required fields before submitting your application.');
      return;
    }
    if (!CONFIG.applyEndpoint) {
      setMessage('The application form is ready, but submissions are not connected yet. Please connect the form endpoint in config.ts before publishing.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(CONFIG.applyEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          formName: 'Internlytic Technologies Internship Program 2026',
          internshipDuration: '2 weeks'
        })
      });
      if (!response.ok) throw new Error('Submission failed');
      setMessage('Your application has been submitted successfully. Thank you for applying!');
      setData(initialApplication);
      setStep(0);
    } catch {
      setMessage('We could not submit your application right now. Please try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const steps = ['Personal Details', 'Education Details', 'Internship Selection', 'Fee & Payment Policy', 'Additional Information'];

  return (
    <section id="apply" className="bg-transparent px-5 py-20 md:py-24">
      <div className="mx-auto max-w-4xl">
        <div className="mx-auto mb-9 max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#355E3B]/15 bg-white/65 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[.18em] text-[#355E3B] shadow-sm">
            Your next step starts here
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm md:text-5xl">
            Apply for an Internship
          </h2>
          <p className="mt-4 text-sm leading-7 text-white/85 md:text-base">
            Take the first step towards practical experience. Complete the application
            below with accurate information. Our team will review your details and
            contact shortlisted applicants.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-[0_24px_80px_rgba(24,59,34,0.14)]">
          <div className="bg-gradient-to-r from-[#24452A] via-[#355E3B] to-[#527653] px-6 py-7 text-white md:px-9">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-white/70">Internlytic Technologies</p>
            <h3 className="mt-2 font-display text-xl font-extrabold md:text-2xl">Internship Program 2026</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
              2-week · 100% remote · Unpaid internship · 15 technical domains
            </p>
            <div className="mt-6 flex items-center gap-2" aria-label={`Section ${step + 1} of 5`}>
              {steps.map((item, index) => (
                <div key={item} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-white' : 'bg-white/25'}`} />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-xs font-semibold text-white/80">
              <span>Section {step + 1} of 5 · {steps[step]}</span>
              <span>{Math.round(((step + 1) / 5) * 100)}% complete</span>
            </div>
          </div>

          <form onSubmit={onSubmit} className="p-6 md:p-9">
            {step === 0 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">Welcome to Internlytic Technologies!</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Thank you for your interest in joining our internship program. We help students and aspiring professionals build practical skills through hands-on learning, real-world projects, and collaborative experiences.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#F4F8F4] p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#355E3B]">Internship Details</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">Duration: <strong>2 Weeks</strong><br />Mode: <strong>100% Remote</strong><br />Type: <strong>Unpaid Internship</strong><br />Available Fields: <strong>15 Technical Domains</strong></p>
                  </div>
                  <div className="rounded-xl bg-[#F4F8F4] p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#355E3B]">What You Will Gain</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">Practical project experience<br />Technical skill development<br />Portfolio, GitHub & LinkedIn exposure<br />Team collaboration experience</p>
                  </div>
                  <div className="rounded-xl bg-[#F4F8F4] p-4 sm:col-span-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#355E3B]">Certification & Top Performer Recognition</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">Eligible interns who successfully complete the program receive an official Internship Completion Certificate and Letter of Recommendation (LOR), subject to program requirements. The Top 1 intern receives a Special Top Performer Certificate, and the Top 5 projects may be featured on our official website with rankings.</p>
                  </div>
                </div>
                <p className="mt-5 text-sm font-semibold text-[#355E3B]">Please provide accurate information. Our team will review applications and contact selected candidates through their provided details.</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>Full Name (As per Certificate) *
                    <input className={field} value={data.fullName} onChange={e => update('fullName', e.target.value)} placeholder="Enter your full name" required />
                  </label>
                  <label className={labelClass}>Email Address *
                    <input className={field} type="email" value={data.email} onChange={e => update('email', e.target.value)} placeholder="you@example.com" required />
                  </label>
                  <label className={labelClass}>WhatsApp Number *
                    <input className={field} type="tel" value={data.whatsapp} onChange={e => update('whatsapp', e.target.value)} placeholder="+92 3XX XXXXXXX" required />
                  </label>
                  <label className={labelClass}>City *
                    <input className={field} value={data.city} onChange={e => update('city', e.target.value)} placeholder="Your city" required />
                  </label>
                  <label className={`${labelClass} sm:col-span-2`}>Gender *
                    <select className={field} value={data.gender} onChange={e => update('gender', e.target.value)} required>
                      <option value="">Select your gender</option>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">Education Details</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">Please provide your educational information, including your qualification, institute, and current status.</p>
                <div className="mt-6 grid gap-5">
                  <label className={labelClass}>Highest Qualification *
                    <select className={field} value={data.qualification} onChange={e => update('qualification', e.target.value)} required>
                      <option value="">Select highest qualification</option>
                      <option>Matric</option><option>Intermediate</option><option>Diploma</option><option>Bachelor's</option><option>M.Phil / PhD</option>
                    </select>
                  </label>
                  <label className={labelClass}>Institute / University Name *
                    <input className={field} value={data.institute} onChange={e => update('institute', e.target.value)} placeholder="Enter institute or university name" required />
                  </label>
                  <label className={labelClass}>Current Status *
                    <select className={field} value={data.status} onChange={e => update('status', e.target.value)} required>
                      <option value="">Select current status</option><option>Student</option><option>Graduate</option><option>Other</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">Internship Selection</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">Choose the program that best matches your interests, skills, and career goals.</p>
                <div className="mt-6 grid gap-5">
                  <label className={labelClass}>Select Your Internship Program *
                    <select className={field} value={data.program} onChange={e => update('program', e.target.value)} required>
                      {tracks.map(track => <option key={track.n} value={track.n}>{track.n}</option>)}
                    </select>
                  </label>
                  <div className="rounded-2xl border border-[#D7E3D8] bg-[#F4F8F4] p-5">
                    <p className="text-sm font-bold text-[#24452A]">Internship Duration *</p>
                    <p className="mt-1 text-sm text-slate-600">All internship programs have a fixed duration of two weeks.</p>
                    <label className="mt-4 flex items-center gap-3 text-sm font-semibold text-[#24452A]">
                      <input type="radio" checked={data.duration === '2 weeks'} onChange={() => update('duration', '2 weeks')} />
                      2 weeks
                    </label>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">Internship Fee & Payment Policy</h4>
                <div className="mt-5 rounded-2xl border border-[#D7E3D8] bg-[#F4F8F4] p-5 text-sm leading-7 text-slate-700">
                  <p>Please note that the internship program at Internlytic Technologies carries an internship fee of <strong className="text-[#24452A]">PKR 500</strong>.</p>
                  <p className="mt-3">Participants are required to pay the internship fee upon completion of their internship and before requesting or receiving their eligible internship completion certificate, Letter of Recommendation (LOR), or other completion documents.</p>
                  <p className="mt-3">Internship certificates and recommendation letters remain subject to successful completion of the program and the company's applicable eligibility criteria.</p>
                </div>
                <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-[#D7E3D8] p-4 text-sm font-semibold leading-6 text-[#24452A]">
                  <input className="mt-1 h-4 w-4 accent-[#355E3B]" type="checkbox" checked={data.feeAgreement} onChange={e => update('feeAgreement', e.target.checked)} />
                  I acknowledge and agree to the PKR 500 internship fee and understand that payment is required before receiving my eligible internship completion documents. *
                </label>
              </div>
            )}

            {step === 4 && (
              <div>
                <h4 className="font-display text-xl font-extrabold text-[#183B22]">Additional Information</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">A few final details will help us understand your resources and how you found our program.</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>GitHub Profile Link (If Available)
                    <input className={field} type="url" value={data.github} onChange={e => update('github', e.target.value)} placeholder="https://github.com/username" />
                  </label>
                  <label className={labelClass}>LinkedIn Profile Link (If Available)
                    <input className={field} type="url" value={data.linkedin} onChange={e => update('linkedin', e.target.value)} placeholder="https://linkedin.com/in/username" />
                  </label>
                  <label className={labelClass}>Do you have access to a laptop or computer? *
                    <select className={field} value={data.laptop} onChange={e => update('laptop', e.target.value)} required>
                      <option value="">Select an option</option><option>Yes</option><option>No</option>
                    </select>
                  </label>
                  <label className={labelClass}>How did you hear about Internlytic Technologies? *
                    <select className={field} value={data.source} onChange={e => update('source', e.target.value)} required>
                      <option value="">Select a source</option><option>Facebook</option><option>Instagram</option><option>LinkedIn</option><option>WhatsApp</option><option>Friend / Referral</option>
                    </select>
                  </label>
                  <label className={`${labelClass} sm:col-span-2`}>Any Questions or Concerns?
                    <textarea className={field} rows={4} value={data.question} onChange={e => update('question', e.target.value)} placeholder="Write your question here (optional)" />
                  </label>
                </div>
              </div>
            )}

            {message && <p role="status" className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">{message}</p>}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" onClick={() => { setMessage(''); setStep(current => Math.max(0, current - 1)); }} disabled={step === 0}
                className="rounded-xl border border-[#D7E3D8] px-6 py-3 text-sm font-bold text-[#355E3B] transition hover:bg-[#F4F8F4] disabled:cursor-not-allowed disabled:opacity-40">
                Back
              </button>
              {step < 4 ? (
                <button type="button" onClick={next} className="rounded-xl bg-[#355E3B] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#355E3B]/20 transition hover:-translate-y-0.5 hover:bg-[#24452A]">
                  Next Section <ChevronRight className="ml-2 inline" size={16} />
                </button>
              ) : (
                <button type="submit" disabled={busy} className="rounded-xl bg-[#355E3B] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#355E3B]/20 transition hover:-translate-y-0.5 hover:bg-[#24452A] disabled:opacity-60">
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
    </section>
  );
}


/* ================= SERVICES ================= */

function Services() {
  const [index, setIndex] = useState(0);
  const total = services.length;
  const visible = total
    ? [0, 1, 2].map(k => services[(index + k) % total]).filter(Boolean)
    : [];

  return (
    <section id="services" className="mx-auto max-w-7xl px-5 py-24">
      <h2 className="font-display text-4xl font-extrabold md:text-5xl">Ideas Into Digital Reality</h2>
      <p className="mt-3 max-w-2xl">
        From software and websites to creative branding and AI-powered
        solutions, we build digital experiences that help businesses grow.
      </p>
      <p className="mt-2 font-bold text-leaf-700">Technology. Creativity. Innovation. Your ideas, our expertise.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {visible.map(([name, description], k) => (
          <motion.div
            key={name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="overflow-hidden rounded-3xl bg-white ring-1 ring-leaf-200"
          >
            <div className="h-36" style={{ ...scene(110 + ((index + k) % Math.max(total, 1)) * 12) }} />
            <div className="p-5">
              <h3 className="font-display font-bold">{name}</h3>
              <p className="mt-1 text-sm">{description}</p>
              <a href="#contact" className="mt-3 inline-block text-sm font-bold text-leaf-700 underline">Learn more</a>
            </div>
          </motion.div>
        ))}
      </div>

      {total > 0 && (
        <div className="mt-6 flex items-center gap-3">
          <button aria-label="Previous services" className="btn btn-s !p-3" onClick={() => setIndex(index === 0 ? total - 1 : index - 1)}>
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Next services" className="btn btn-s !p-3" onClick={() => setIndex((index + 1) % total)}>
            <ChevronRight size={18} />
          </button>
          <span className="text-sm">{index + 1} / {total}</span>
        </div>
      )}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-leaf-900 p-8 text-white">
        <p className="font-display text-2xl font-bold">Have an idea or need a digital solution?</p>
        <a href={`mailto:${CONFIG.email}`} className="btn bg-white text-leaf-900">Contact Us</a>
      </div>
    </section>
  );
}

/* ================= COURSES ================= */

function Courses() {
  return (
    <section id="courses" className="mx-auto max-w-7xl bg-transparent px-5 py-16">
      <h2 className="font-display text-3xl font-extrabold">Courses</h2>
      <p className="mt-2 text-leaf-900/80">Professional courses are coming soon. Add your course catalogue here.</p>
    </section>
  );
}

/* ================= HOW IT WORKS ================= */

function How() {
  return (
    <section id="how" className="bg-transparent px-5 py-24">
      <div className="mx-auto max-w-4xl">
        <h2 className="font-display text-4xl font-extrabold">How Your Internship Works</h2>
        <p className="mt-2">Your journey from application to achievement.</p>

        <ol className="relative mt-12 space-y-8 border-l-2 border-leaf-400 pl-8">
          {steps.map(([title, description], i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-2xl bg-white p-5 ring-1 ring-leaf-200 transition hover:-translate-y-1"
              style={{ marginLeft: i % 2 * 32 }}
            >
              <span className="absolute -left-[3.15rem] top-5 grid h-9 w-9 place-items-center rounded-full bg-leaf-900 font-display text-sm text-white">{i + 1}</span>
              <h3 className="font-display font-bold">{title}</h3>
              <p className="text-sm">{description}</p>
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
    <section id="founder" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-[1fr_1.2fr]">
      <div className="aspect-[4/5] rounded-[2rem] bg-gradient-to-br from-leaf-200 to-leaf-400 p-1">
        <div className="grid h-full place-items-center rounded-[1.9rem] bg-white/60 text-center text-sm">
          Founder photo<br />(add /public/founder.jpg)
        </div>
      </div>

      <div>
        <h2 className="font-display text-4xl font-extrabold">Meet the Founder</h2>
        <p className="mt-4 text-2xl font-bold">Arslan Fayyaz</p>
        <p className="text-leaf-700">Founder &amp; CEO, ARSFAMTECH · Founded 2026</p>
        <p className="mt-4">
          ARSFAMTECH was founded by Arslan Fayyaz with a vision to make
          technology, practical learning, and digital opportunities more
          accessible. The platform brings together internships,
          professional learning, software development, creative services,
          and AI-powered innovation under one ecosystem.
        </p>
        <a href={CONFIG.founderLinkedIn} className="btn btn-p mt-6">
          <Linkedin size={18} /> LinkedIn
        </a>
      </div>
    </section>
  );
}

/* ================= PROJECTS ================= */

function Projects() {
  const categories = ['All', ...Array.from(new Set(projects.map(p => p[1])))];
  const [filter, setFilter] = useState('All');

  return (
    <section id="projects" className="bg-transparent px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-extrabold">Our Project Portfolio</h2>
        <p className="mt-2 text-xl font-bold text-leaf-700">{CONFIG.projectsCount} Real Projects, Built and Shipped</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={`rounded-full px-4 py-1.5 text-sm ring-1 ring-leaf-200 ${
                filter === category ? 'bg-leaf-900 text-white' : 'bg-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {projects
            .filter(p => filter === 'All' || p[1] === filter)
            .map(([name, category, description, tech], k) => (
              <article key={name} className="overflow-hidden rounded-3xl ring-1 ring-leaf-200">
                <div className="h-36" style={scene(100 + k * 20)} />
                <div className="p-5">
                  <p className="text-xs font-bold text-leaf-700">{category}</p>
                  <h3 className="font-display font-bold">{name}</h3>
                  <p className="text-sm">{description}</p>
                  <p className="mt-2 text-xs">{tech.join(', ')}</p>
                  <a href="#contact" className="mt-3 inline-block text-sm font-bold underline">View project</a>
                </div>
              </article>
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
    <section className="overflow-hidden px-5 py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="font-display text-4xl font-extrabold">The Platform Behind Every Internship</h2>
        <p className="mt-1 font-bold text-leaf-700">Tools, Partners &amp; Campus Network</p>
        <p className="mt-2">Industry platforms and learning resources connected in one practical talent ecosystem.</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map(category => (
            <button
              key={category}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={`rounded-full px-4 py-1.5 text-sm ring-1 ring-leaf-200 ${
                filter === category ? 'bg-leaf-900 text-white' : 'bg-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <div className="marquee flex w-max gap-4" key={filter}>
          {row.map(([name], i) => (
            <span key={i} className="whitespace-nowrap rounded-2xl bg-white px-6 py-4 font-display font-bold ring-1 ring-leaf-200">
              {name}
            </span>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-6 max-w-xl text-center text-xs text-leaf-900/60">
        Names shown are tools and learning platforms used in the ecosystem,
        not official partnerships or endorsements.
      </p>
      <p className="mt-6 text-center font-display text-xl font-bold">One Network. Real Tools. Career-Ready Outcomes.</p>
    </section>
  );
}

/* ================= CONTACT ================= */

function Contact() {
  const [message, setMessage] = useState('');

  const icons: Record<string, any> = {
    LinkedIn: Linkedin,
    Instagram,
    Facebook,
    WhatsApp: MessageCircle
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    setMessage('No form backend is connected yet. Email us directly: ' + CONFIG.email);
  };

  return (
    <section id="contact" className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-2">
      <div>
        <h2 className="font-display text-4xl font-extrabold">Let's Build Something Amazing</h2>
        <p className="mt-3">Have a project, business idea, or collaboration opportunity? Let's connect.</p>

        <a href={`mailto:${CONFIG.email}`} className="mt-4 flex items-center gap-2 font-bold">
          <Mail size={18} /> {CONFIG.email}
        </a>

        <div className="mt-4 flex gap-3">
          {Object.entries(CONFIG.social).map(([name, url]) => {
            const Icon = icons[name] || MessageCircle;
            return (
              <a
                key={name}
                href={url && url !== '#' ? url : undefined}
                target={url && url !== '#' ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label={name}
                className="rounded-full bg-white p-3 ring-1 ring-leaf-200 transition hover:bg-leaf-100"
              >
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

        <label className="text-sm font-medium">
          Message
          <textarea required rows={4} className={field} />
        </label>

        <button type="submit" className="btn btn-p justify-center">Send message</button>
        {message && <p role="status" className="text-sm">{message}</p>}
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
            <a href={href} className="text-[#24452A]/75 transition hover:text-[#183820] hover:underline">{label}</a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer id="portal" className="bg-transparent px-5 pb-8 pt-16 text-[#24452A]">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-5">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-3 text-sm text-[#24452A]/75">
            Empowering learners, building digital solutions, and creating
            opportunities through technology and innovation.
          </p>
        </div>

        {column('Company', [
          ['Home', '#home'],
          ['About Us', '#founder'],
          ['Founder', '#founder'],
          ['Contact', '#contact']
        ])}

        {column('Explore', [
          ['Internships', '#internships'],
          ['Courses', '#courses'],
          ['Services', '#services'],
          ['Projects', '#projects']
        ])}

        {column('Resources', [
          ['Internship Portal', '#portal'],
          ['FAQs', '#how'],
          ['Privacy Policy', '#portal'],
          ['Terms & Conditions', '#portal']
        ])}

        {column('Connect', [
          ...Object.entries(CONFIG.social),
          ['Email', 'mailto:' + CONFIG.email]
        ] as [string, string][])}
      </div>

      {CONFIG.mapEmbedUrl && (
        <iframe
          title="Location"
          loading="lazy"
          src={CONFIG.mapEmbedUrl}
          className="mx-auto mt-10 h-56 w-full max-w-7xl rounded-2xl"
        />
      )}

      <div className="mx-auto mt-10 flex max-w-7xl items-center justify-between border-t border-[#355E3B]/20 pt-6 text-sm">
        <p className="text-[#24452A]/75">© 2026 ARSFAMTECH</p>
        <a href="#home" className="btn btn-s !border-[#355E3B] !text-[#24452A] !py-2">
          <ArrowUp size={16} /> Back to top
        </a>
      </div>
    </footer>
  );
}

/* ================= MAIN APP ================= */

export default function App() {
  return (
    <>
      <Header />
      <main
        className="min-h-screen"
        style={{
          background:
            'linear-gradient(180deg, #355E3B 0%, #426B47 14%, #527653 29%, #789879 45%, #9DBA9E 61%, #BDD2BE 76%, #DCE9DC 89%, #F1F6F0 100%)'
        }}
      >
        <Hero />
        <Internships />
        <Apply />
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

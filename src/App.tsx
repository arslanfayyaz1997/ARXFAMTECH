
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

const Logo = () => (
  <a href="#home" className="flex items-center gap-2">
    <img src="/logo-symbol.png" alt="ARSFAMTECH" className="h-9 w-auto" />
    <span className="font-display text-xl font-extrabold tracking-tight">
      ARSFAMTECH
    </span>
  </a>
);

/* ================= HEADER ================= */

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll);

    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      }),
      { rootMargin: '-45% 0px -50% 0px' }
    );

    nav.forEach(([, id]) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${
      scrolled || open
        ? 'bg-white/90 shadow-sm backdrop-blur'
        : 'bg-transparent'
    }`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className="relative px-3 py-2 text-sm font-medium"
            >
              {label}
              {active === id && (
                <motion.span
                  layoutId="ind"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-leaf-500"
                />
              )}
            </a>
          ))}

          <a href="#portal" className="btn btn-p ml-3 !py-2 text-sm">
            Internship Portal
          </a>
        </nav>

        <button
          className="lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="grid gap-1 px-5 pb-4 lg:hidden">
          {[...nav, ['Internship Portal', 'portal']].map(([label, id]) => (
            <a
              key={id}
              onClick={() => setOpen(false)}
              href={`#${id}`}
              className="rounded-lg px-3 py-2 hover:bg-leaf-100"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

/* ================= MODERN AI SLIDER ================= */

function Slider({
  items,
  h = 340
}: {
  items: { t: string; sub: string; image: string }[];
  h?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const timer = setInterval(() => {
      setIndex(current => (current + 1) % items.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [paused, items.length]);

  return (
    <div
      className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-leaf-200"
      style={{ height: h }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${items[index].image})`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />

          <div className="absolute inset-x-0 bottom-0 p-7 text-white md:p-9">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles size={14} />
              ARSFAMTECH INNOVATION
            </span>

            <h3 className="font-display text-3xl font-extrabold md:text-4xl">
              {items[index].t}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-white/85 md:text-base">
              {items[index].sub}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute right-4 top-4 flex gap-2">
        <button
          aria-label="Previous slide"
          className="rounded-lg bg-white/90 p-2.5 text-leaf-900 hover:bg-white"
          onClick={() => setIndex((index + items.length - 1) % items.length)}
        >
          <ChevronLeft size={18} />
        </button>

        <button
          aria-label="Next slide"
          className="rounded-lg bg-white/90 p-2.5 text-leaf-900 hover:bg-white"
          onClick={() => setIndex((index + 1) % items.length)}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="absolute bottom-5 right-6 z-10 flex gap-1.5">
        {items.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              index === i ? 'w-7 bg-white' : 'w-2 bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* ================= ANIMATED STATISTICS ================= */

function StatCard({
  value,
  label,
  index
}: {
  value: number;
  label: string;
  index: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const duration = 1500;
    const start = performance.now();
    let frame = 0;

    const update = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCount(Math.round(value * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(update);
      }
    };

    frame = requestAnimationFrame(update);

    return () => cancelAnimationFrame(frame);
  }, [visible, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="rounded-xl border border-leaf-200 bg-white/85 px-3 py-3 shadow-sm backdrop-blur md:px-4"
    >
      <p className="font-display text-xl font-extrabold tabular-nums text-leaf-700 md:text-2xl">
        {count.toLocaleString('en-US')}+
      </p>

      <p className="mt-0.5 text-[11px] font-semibold leading-tight text-leaf-900/75 md:text-xs">
        {label}
      </p>
    </motion.div>
  );
}

/* ================= HERO SECTION ================= */

function Hero() {
  const slides = [
    {
      t: 'Learn. Build. Innovate.',
      sub: 'Turn your knowledge into practical experience through real-world projects.',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=85'
    },
    {
      t: 'The Future Is AI.',
      sub: 'Explore artificial intelligence, automation and next-generation technologies.',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=85'
    },
    {
      t: 'Build Real Software.',
      sub: 'Transform creative ideas into powerful digital products and applications.',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85'
    },
    {
      t: 'Your Journey Starts Here.',
      sub: 'Develop your skills, showcase your projects and move towards your career goals.',
      image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85'
    }
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden px-5 pb-7 pt-24 md:pt-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-leaf-200/60 blur-3xl"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 bottom-0 h-72 w-72 rounded-full bg-leaf-100 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-7 lg:grid-cols-[1.05fr_1fr] lg:gap-10">

          <div>
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-leaf-200 bg-white/75 px-4 py-2 text-[11px] font-bold tracking-wide text-leaf-800"
            >
              <Sparkles size={14} />
              TECHNOLOGY · INNOVATION · OPPORTUNITY
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"
            >
              Where Ideas
              <br />
              Become
              <br />
              <span className="text-leaf-700">Innovation.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="mt-4 max-w-xl text-sm leading-6 text-leaf-900/75 md:mt-5 md:text-base md:leading-7"
            >
              Explore a world of technology, creativity and opportunity.
              Build practical skills, gain hands-on experience and turn
              ambitious ideas into meaningful digital solutions with
              ARSFAMTECH.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-5"
            >
              <a
                href="#internships"
                className="inline-flex items-center justify-center gap-3 rounded-lg bg-leaf-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-leaf-700"
              >
                Explore Internships
                <ChevronRight size={18} />
              </a>
            </motion.div>
          </div>

          <div className="relative">
            <Slider h={330} items={slides} />

            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="absolute -left-2 top-7 flex items-center gap-2 rounded-xl border border-white bg-white/95 px-3 py-2.5 text-xs font-bold shadow-xl md:-left-4"
            >
              <Sparkles size={15} className="text-leaf-600" />
              AI-Powered Innovation
            </motion.div>
          </div>

        </div>

        <div className="mt-6 grid grid-cols-3 gap-2.5 md:mt-7 md:gap-3">
          <StatCard value={147184} label="Learners Reached" index={0} />
          <StatCard value={15} label="Internship Tracks" index={1} />
          <StatCard value={12} label="Digital Services" index={2} />
        </div>
      </div>
    </section>
  );
}

/* ================= INTERNSHIP SECTION ================= */

function Internships() {
  const [filter, setFilter] = useState('All');

  const list = tracks.filter(
    track => filter === 'All' || track.c === filter
  );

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
    'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9?auto=format&fit=crop&w=900&q=80'
  ];

  return (
    <section
      id="internships"
      className="mx-auto max-w-7xl px-5 py-16 md:py-20"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-leaf-700">
          Find your direction
        </p>

        <h2 className="mt-2 font-display text-3xl font-extrabold md:text-5xl">
          Explore Our Internship Programs
        </h2>

        <p className="mt-3 text-sm leading-6 text-leaf-900/75 md:text-base">
          Choose a learning path, strengthen your technical skills and turn
          what you learn into practical project experience.
        </p>
      </div>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter tracks"
      >
        {trackFilters.map(item => (
          <button
            key={item}
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`rounded-lg px-4 py-2 text-xs font-bold ring-1 ring-leaf-200 transition ${
              filter === item
                ? 'bg-leaf-900 text-white'
                : 'bg-white text-leaf-900 hover:bg-leaf-100'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(track => {
          const originalIndex = tracks.findIndex(
            item => item.n === track.n
          );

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
                  src={photos[originalIndex]}
                  alt={`${track.n} internship`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />

                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-leaf-900">
                  <BadgeCheck size={13} className="text-leaf-600" />
                  Internship Track
                </span>
              </div>

              <div className="p-5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-leaf-700">
                  {track.c}
                </p>

                <h3 className="mt-1 min-h-12 font-display text-lg font-bold leading-snug">
                  {track.n}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-5 text-leaf-900/70">
                  {track.d}
                </p>

                <div className="mt-4 space-y-2 border-t border-leaf-100 pt-3 text-xs text-leaf-900/75">
                  <p className="flex items-center gap-2">
                    <Clock size={14} />
                    Practical project-based learning
                  </p>

                  <p className="flex items-center gap-2">
                    <Award size={14} />
                    Certificate + Letter of Recommendation*
                  </p>
                </div>

                <a
                  href="#apply"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-leaf-800 px-4 py-2.5 text-sm font-bold text-leaf-900 transition hover:bg-leaf-900 hover:text-white"
                >
                  Explore Track
                  <ChevronRight size={16} />
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl bg-gradient-to-br from-leaf-900 to-leaf-700 p-7 text-center text-white md:p-10">
        <h3 className="font-display text-2xl font-extrabold md:text-3xl">
          Ready to Start Your Journey?
        </h3>

        <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">
          Choose your preferred track and take the next step towards
          practical experience.
        </p>

        <a
          href="#apply"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-leaf-900 transition hover:-translate-y-1"
        >
          Apply Now
          <ChevronRight size={17} />
        </a>
      </div>

      <p className="mt-3 text-xs text-leaf-900/60">
        *Recognition is subject to successful completion and program requirements.
      </p>
    </section>
  );
}

/* ================= APPLICATION FORM ================= */

const field =
  'mt-1 w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5';

function Apply() {
  const [message, setMessage] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();

    setMessage(
      CONFIG.applyEndpoint
        ? 'Please connect your application endpoint to enable submissions.'
        : 'Applications are not open yet: no form backend is connected.'
    );
  };

  return (
    <section id="apply" className="bg-white px-5 py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-3xl font-extrabold">
          Apply for an internship
        </h2>

        <form
          onSubmit={onSubmit}
          className="mt-6 grid gap-4 sm:grid-cols-2"
        >
          {[
            ['Full name', 'text'],
            ['Email', 'email'],
            ['WhatsApp number', 'tel'],
            ['Country', 'text'],
            ['Education', 'text'],
            ['LinkedIn profile', 'url']
          ].map(([label, type]) => (
            <label key={label} className="text-sm font-medium">
              {label}
              <input
                className={field}
                type={type}
                required={label !== 'LinkedIn profile'}
              />
            </label>
          ))}

          <label className="text-sm font-medium sm:col-span-2">
            Preferred internship track
            <select className={field}>
              {tracks.map(track => (
                <option key={track.n}>{track.n}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium sm:col-span-2">
            Why do you want to join?
            <textarea rows={4} className={field} />
          </label>

          <button className="btn btn-p sm:col-span-2 justify-center">
            Submit application
          </button>

          {message && (
            <p role="status" className="text-sm sm:col-span-2">
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

/* ================= SERVICES ================= */

function Services() {
  const [index, setIndex] = useState(0);
  const visible = [0, 1, 2].map(
    k => services[(index + k) % 12]
  );

  return (
    <section
      id="services"
      className="mx-auto max-w-7xl px-5 py-24"
    >
      <h2 className="font-display text-4xl font-extrabold md:text-5xl">
        Ideas Into Digital Reality
      </h2>

      <p className="mt-3 max-w-2xl">
        From software and websites to creative branding and AI-powered
        solutions, we build digital experiences that help businesses grow.
      </p>

      <p className="mt-2 font-bold text-leaf-700">
        Technology. Creativity. Innovation. Your ideas, our expertise.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {visible.map(([name, description], k) => (
          <motion.div
            key={name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="overflow-hidden rounded-3xl bg-white ring-1 ring-leaf-200"
          >
            <div
              className="h-36"
              style={{ ...scene(110 + ((index + k) % 12) * 12) }}
            />

            <div className="p-5">
              <h3 className="font-display font-bold">{name}</h3>
              <p className="mt-1 text-sm">{description}</p>

              <a
                href="#contact"
                className="mt-3 inline-block text-sm font-bold text-leaf-700 underline"
              >
                Learn more
              </a>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          aria-label="Previous services"
          className="btn btn-s !p-3"
          onClick={() => setIndex((index + 11) % 12)}
        >
          <ChevronLeft size={18} />
        </button>

        <button
          aria-label="Next services"
          className="btn btn-s !p-3"
          onClick={() => setIndex((index + 1) % 12)}
        >
          <ChevronRight size={18} />
        </button>

        <span className="text-sm">{index + 1} / 12</span>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-leaf-900 p-8 text-white">
        <p className="font-display text-2xl font-bold">
          Have an idea or need a digital solution?
        </p>

        <a
          href={`mailto:${CONFIG.email}`}
          className="btn bg-white text-leaf-900"
        >
          Contact Us
        </a>
      </div>
    </section>
  );
}

/* ================= COURSES ================= */

function Courses() {
  return (
    <section
      id="courses"
      className="mx-auto max-w-7xl px-5 py-16"
    >
      <h2 className="font-display text-3xl font-extrabold">
        Courses
      </h2>

      <p className="mt-2 text-leaf-900/80">
        Professional courses are coming soon. Add your course catalogue here.
      </p>
    </section>
  );
}

/* ================= HOW IT WORKS ================= */

function How() {
  return (
    <section className="bg-gradient-to-b from-leaf-100 to-leaf-50 px-5 py-24">
      <div className="mx-auto max-w-4xl">
        <h2 className="font-display text-4xl font-extrabold">
          How Your Internship Works
        </h2>

        <p className="mt-2">
          Your journey from application to achievement.
        </p>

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
              <span className="absolute -left-[3.15rem] top-5 grid h-9 w-9 place-items-center rounded-full bg-leaf-900 font-display text-sm text-white">
                {i + 1}
              </span>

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
    <section
      id="founder"
      className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-[1fr_1.2fr]"
    >
      <div className="aspect-[4/5] rounded-[2rem] bg-gradient-to-br from-leaf-200 to-leaf-400 p-1">
        <div className="grid h-full place-items-center rounded-[1.9rem] bg-white/60 text-center text-sm">
          Founder photo
          <br />
          (add /public/founder.jpg)
        </div>
      </div>

      <div>
        <h2 className="font-display text-4xl font-extrabold">
          Meet the Founder
        </h2>

        <p className="mt-4 text-2xl font-bold">Arslan Fayyaz</p>

        <p className="text-leaf-700">
          Founder &amp; CEO, ARSFAMTECH · Founded 2026
        </p>

        <p className="mt-4">
          ARSFAMTECH was founded by Arslan Fayyaz with a vision to make
          technology, practical learning, and digital opportunities more
          accessible. The platform brings together internships,
          professional learning, software development, creative services,
          and AI-powered innovation under one ecosystem.
        </p>

        <a href={CONFIG.founderLinkedIn} className="btn btn-p mt-6">
          <Linkedin size={18} />
          LinkedIn
        </a>
      </div>
    </section>
  );
}

/* ================= PROJECTS ================= */

function Projects() {
  const categories = [
    'All',
    ...Array.from(new Set(projects.map(p => p[1])))
  ];

  const [filter, setFilter] = useState('All');

  return (
    <section id="projects" className="bg-white px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-extrabold">
          Our Project Portfolio
        </h2>

        <p className="mt-2 text-xl font-bold text-leaf-700">
          {CONFIG.projectsCount} Real Projects, Built and Shipped
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={`rounded-full px-4 py-1.5 text-sm ring-1 ring-leaf-200 ${
                filter === category
                  ? 'bg-leaf-900 text-white'
                  : 'bg-white'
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
              <article
                key={name}
                className="overflow-hidden rounded-3xl ring-1 ring-leaf-200"
              >
                <div className="h-36" style={scene(100 + k * 20)} />

                <div className="p-5">
                  <p className="text-xs font-bold text-leaf-700">
                    {category}
                  </p>

                  <h3 className="font-display font-bold">{name}</h3>

                  <p className="text-sm">{description}</p>

                  <p className="mt-2 text-xs">{tech.join(', ')}</p>

                  <a
                    href="#contact"
                    className="mt-3 inline-block text-sm font-bold underline"
                  >
                    View project
                  </a>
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
  const categories = [
    'All Partners',
    'Technology',
    'Learning',
    'Campus Network'
  ];

  const [filter, setFilter] = useState(categories[0]);

  const filtered = partners.filter(
    p => filter === categories[0] || p[1] === filter
  );

  const row = [...filtered, ...filtered, ...filtered, ...filtered];

  return (
    <section className="overflow-hidden px-5 py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="font-display text-4xl font-extrabold">
          The Platform Behind Every Internship
        </h2>

        <p className="mt-1 font-bold text-leaf-700">
          Tools, Partners &amp; Campus Network
        </p>

        <p className="mt-2">
          Industry platforms and learning resources connected in one
          practical talent ecosystem.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map(category => (
            <button
              key={category}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
              className={`rounded-full px-4 py-1.5 text-sm ring-1 ring-leaf-200 ${
                filter === category
                  ? 'bg-leaf-900 text-white'
                  : 'bg-white'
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
            <span
              key={i}
              className="whitespace-nowrap rounded-2xl bg-white px-6 py-4 font-display font-bold ring-1 ring-leaf-200"
            >
              {name}
            </span>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-6 max-w-xl text-center text-xs text-leaf-900/60">
        Names shown are tools and learning platforms used in the ecosystem,
        not official partnerships or endorsements.
      </p>

      <p className="mt-6 text-center font-display text-xl font-bold">
        One Network. Real Tools. Career-Ready Outcomes.
      </p>
    </section>
  );
}

/* ================= CONTACT ================= */


/* ================= CONTACT ================= */

function Contact() {
  const [message, setMessage] = useState('');

  // Social media icon mapping
  const icons: Record<string, any> = {
    LinkedIn: Linkedin,
    Instagram: Instagram,
    Facebook: Facebook,
    WhatsApp: MessageCircle,
  };

  const send = (event: FormEvent) => {
    event.preventDefault();

    setMessage(
      'No form backend is connected yet. Email us directly: ' + CONFIG.email
    );
  };

  return (
    <section
      id="contact"
      className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-2"
    >
      <div>
        <h2 className="font-display text-4xl font-extrabold">
          Let's Build Something Amazing
        </h2>

        <p className="mt-3">
          Have a project, business idea, or collaboration opportunity?
          Let's connect.
        </p>

        <a
          href={`mailto:${CONFIG.email}`}
          className="mt-4 flex items-center gap-2 font-bold"
        >
          <Mail size={18} />
          {CONFIG.email}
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

            <input
              required
              className={field}
              type={label === 'Email' ? 'email' : 'text'}
            />
          </label>
        ))}

        <label className="text-sm font-medium">
          Message

          <textarea
            required
            rows={4}
            className={field}
          />
        </label>

        <button
          type="submit"
          className="btn btn-p justify-center"
        >
          Send message
        </button>

        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}


/* ================= FOOTER ================= */

function Footer() {
  const column = (
    title: string,
    links: [string, string][]
  ) => (
    <div>
      <h4 className="font-display font-bold">{title}</h4>

      <ul className="mt-3 space-y-2 text-sm">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="hover:underline">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer
      id="portal"
      className="bg-gradient-to-b from-leaf-200 to-leaf-400/60 px-5 pb-8 pt-16"
    >
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-5">
        <div className="md:col-span-1">
          <Logo />

          <p className="mt-3 text-sm">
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

      <div className="mx-auto mt-10 flex max-w-7xl items-center justify-between border-t border-leaf-900/20 pt-6 text-sm">
        <p>© 2026 ARSFAMTECH</p>

        <a href="#home" className="btn btn-s !py-2">
          <ArrowUp size={16} />
          Back to top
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

      <main>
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


import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { supabase } from '../lib/supabase';

type Experience = {
  id: string;
  full_name: string;
  intern_id: string;
  program: string | null;
  message: string;
  rating: number;
  isSample?: boolean;
};

// Demo content only. These are not genuine intern testimonials.
const sampleReviews: Experience[] = [
  {
    id: 'sample-01',
    full_name: 'Ayesha Khan',
    intern_id: 'DEMO-001',
    program: 'Web Development',
    message: 'The internship helped me understand practical web development and improve my confidence while building projects.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-02',
    full_name: 'Fatima Ahmed',
    intern_id: 'DEMO-002',
    program: 'UI/UX Design',
    message: 'I learned how to approach design problems and create user-friendly interfaces. The experience was valuable.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-03',
    full_name: 'Hira Malik',
    intern_id: 'DEMO-003',
    program: 'Python Automation',
    message: 'Working through practical tasks made programming concepts easier to understand.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-04',
    full_name: 'Sana Ali',
    intern_id: 'DEMO-004',
    program: 'Data Analytics',
    message: 'I gained a better understanding of data handling, analysis and presenting results.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-05',
    full_name: 'Zainab Noor',
    intern_id: 'DEMO-005',
    program: 'Cyber Security',
    message: 'The learning activities introduced me to important security concepts and practical approaches.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-06',
    full_name: 'Maryam Iqbal',
    intern_id: 'DEMO-006',
    program: 'AI & Machine Learning',
    message: 'I enjoyed exploring AI concepts and learning how machine learning projects are structured.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-07',
    full_name: 'Laiba Hassan',
    intern_id: 'DEMO-007',
    program: 'Front-End Development',
    message: 'This program gave me a clearer understanding of responsive layouts and front-end development.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-08',
    full_name: 'Maham Raza',
    intern_id: 'DEMO-008',
    program: 'Software Testing & QA Automation',
    message: 'I learned why testing matters and how to approach software quality systematically.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-09',
    full_name: 'Iqra Javed',
    intern_id: 'DEMO-009',
    program: 'Backend Development with Supabase',
    message: 'The practical exercises helped me understand databases, backend logic and application integration.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-10',
    full_name: 'Anam Fatima',
    intern_id: 'DEMO-010',
    program: 'Prompt Engineering',
    message: 'I developed a better understanding of writing prompts and using AI tools effectively.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-11',
    full_name: 'Komal Shah',
    intern_id: 'DEMO-011',
    program: 'Flutter Development',
    message: 'The program introduced me to mobile application development and a more structured coding workflow.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-12',
    full_name: 'Nimra Tariq',
    intern_id: 'DEMO-012',
    program: 'Cloud & DevOps',
    message: 'I learned the basics of cloud platforms and how development and deployment workflows connect.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-13',
    full_name: 'Sidra Nawaz',
    intern_id: 'DEMO-013',
    program: 'AI Workflow Automation',
    message: 'The exercises helped me understand how repetitive tasks can be improved through automation.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-14',
    full_name: 'Rabia Anwar',
    intern_id: 'DEMO-014',
    program: 'GitHub & Open Source',
    message: 'I became more familiar with version control, collaboration and organizing development work.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-15',
    full_name: 'Kinza Yousaf',
    intern_id: 'DEMO-015',
    program: 'AI Chatbot & RAG Development',
    message: 'Exploring chatbot development gave me a useful introduction to modern AI applications.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-16',
    full_name: 'Ali Raza',
    intern_id: 'DEMO-016',
    program: 'Web Development',
    message: 'The practical learning approach helped me strengthen my coding fundamentals and problem-solving.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-17',
    full_name: 'Usman Ahmed',
    intern_id: 'DEMO-017',
    program: 'Python Automation',
    message: 'I gained useful practice with Python and learned how automation can simplify everyday tasks.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-18',
    full_name: 'Hamza Malik',
    intern_id: 'DEMO-018',
    program: 'Cyber Security',
    message: 'The learning material helped me build awareness of security practices and technical fundamentals.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-19',
    full_name: 'Bilal Hassan',
    intern_id: 'DEMO-019',
    program: 'Data Analytics',
    message: 'I enjoyed learning how to organize information and use data to understand different problems.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-20',
    full_name: 'Ahmed Farooq',
    intern_id: 'DEMO-020',
    program: 'Software Testing & QA Automation',
    message: 'This learning experience introduced me to testing practices and the importance of reliable software.',
    rating: 5,
    isSample: true,
  },
];

export default function ApprovedInternExperiences() {
  const [realReviews, setRealReviews] = useState<Experience[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const touchStartX = useRef<number | null>(null);

  // Samples always appear first; actual approved reviews follow them.
  const items = [...sampleReviews, ...realReviews];

  useEffect(() => {
    let alive = true;

    const loadExperiences = async () => {
      const { data, error } = await supabase.functions.invoke(
        'intern-experience',
        {
          body: {
            action: 'public_list',
          },
        }
      );

      if (error) {
        console.error('Could not load intern experiences:', error);
        return;
      }

      if (!alive || !data?.success) return;

      const reviews = Array.isArray(data.reviews)
        ? data.reviews
        : [];

      const validReviews: Experience[] = reviews
        .filter((review: Experience) =>
          review &&
          review.id &&
          review.full_name &&
          review.intern_id &&
          review.message
        )
        .map((review: Experience) => ({
          ...review,
          rating: Math.max(
            0,
            Math.min(5, Math.round(Number(review.rating) || 5))
          ),
          isSample: false,
        }));

      // Avoid duplicate intern IDs in the public reviews.
      const uniqueReviews = Array.from(
        new Map(
          validReviews.map((review) => [
            review.intern_id,
            review,
          ])
        ).values()
      );

      // Keep real reviews in ascending intern ID order.
      uniqueReviews.sort((a, b) =>
        a.intern_id.localeCompare(b.intern_id, undefined, {
          numeric: true,
        })
      );

      setRealReviews(uniqueReviews);
    };

    void loadExperiences();

    // Refresh approved reviews so newly approved submissions appear.
    const refreshTimer = window.setInterval(() => {
      void loadExperiences();
    }, 30000);

    return () => {
      alive = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, items.length]);

  useEffect(() => {
    if (items.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [items.length]);

  const previousReview = () => {
    setActiveIndex((current) =>
      current === 0 ? items.length - 1 : current - 1
    );
  };

  const nextReview = () => {
    setActiveIndex((current) =>
      (current + 1) % items.length
    );
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;

    const difference =
      touchStartX.current - event.changedTouches[0].clientX;

    if (difference > 50) nextReview();
    if (difference < -50) previousReview();

    touchStartX.current = null;
  };

  if (!items.length) return null;

  const current = items[activeIndex] || items[0];

  const initials = current.full_name
    ?.trim()
    .charAt(0)
    .toUpperCase() || 'I';

  const rating = Math.max(
    0,
    Math.min(5, Math.round(Number(current.rating) || 5))
  );

  return (
    <section
      id="intern-experiences"
      className="relative overflow-hidden bg-[#173B2A] py-20 sm:py-24"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#214F37] via-[#173B2A] to-[#102D20]" />

      <div className="relative mx-auto max-w-6xl px-5">

        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center">

          <span className="inline-block border border-[#8BEE75]/40 bg-[#8BEE75]/10 px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#8BEE75]">
            STUDENT EXPERIENCES
          </span>

          <h2 className="mt-6 font-display text-3xl font-black uppercase leading-tight tracking-wide text-white sm:text-4xl md:text-5xl">
            What Students Say About{' '}
            <span className="text-[#8BEE75]">
              ARSFAMTECH
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Experiences and feedback from our internship community.
          </p>

          <div className="mx-auto mt-7 h-1 w-20 bg-[#8BEE75]" />
        </div>

        {/* Review Slider */}
        <div
          className="mx-auto max-w-3xl"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <article
            key={current.id}
            className="experience-review-card relative min-h-[360px] border border-white/15 bg-[#214A35] px-6 py-9 shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:px-10 sm:py-11"
          >

            {/* Top Accent */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#55D638] via-[#B2F59F] to-[#55D638]" />

            {/* Sample / Approved Label */}
            <div className="mb-5 flex justify-center">
              {current.isSample ? (
                <span className="border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.2em] text-amber-200">
                  Sample Review
                </span>
              ) : (
                <span className="border border-[#8BEE75]/30 bg-[#8BEE75]/10 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#8BEE75]">
                  Approved Intern Review
                </span>
              )}
            </div>

            {/* Rating */}
            <div className="mb-7 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-2xl ${
                    star <= rating
                      ? 'text-[#8BEE75]'
                      : 'text-white/25'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Review Message */}
            <div className="flex min-h-[125px] items-center justify-center">
              <p className="whitespace-pre-wrap break-words text-center text-base font-medium leading-8 text-white/90 sm:text-lg">
                “{current.message}”
              </p>
            </div>

            {/* Intern Information */}
            <div className="mt-9 border-t border-white/15 pt-7">

              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">

                {/* First Alphabet Circle */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#8BEE75] bg-[#173B2A] text-2xl font-black text-[#8BEE75] shadow-[0_0_20px_rgba(139,238,117,0.12)]">
                  {initials}
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="font-display text-lg font-extrabold text-white">
                    {current.full_name}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-[#8BEE75]">
                    {current.program || 'ARSFAMTECH Intern'}
                  </p>

                  <p className="mt-1 text-xs font-medium tracking-wide text-white/60">
                    Intern ID: {current.intern_id}
                  </p>

                </div>

                <div className="hidden text-4xl font-black text-[#8BEE75]/25 sm:block">
                  ”
                </div>

              </div>
            </div>

          </article>

          {/* Slider Controls */}
          {items.length > 1 && (
            <div className="mt-9 flex items-center justify-center gap-7">

              <button
                type="button"
                onClick={previousReview}
                aria-label="Previous review"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-2xl text-white transition-all duration-300 hover:border-[#8BEE75] hover:bg-[#8BEE75] hover:text-[#173B2A]"
              >
                ‹
              </button>

              {/* Navigation Dots */}
              <div className="flex max-w-[65%] items-center justify-center gap-2 overflow-hidden">
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to review ${index + 1}`}
                    aria-current={activeIndex === index}
                    className={`h-2.5 shrink-0 rounded-full transition-all duration-300 ${
                      activeIndex === index
                        ? 'w-8 bg-[#8BEE75]'
                        : 'w-2.5 bg-white/40 hover:bg-[#8BEE75]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextReview}
                aria-label="Next review"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-2xl text-white transition-all duration-300 hover:border-[#8BEE75] hover:bg-[#8BEE75] hover:text-[#173B2A]"
              >
                ›
              </button>

            </div>
          )}

          {/* Counter */}
          <p className="mt-5 text-center text-xs font-semibold tracking-[0.15em] text-white/60">
            {String(activeIndex + 1).padStart(2, '0')}
            {' / '}
            {String(items.length).padStart(2, '0')}
            {' '} STUDENT EXPERIENCES
          </p>

        </div>

      </div>

      <style>{`
        .experience-review-card {
          animation: reviewFadeIn 450ms ease both;
        }

        @keyframes reviewFadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .experience-review-card {
            animation: none;
          }
        }
      `}</style>

    </section>
  );
}

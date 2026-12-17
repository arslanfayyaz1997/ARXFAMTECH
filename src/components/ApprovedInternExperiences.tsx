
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

// Demo preview reviews. These are not genuine testimonials.
const sampleReviews: Experience[] = [
  {
    id: 'sample-01',
    full_name: 'Ayesha Khan',
    intern_id: 'ARS-2026-000001',
    program: 'Web Development',
    message: 'The internship helped me understand practical web development and improve my confidence while building projects.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-02',
    full_name: 'Fatima Ahmed',
    intern_id: 'ARS-2026-000002',
    program: 'UI/UX Design',
    message: 'I learned how to approach design problems and create user-friendly interfaces. The experience was valuable.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-03',
    full_name: 'Hira Malik',
    intern_id: 'ARS-2026-000003',
    program: 'Python Automation',
    message: 'Working through practical tasks made programming concepts easier to understand.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-04',
    full_name: 'Sana Ali',
    intern_id: 'ARS-2026-000004',
    program: 'Data Analytics',
    message: 'I gained a better understanding of data handling, analysis and presenting results.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-05',
    full_name: 'Zainab Noor',
    intern_id: 'ARS-2026-000005',
    program: 'Cyber Security',
    message: 'The learning activities introduced me to important security concepts and practical approaches.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-06',
    full_name: 'Maryam Iqbal',
    intern_id: 'ARS-2026-000006',
    program: 'AI & Machine Learning',
    message: 'I enjoyed exploring AI concepts and learning how machine learning projects are structured.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-07',
    full_name: 'Laiba Hassan',
    intern_id: 'ARS-2026-000007',
    program: 'Front-End Development',
    message: 'This program gave me a clearer understanding of responsive layouts and front-end development.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-08',
    full_name: 'Maham Raza',
    intern_id: 'ARS-2026-000008',
    program: 'Software Testing & QA Automation',
    message: 'I learned why testing matters and how to approach software quality systematically.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-09',
    full_name: 'Iqra Javed',
    intern_id: 'ARS-2026-000009',
    program: 'Backend Development with Supabase',
    message: 'The practical exercises helped me understand databases, backend logic and application integration.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-10',
    full_name: 'Anam Fatima',
    intern_id: 'ARS-2026-000010',
    program: 'Prompt Engineering',
    message: 'I developed a better understanding of writing prompts and using AI tools effectively.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-11',
    full_name: 'Komal Shah',
    intern_id: 'ARS-2026-000011',
    program: 'Flutter Development',
    message: 'The program introduced me to mobile application development and a more structured coding workflow.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-12',
    full_name: 'Nimra Tariq',
    intern_id: 'ARS-2026-000012',
    program: 'Cloud & DevOps',
    message: 'I learned the basics of cloud platforms and how development and deployment workflows connect.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-13',
    full_name: 'Sidra Nawaz',
    intern_id: 'ARS-2026-000013',
    program: 'AI Workflow Automation',
    message: 'The exercises helped me understand how repetitive tasks can be improved through automation.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-14',
    full_name: 'Rabia Anwar',
    intern_id: 'ARS-2026-000014',
    program: 'GitHub & Open Source',
    message: 'I became more familiar with version control, collaboration and organizing development work.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-15',
    full_name: 'Kinza Yousaf',
    intern_id: 'ARS-2026-000015',
    program: 'AI Chatbot & RAG Development',
    message: 'Exploring chatbot development gave me a useful introduction to modern AI applications.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-16',
    full_name: 'Ali Raza',
    intern_id: 'ARS-2026-000016',
    program: 'Web Development',
    message: 'The practical learning approach helped me strengthen my coding fundamentals and problem-solving.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-17',
    full_name: 'Usman Ahmed',
    intern_id: 'ARS-2026-000017',
    program: 'Python Automation',
    message: 'I gained useful practice with Python and learned how automation can simplify everyday tasks.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-18',
    full_name: 'Hamza Malik',
    intern_id: 'ARS-2026-000018',
    program: 'Cyber Security',
    message: 'The learning material helped me build awareness of security practices and technical fundamentals.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-19',
    full_name: 'Bilal Hassan',
    intern_id: 'ARS-2026-000019',
    program: 'Data Analytics',
    message: 'I enjoyed learning how to organize information and use data to understand different problems.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-20',
    full_name: 'Ahmed Farooq',
    intern_id: 'ARS-2026-000020',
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

  // Demo previews first, followed by approved real reviews.
  const items = [...sampleReviews, ...realReviews];

  useEffect(() => {
    let alive = true;
    let isLoading = false;

    const loadExperiences = async () => {
      if (isLoading) return;
      isLoading = true;

      try {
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

        // Remove duplicate intern IDs.
        const uniqueReviews = Array.from(
          new Map(
            validReviews.map((review) => [
              review.intern_id,
              review,
            ])
          ).values()
        );

        // Sort real reviews by intern ID.
        uniqueReviews.sort((a, b) =>
          a.intern_id.localeCompare(b.intern_id, undefined, {
            numeric: true,
          })
        );

        if (alive) {
          setRealReviews(uniqueReviews);
        }
      } catch (error) {
        console.error('Unexpected review loading error:', error);
      } finally {
        isLoading = false;
      }
    };

    void loadExperiences();

    const refreshTimer = window.setInterval(() => {
      void loadExperiences();
    }, 30000);

    return () => {
      alive = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  // Keep active slide valid when reviews refresh.
  useEffect(() => {
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, items.length]);

  // Automatic slider.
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
      // Transparent background inherits the website's existing gradient.
      className="relative overflow-hidden bg-transparent py-20 sm:py-24"
    >
      <div className="relative mx-auto max-w-6xl px-5">

        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center">

          <div className="mb-5 inline-flex items-center gap-3">
            <span className="h-px w-10 bg-white/70" />
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-white">
              ARSFAMTECH COMMUNITY
            </span>
            <span className="h-px w-10 bg-white/70" />
          </div>

          <h2 className="font-display text-4xl font-black uppercase leading-tight tracking-wide text-white sm:text-5xl md:text-6xl">
            Student
            <span className="mt-2 block">
              Experiences
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm font-medium leading-7 text-white sm:text-base">
            Stories, achievements and experiences shared by our internship community.
          </p>

          <div className="mx-auto mt-7 h-1 w-20 rounded-full bg-white" />
        </div>

        {/* Review Slider */}
        <div
          className="mx-auto max-w-3xl"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* White Premium Review Card */}
          <div
            key={current.id}
            className="experience-review-card relative min-h-[370px] overflow-hidden rounded-3xl border border-white/80 bg-white px-6 py-10 shadow-[0_24px_70px_rgba(0,0,0,0.22)] sm:px-12 sm:py-12"
          >

            {/* Green Top Accent */}
            <div className="absolute inset-x-0 top-0 h-1.5 bg-[#355E3B]" />

            {/* Demo Preview Label */}
            {current.isSample && (
              <div className="mb-5 flex justify-center">
                <span className="rounded-full border border-[#D7E3D8] bg-[#F1F6F0] px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#355E3B]">
                  Demo Preview
                </span>
              </div>
            )}

            {/* Yellow Rating Stars */}
            <div className="mb-8 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-3xl ${
                    star <= rating
                      ? 'text-[#F4B400]'
                      : 'text-[#D7E3D8]'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Review Message */}
            <div className="flex min-h-[125px] items-center justify-center">
              <p className="whitespace-pre-wrap break-words text-center text-base font-medium leading-8 text-[#355E3B] sm:text-lg">
                “{current.message}”
              </p>
            </div>

            {/* Intern Information */}
            <div className="mt-9 border-t border-[#D7E3D8] pt-7">
              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">

                {/* Initial Circle */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#355E3B] bg-[#355E3B] text-2xl font-black text-white">
                  {initials}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-extrabold text-[#24452A]">
                    {current.full_name}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-[#355E3B]">
                    {current.program || 'ARSFAMTECH Intern'}
                  </p>

                  <p className="mt-2 break-all text-xs font-bold tracking-wide text-[#355E3B]">
                    Intern ID: {current.intern_id}
                  </p>
                </div>

                <div className="hidden text-5xl font-black text-[#355E3B]/15 sm:block">
                  ”
                </div>

              </div>
            </div>
          </div>

          {/* Previous / Next Controls */}
          {items.length > 1 && (
            <div className="mt-9 flex items-center justify-center gap-8">

              <button
                type="button"
                onClick={previousReview}
                aria-label="Previous review"
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-[#355E3B] text-3xl font-bold text-white shadow-lg transition-all duration-300 hover:bg-white hover:text-[#355E3B]"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={nextReview}
                aria-label="Next review"
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-[#355E3B] text-3xl font-bold text-white shadow-lg transition-all duration-300 hover:bg-white hover:text-[#355E3B]"
              >
                ›
              </button>

            </div>
          )}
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

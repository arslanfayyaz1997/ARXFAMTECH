
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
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

const sampleReviews: Experience[] = [
  {
    id: 'sample-001',
    full_name: 'James Carter',
    intern_id: 'ARS-2026-000001',
    program: 'Web Development',
    message: 'The internship helped me understand practical web development concepts and improve my coding skills.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-002',
    full_name: 'Oliver Smith',
    intern_id: 'ARS-2026-000002',
    program: 'AI & Machine Learning',
    message: 'I gained a better understanding of machine learning concepts and enjoyed the practical learning experience.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-003',
    full_name: 'Ethan Wilson',
    intern_id: 'ARS-2026-000003',
    program: 'Cloud & DevOps',
    message: 'The tasks helped me understand cloud technologies and the basics of modern deployment workflows.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-004',
    full_name: 'Noah Anderson',
    intern_id: 'ARS-2026-000004',
    program: 'Python Automation',
    message: 'I learned how Python can be used to automate repetitive tasks and solve practical problems.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-005',
    full_name: 'Lucas Brown',
    intern_id: 'ARS-2026-000005',
    program: 'UI/UX Design',
    message: 'This learning experience helped me understand user-friendly design and improve my creative thinking.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-006',
    full_name: 'Ayesha Khan',
    intern_id: 'ARS-2026-000006',
    program: 'Front-End Development',
    message: 'Is experience se mujhe frontend development aur responsive websites banane ki practical understanding mili.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-007',
    full_name: 'Fatima Ahmed',
    intern_id: 'ARS-2026-000007',
    program: 'Prompt Engineering',
    message: 'Mujhe AI tools ke sath effective prompts likhna aur behtar results hasil karna seekhne ko mila.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-008',
    full_name: 'Hira Malik',
    intern_id: 'ARS-2026-000008',
    program: 'Data Analytics',
    message: 'Practical activities ki wajah se data ko understand karna aur useful insights nikalna seekha.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-009',
    full_name: 'Zainab Ali',
    intern_id: 'ARS-2026-000009',
    program: 'Cyber Security',
    message: 'Cybersecurity fundamentals aur online security practices ke bare mein achi understanding mili.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-010',
    full_name: 'Maryam Shah',
    intern_id: 'ARS-2026-000010',
    program: 'AI Workflow Automation',
    message: 'AI workflows aur automation ke practical use cases samajhne ka acha moka mila.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-011',
    full_name: 'Iqra Siddiqui',
    intern_id: 'ARS-2026-000011',
    program: 'GitHub & Open Source',
    message: 'GitHub repositories, version control aur collaborative development ke bare mein seekha.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-012',
    full_name: 'Laiba Hussain',
    intern_id: 'ARS-2026-000012',
    program: 'Backend Development with Supabase',
    message: 'Supabase ke sath backend services aur database operations samajhne mein madad mili.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-013',
    full_name: 'Mahnoor Raza',
    intern_id: 'ARS-2026-000013',
    program: 'AI Chatbot & RAG Development',
    message: 'Chatbot development aur RAG concepts ko practically explore karne ka valuable experience raha.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-014',
    full_name: 'Eman Farooq',
    intern_id: 'ARS-2026-000014',
    program: 'Software Testing & QA Automation',
    message: 'Software testing techniques aur quality assurance ke importance ko practically samjha.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-015',
    full_name: 'Dua Iqbal',
    intern_id: 'ARS-2026-000015',
    program: 'Flutter Development',
    message: 'Flutter development aur mobile application structure ke bare mein practical knowledge mili.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-016',
    full_name: 'Noor Fatima',
    intern_id: 'ARS-2026-000016',
    program: 'Python Automation',
    message: 'Assignments ne meri problem-solving aur Python programming skills ko improve karne mein madad ki.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-017',
    full_name: 'Sana Tariq',
    intern_id: 'ARS-2026-000017',
    program: 'Cyber Security',
    message: 'Security fundamentals aur common online risks ke bare mein useful learning experience raha.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-018',
    full_name: 'Alina Javed',
    intern_id: 'ARS-2026-000018',
    program: 'Web Development',
    message: 'Web development workflow ko samajhne aur apni technical skills improve karne ka acha moka mila.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-019',
    full_name: 'Rabia Anwar',
    intern_id: 'ARS-2026-000019',
    program: 'Data Analytics',
    message: 'Data analysis ke basic concepts aur practical problem-solving par kaam karne ka experience mila.',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-020',
    full_name: 'Kinza Yousaf',
    intern_id: 'ARS-2026-000020',
    program: 'UI/UX Design',
    message: 'User experience aur design decisions ko samajhne mein is learning experience ne madad ki.',
    rating: 5,
    isSample: true,
  },
];

export default function ApprovedInternExperiences() {
  const [realReviews, setRealReviews] = useState<Experience[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const touchStartX = useRef<number | null>(null);

  const loadExperiences = useCallback(async () => {
    setError('');

    const { data, error: functionError } =
      await supabase.functions.invoke('intern-experience', {
        body: { action: 'public_list' },
      });

    if (functionError) {
      console.error('Unable to load public intern experiences:', functionError);
      setError('Approved student reviews are temporarily unavailable.');
      setLoading(false);
      return;
    }

    const reviews = Array.isArray(data?.reviews) ? data.reviews : [];

    const normalized: Experience[] = reviews
      .filter((review: any) =>
        review?.id &&
        review?.full_name &&
        review?.intern_id &&
        review?.message
      )
      .map((review: any) => ({
        id: String(review.id),
        full_name: String(review.full_name),
        intern_id: String(review.intern_id),
        program: review.program ? String(review.program) : null,
        message: String(review.message),
        rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
        isSample: false,
      }));

    setRealReviews(normalized);
    setIndex(0);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadExperiences();
    const refresh = window.setInterval(() => {
      void loadExperiences();
    }, 30000);

    return () => window.clearInterval(refresh);
  }, [loadExperiences]);

  const items = [...sampleReviews, ...realReviews];

  const next = useCallback(() => {
    setIndex((current) =>
      items.length ? (current + 1) % items.length : 0
    );
  }, [items.length]);

  const previous = useCallback(() => {
    setIndex((current) =>
      items.length ? (current - 1 + items.length) % items.length : 0
    );
  }, [items.length]);

  useEffect(() => {
    if (items.length < 2) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [items.length]);

  const current = items[index];

  return (
    <section
      id="intern-experiences"
      className="relative overflow-hidden bg-transparent px-5 py-16 sm:py-20"
    >
      <style>{`
        #intern-experiences .experience-review-card {
          border-radius: 28px !important;
          box-shadow:
            0 28px 65px rgba(15, 45, 25, 0.25),
            0 10px 24px rgba(15, 45, 25, 0.12),
            inset 0 1px 0 rgba(255,255,255,0.95) !important;
          animation: experienceCardIn 450ms ease both;
        }

        #intern-experiences .experience-avatar {
          border-radius: 999px !important;
        }

        #intern-experiences .experience-arrow {
          border-radius: 999px !important;
        }

        @keyframes experienceCardIn {
          from {
            opacity: 0;
            transform: translateY(14px) scale(.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-10 h-52 w-52 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 right-[8%] h-64 w-64 rounded-full bg-[#DCEBDD]/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.24em] text-white/75">
            Student Experiences
          </p>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            What Students Say About ARSFAMTECH
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">
            A look at learning experiences and feedback from our interns.
          </p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-white/30 bg-white/15 px-6 py-12 text-center text-white backdrop-blur-md">
            Loading student reviews...
          </div>
        ) : error && realReviews.length === 0 ? (
          <div className="rounded-3xl border border-white/30 bg-white/15 px-6 py-12 text-center text-white backdrop-blur-md">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void loadExperiences();
              }}
              className="mt-4 rounded-full border border-white/50 px-5 py-2 text-sm font-semibold hover:bg-white/10"
            >
              Try again
            </button>
          </div>
        ) : !current ? (
          <div className="rounded-3xl border border-white/30 bg-white/15 px-6 py-12 text-center text-white backdrop-blur-md">
            Student experiences will appear here after approval.
          </div>
        ) : (
          <>
            <div
              className="relative mx-auto max-w-3xl"
              onTouchStart={(event) => {
                touchStartX.current = event.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                if (touchStartX.current === null) return;

                const delta =
                  (event.changedTouches[0]?.clientX ?? touchStartX.current) -
                  touchStartX.current;

                if (Math.abs(delta) > 45) {
                  (delta < 0 ? next : previous)();
                }

                touchStartX.current = null;
              }}
            >
              <div
                key={current.id}
                className="experience-review-card relative min-h-[370px] overflow-hidden border border-white/80 bg-gradient-to-br from-white via-[#F8FBF7] to-[#E8F1E7] px-6 py-10 sm:px-12 sm:py-12"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#A9C5AA]/20 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-[#DCEBDD]/60 blur-2xl" />

                <div className="relative">
                  <div className="mb-6 flex justify-center">
                    <div className="experience-avatar flex h-[76px] w-[76px] items-center justify-center border border-[#C9DCC9] bg-gradient-to-br from-[#355E3B] to-[#789879] text-3xl font-extrabold text-white shadow-[0_10px_22px_rgba(53,94,59,0.25)]">
                      {(current.full_name || 'I').trim().charAt(0).toUpperCase()}
                    </div>
                  </div>

                  <h3 className="mb-2 text-center text-2xl font-extrabold tracking-tight text-[#24452A] sm:text-3xl">
                    {current.full_name}
                  </h3>

                  {current.isSample && (
                    <p className="mb-4 text-center text-[10px] font-semibold uppercase tracking-[.16em] text-[#718A72]">
                      Illustrative preview
                    </p>
                  )}

                  <div
                    className="mb-6 flex items-center justify-center gap-1 text-[#E6AD32]"
                    aria-label={`${current.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        size={20}
                        fill={starIndex < current.rating ? 'currentColor' : 'none'}
                        strokeWidth={1.8}
                      />
                    ))}
                  </div>

                  <p className="mx-auto max-w-2xl text-center text-base font-medium leading-8 text-[#355E3B] sm:text-lg">
                    “{current.message}”
                  </p>

                  <div className="mt-8 flex flex-col items-center text-center">
                    <span className="mb-2 rounded-full border border-[#D4E2D3] bg-[#EDF4EC] px-4 py-1.5 text-xs font-bold text-[#355E3B]">
                      {current.program || 'ARSFAMTECH Intern'}
                    </span>

                    <p className="text-xs font-bold tracking-wide text-[#718A72]">
                      {current.intern_id}
                    </p>
                  </div>
                </div>
              </div>

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previous}
                    aria-label="Previous review"
                    className="experience-arrow absolute left-2 top-1/2 -translate-y-1/2 border border-white/50 bg-[#24452A]/90 p-3 text-white shadow-xl transition hover:scale-110 hover:bg-[#183D27] sm:-left-16"
                  >
                    <ChevronLeft size={22} />
                  </button>

                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next review"
                    className="experience-arrow absolute right-2 top-1/2 -translate-y-1/2 border border-white/50 bg-[#24452A]/90 p-3 text-white shadow-xl transition hover:scale-110 hover:bg-[#183D27] sm:-right-16"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>

            <p className="mt-7 text-center text-xs font-semibold tracking-wider text-white/75">
              {index + 1} / {items.length}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

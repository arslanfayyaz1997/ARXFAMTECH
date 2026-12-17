
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

type Experience = {
  id: string;
  full_name: string;
  intern_id: string;
  program: string | null;
  message: string;
  rating: number;
};

export default function ApprovedInternExperiences() {
  const [items, setItems] = useState<Experience[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const touchStartX = useRef<number | null>(null);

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

      if (alive && data?.success) {
        const reviews = Array.isArray(data.reviews)
          ? data.reviews
          : [];

        setItems(reviews);
      }
    };

    void loadExperiences();

    return () => {
      alive = false;
    };
  }, []);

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

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;

    const difference =
      touchStartX.current - event.changedTouches[0].clientX;

    if (difference > 50) nextReview();
    if (difference < -50) previousReview();

    touchStartX.current = null;
  };

  if (!items.length) return null;

  const current = items[activeIndex];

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
      className="relative overflow-hidden bg-[#141414] py-20 sm:py-24"
    >
      <div className="relative mx-auto max-w-6xl px-5">

        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center">

          <span className="inline-block border border-[#55D638]/30 bg-[#55D638]/10 px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#55D638]">
            STUDENT EXPERIENCES
          </span>

          <h2 className="mt-6 font-display text-3xl font-black uppercase leading-tight tracking-wide text-white sm:text-4xl md:text-5xl">
            What Students Say About{' '}
            <span className="text-[#55D638]">
              ARSFAMTECH
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#A3A3A3] sm:text-base">
            Real experiences and honest feedback from our
            internship community.
          </p>

          <div className="mx-auto mt-7 h-1 w-20 bg-[#55D638]" />
        </div>

        {/* Review Slider */}
        <div
          className="mx-auto max-w-3xl"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <article
            key={current.id}
            className="experience-review-card relative min-h-[340px] border border-[#333333] bg-[#202020] px-6 py-9 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:px-10 sm:py-11"
          >

            {/* Top Accent */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#55D638] via-[#8BEE75] to-[#55D638]" />

            {/* Rating */}
            <div className="mb-7 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-2xl ${
                    star <= rating
                      ? 'text-[#55D638]'
                      : 'text-[#555555]'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Review Message */}
            <div className="flex min-h-[125px] items-center justify-center">
              <p className="whitespace-pre-wrap break-words text-center text-base font-medium leading-8 text-[#E5E5E5] sm:text-lg">
                “{current.message}”
              </p>
            </div>

            {/* Intern Information */}
            <div className="mt-9 border-t border-[#3A3A3A] pt-7">

              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">

                {/* First Alphabet Circle */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#55D638] bg-[#292929] text-2xl font-black text-[#55D638] shadow-[0_0_20px_rgba(85,214,56,0.12)]">
                  {initials}
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="font-display text-lg font-extrabold text-white">
                    {current.full_name}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-[#55D638]">
                    {current.program || 'ARSFAMTECH Intern'}
                  </p>

                  <p className="mt-1 text-xs font-medium tracking-wide text-[#999999]">
                    Intern ID: {current.intern_id}
                  </p>

                </div>

                <div className="hidden text-4xl font-black text-[#55D638]/20 sm:block">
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
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#555555] text-2xl text-white transition-all duration-300 hover:border-[#55D638] hover:bg-[#55D638] hover:text-black"
              >
                ‹
              </button>

              {/* Navigation Dots */}
              <div className="flex items-center gap-2">
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to review ${index + 1}`}
                    aria-current={activeIndex === index}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      activeIndex === index
                        ? 'w-8 bg-[#55D638]'
                        : 'w-2.5 bg-[#666666] hover:bg-[#55D638]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextReview}
                aria-label="Next review"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#555555] text-2xl text-white transition-all duration-300 hover:border-[#55D638] hover:bg-[#55D638] hover:text-black"
              >
                ›
              </button>

            </div>
          )}

          {/* Counter */}
          <p className="mt-5 text-center text-xs font-semibold tracking-[0.15em] text-[#888888]">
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

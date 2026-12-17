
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
        { body: { action: 'public_list' } }
      );

      if (error) {
        console.error('Could not load intern experiences:', error);
        return;
      }

      if (alive && data?.success) {
        setItems(data.reviews || []);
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
      setActiveIndex(current => (current + 1) % items.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [items.length]);

  if (!items.length) return null;

  const current = items[activeIndex];

  const previous = () => {
    setActiveIndex(index => (index - 1 + items.length) % items.length);
  };

  const next = () => {
    setActiveIndex(index => (index + 1) % items.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;

    const difference = event.changedTouches[0].clientX - touchStartX.current;

    if (difference < -45) next();
    if (difference > 45) previous();

    touchStartX.current = null;
  };

  return (
    <section
      id="intern-experiences"
      className="relative overflow-hidden bg-[#141414] py-20 text-white sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5">

        {/* Section Heading */}
        <div className="mb-12 text-center">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-[#55D638]">
            Testimonials
          </p>

          <h2 className="font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl md:text-5xl">
            What Students Say About ARSFAMTECH
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#A6A6A6] sm:text-base">
            Real experiences and stories shared by students who have been
            part of the ARSFAMTECH internship community.
          </p>
        </div>

        {/* Review Slider */}
        <div
          className="mx-auto max-w-3xl"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <article
            className="border border-[#353535] bg-[#1C1C1C] px-6 py-9 shadow-2xl transition-all duration-500 sm:px-12 sm:py-12"
          >
            {/* Initial + Review */}
            <div className="flex flex-col items-center text-center">

              <div
                className="mb-7 flex h-20 w-20 shrink-0 items-center justify-center border border-[#55D638]/40 bg-[#242424] text-3xl font-black uppercase text-[#55D638]"
                style={{ borderRadius: '50%' }}
              >
                {current.full_name?.trim()?.charAt(0) || 'I'}
              </div>

              <div className="mb-5 flex items-center justify-center gap-1">
                {Array.from({ length: 5 }, (_, index) => (
                  <svg
                    key={index}
                    viewBox="0 0 24 24"
                    className={`h-5 w-5 ${
                      index < Math.min(5, Math.max(0, current.rating || 0))
                        ? 'fill-[#55D638]'
                        : 'fill-[#484848]'
                    }`}
                  >
                    <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5z" />
                  </svg>
                ))}
              </div>

              <p className="mb-8 max-w-2xl whitespace-pre-wrap break-words text-base leading-8 text-[#D0D0D0] sm:text-lg">
                “{current.message}”
              </p>

              <div className="h-px w-full max-w-sm bg-[#383838]" />

              {/* Intern Details */}
              <div className="mt-7">
                <h3 className="text-xl font-extrabold text-white">
                  {current.full_name}
                </h3>

                <p className="mt-2 text-sm font-semibold text-[#55D638]">
                  {current.program || 'ARSFAMTECH Intern'}
                </p>

                <p className="mt-2 text-xs font-medium tracking-wider text-[#999999]">
                  Intern ID: {current.intern_id}
                </p>
              </div>
            </div>
          </article>

          {/* Slider Controls */}
          {items.length > 1 && (
            <div className="mt-8 flex items-center justify-center gap-7">
              <button
                type="button"
                onClick={previous}
                aria-label="Previous review"
                className="flex h-11 w-11 items-center justify-center border border-[#555555] text-white transition hover:border-[#55D638] hover:text-[#55D638]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <div className="flex items-center gap-2">
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Go to review ${index + 1}`}
                    className={`h-2 transition-all duration-300 ${
                      activeIndex === index
                        ? 'w-7 bg-[#55D638]'
                        : 'w-2 bg-[#626262] hover:bg-[#55D638]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next review"
                className="flex h-11 w-11 items-center justify-center border border-[#555555] text-white transition hover:border-[#55D638] hover:text-[#55D638]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <p className="mt-10 text-center text-xs tracking-wider text-[#777777]">
          SHARED BY THE ARSFAMTECH INTERNSHIP COMMUNITY
        </p>
      </div>
    </section>
  );
}

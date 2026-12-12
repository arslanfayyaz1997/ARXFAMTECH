import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Experience = {
  id: string;
  full_name: string;
  intern_id: string;
  program: string | null;
  message: string;
};

export default function ApprovedInternExperiences() {
  const [items, setItems] = useState<Experience[]>([]);

  useEffect(() => {
    let alive = true;

    const loadExperiences = async () => {
      const { data, error } = await supabase.functions.invoke(
        'intern-experiences',
        { body: { action: 'list_public' } }
      );

      if (error) {
        console.error('Could not load intern experiences:', error);
        return;
      }

      if (alive && data?.success) {
        setItems(data.experiences || []);
      }
    };

    void loadExperiences();

    return () => {
      alive = false;
    };
  }, []);

  if (!items.length) return null;

  const cards = [...items, ...items];

  return (
    <section
      id="intern-experiences"
      className="relative overflow-hidden bg-[#F3F7F2] py-24"
    >
      <div className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full bg-[#9DBA9E]/30 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-[#527653]/15 blur-[100px]" />

      <div className="relative mx-auto mb-14 max-w-3xl px-5 text-center">
        <span className="inline-block border border-[#355E3B]/20 bg-white px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#527653]">
          Real Stories · Real Experiences
        </span>

        <h2 className="mt-5 font-display text-3xl font-black text-[#24452A] sm:text-4xl md:text-5xl">
          Voices of Our Interns
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 md:text-base">
          Discover the journeys, experiences and achievements shared by
          members of the ARSFAMTECH internship community.
        </p>
      </div>

      <div className="relative">
        <div className="experience-track flex w-max items-stretch gap-7 px-4">
          {cards.map((item, index) => (
            <article
              key={`${item.id}-${index}`}
              className="experience-card group relative flex w-[310px] shrink-0 flex-col border border-white/80 bg-white/85 p-7 shadow-[0_20px_55px_rgba(36,69,42,0.12)] backdrop-blur-xl sm:w-[370px] sm:p-8"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#355E3B] via-[#91AC92] to-[#355E3B]" />

              <div className="flex items-center justify-between">
                <span className="font-serif text-6xl leading-none text-[#A8C5A8]">
                  “
                </span>
                <span className="border border-[#DCE9DC] bg-[#F3F7F2] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#355E3B]">
                  Verified Experience
                </span>
              </div>

              <p className="my-5 flex-1 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                {item.message}
              </p>

              <div className="mt-5 border-t border-[#E5EDE5] pt-5">
                <p className="font-display text-base font-extrabold text-[#24452A]">
                  {item.full_name}
                </p>

                <p className="mt-1 text-xs font-bold tracking-wide text-[#527653]">
                  {item.intern_id}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {item.program || 'ARSFAMTECH Intern'}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <p className="relative mt-10 text-center text-xs font-medium tracking-wide text-slate-500">
        Experiences shared by our internship community
      </p>

      <style>{`
        .experience-track {
          animation: experience-marquee 45s linear infinite;
          perspective: 1200px;
        }

        .experience-track:hover {
          animation-play-state: paused;
        }

        .experience-card {
          transform: perspective(1200px) rotateY(-3deg) translateZ(0);
          transition:
            transform 500ms ease,
            box-shadow 500ms ease,
            border-color 500ms ease;
        }

        .experience-card:hover {
          transform: perspective(1200px) rotateY(0deg) translateY(-12px) translateZ(35px);
          box-shadow: 0 30px 65px rgba(36,69,42,0.20);
          border-color: #91AC92;
        }

        @keyframes experience-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @media (prefers-reduced-motion: reduce) {
          .experience-track {
            animation: none;
          }
          .experience-card {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}

import React from 'react';
import { useReveal } from '../hooks/useReveal';

const PILLARS = [
  {
    num: '01.',
    title: 'Historical Accuracy',
    text: 'Every chronology, dynasty attribution, structural dimension, and UNESCO inscription is curated with careful attention to documented Indian architectural history.',
  },
  {
    num: '02.',
    title: 'Open Cultural Access',
    text: 'No accounts, paywalls, or external tracking. HERITAGE360 is designed as an uncluttered public reading room accessible instantly from any device.',
  },
  {
    num: '03.',
    title: 'Respect for Craft',
    text: 'We pair calm museum typography with measured visual plates so stone relief, proportion, and natural light remain the unmistakable focal points.',
  },
];

export const AboutSection: React.FC = () => {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id="about"
      ref={ref}
      className="bg-[#F8F4EC] py-24 text-[#1D222B] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div
          className={`grid gap-14 lg:grid-cols-12 lg:gap-16 reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          {/* Left editorial statement */}
          <div className="lg:col-span-5">
            <p className="text-[12px] font-medium tracking-[0.22em] text-[#9F4A32] uppercase">
              About HERITAGE360
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.1] text-[#0E1A2B]">
              Preserving India’s Memory Through Digital Design
            </h2>
            <div className="my-7 h-px w-24 bg-[#B88E44]" aria-hidden="true" />
            <p className="text-[15px] leading-[1.82] text-[#3E4552]">
              Built around the ethos <span className="italic font-serif text-[17px] text-[#0E1A2B]">“Explore History. Experience Heritage.”</span>,
              HERITAGE360 celebrates the remarkable diversity of Indian civilization—from quiet
              monastic basalt caves above the Waghora gorge to soaring Nagara spires and luminous
              Mughal gardens along the Yamuna.
            </p>
          </div>

          {/* Right pillars */}
          <div className="grid grid-cols-1 gap-8 border-t border-[#DFD6C5] pt-8 sm:grid-cols-3 lg:col-span-7 lg:border-t-0 lg:pt-0">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="flex flex-col border-t border-[#DFD6C5] pt-6 lg:border-t lg:border-[#B88E44]/50"
              >
                <span className="font-serif text-[1.45rem] font-medium text-[#B88E44] tabular-nums">
                  {pillar.num}
                </span>
                <h3 className="mt-3 font-serif text-[1.45rem] font-medium text-[#0E1A2B]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-[14px] leading-[1.75] text-[#5E6572]">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Centered editorial pull quote */}
        <div
          className={`mx-auto mt-20 max-w-3xl border-y border-[#DFD6C5] py-10 text-center reveal-item ${
            visible ? 'is-visible' : ''
          }`}
        >
          <blockquote className="font-serif text-[clamp(1.45rem,2.4vw,2rem)] italic font-normal leading-[1.45] text-[#0E1A2B]">
            “Architecture is the frozen music of civilization—and India’s stones still sing across
            two thousand years of craft, devotion, and geometry.”
          </blockquote>
          <p className="mt-4 text-[12px] font-medium tracking-[0.18em] text-[#9F4A32] uppercase">
            HERITAGE360 Editorial Note
          </p>
        </div>
      </div>
    </section>
  );
};

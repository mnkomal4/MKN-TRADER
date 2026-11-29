import {useState} from 'react';
import {ArrowRight, ArrowDown} from 'lucide-react';
import {motion} from 'motion/react';

interface HeroProps {
  onExploreClick: () => void;
  onQuoteClick: () => void;
}

const HERO_METRICS = [
  {value: '8 Grades', label: 'Screened & Washed Stock'},
  {value: '5T – 30T', label: 'Dedicated Tipper Fleet'},
  {value: '100%', label: 'Weighbridge Verified'},
  {value: 'Same-Day', label: 'Regional Site Dispatch'},
];

export function Hero({onExploreClick, onQuoteClick}: HeroProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden bg-[#141517] text-white"
    >
      {/* Background photographic carrier */}
      <div className="absolute inset-0">
        {!imageError ? (
          <img
            src="/src/assets/images/hero_supply_yard_1795942808666.jpg"
            alt="MKN TRADERS golden-hour sand and construction aggregate supply yard with heavy-duty tipper truck and excavator"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#23252A] via-[#181A1E] to-[#111214]" />
        )}
        {/* Measured scrims ensuring WCAG AA contrast across image highlights */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111214]/92 via-[#111214]/72 to-[#111214]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111214] via-transparent to-[#111214]/45"
        />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
          className="max-w-3xl"
        >
          {/* Regional & B2B trust kicker as unboxed text */}
          <p className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-[#EAE3D7]/90">
            <span className="text-[#E85D1A] font-semibold">MKN TRADERS</span>
            <span aria-hidden="true">·</span>
            <span>Building Strong Foundations, Delivering Quality.</span>
          </p>

          <h1
            className="font-display text-[clamp(2.35rem,4.8vw,4.35rem)] font-extrabold leading-[1.04] tracking-tight text-white"
            style={{textWrap: 'balance'}}
          >
            QUALITY MATERIALS. STRONGER FOUNDATIONS.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#EAE3D7]/90 sm:text-lg">
            Your trusted partner for premium sand and construction aggregates. Delivering quality
            materials for projects of every scale.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-md bg-[#E85D1A] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#CC4B0E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
            >
              <span>Explore Our Products</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onQuoteClick}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-md border border-white/30 bg-[#141517]/55 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:border-white/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D1A] whitespace-nowrap"
            >
              <span>Get a Quick Quote</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom 4-column industrial capability strip */}
      <div className="relative z-10 border-t border-white/12 bg-[#141517]/80 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/10 sm:grid-cols-4 sm:divide-y-0">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="px-4 py-4 sm:px-6 lg:px-8">
              <div className="font-mono text-lg font-medium text-white tabular-nums sm:text-xl">
                {item.value}
              </div>
              <div className="mt-0.5 text-xs text-white/70 sm:text-sm">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import {useState} from 'react';
import {CheckCircle2, Factory} from 'lucide-react';
import {motion} from 'motion/react';

const ABOUT_HIGHLIGHTS = [
  'Direct quarry & crusher partnerships for consistent stone strength',
  'Digital weighbridge slips provided with every single tipper load',
  'Clean moisture-controlled river sand and Zone II manufactured sand',
  'Flexible fleet sizing from 1-unit loads to multi-acre site contracts',
];

const PROOF_METRICS = [
  {figure: '0.5%', label: 'Max Moisture Tolerance Check'},
  {figure: '150+ Loads', label: 'Weekly Regional Dispatch Capacity'},
  {figure: '100%', label: 'Calibrated Weighbridge Billing'},
];

export function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="about" className="border-y border-black/8 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Photographic column */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-40px'}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6"
          >
            <div className="relative h-full min-h-[320px] overflow-hidden rounded-lg border border-black/10 bg-[#1D1F23]">
              {!imageError ? (
                <img
                  src="/src/assets/images/about_machinery_yard_1795942809395.jpg"
                  alt="Industrial wheel loader loading graded crushed aggregates into a tipper truck at the MKN TRADERS stockyard"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center text-white">
                  <Factory className="h-10 w-10 text-[#E85D1A]" aria-hidden="true" />
                  <p className="font-display text-lg font-bold">MKN TRADERS Aggregate Yard</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 to-transparent"
              />
              <div className="absolute inset-x-5 bottom-4 flex items-center justify-between text-xs text-white/90">
                <span className="font-medium">Primary Loading &amp; Weighing Depot</span>
                <span className="font-mono text-white/75 tabular-nums">Peresandra Yard</span>
              </div>
            </div>
          </motion.div>

          {/* Editorial copy & proof column */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-40px'}}
            transition={{duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="flex flex-col justify-between lg:col-span-6"
          >
            <div>
              <p className="text-sm font-semibold text-[#D94E0F]">About MKN TRADERS</p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141517] sm:text-4xl"
                style={{textWrap: 'balance'}}
              >
                The Foundation of Every Great Project.
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#3D4148]">
                MKN TRADERS is a dependable construction sand and aggregate supply partner built for
                contractors, civil engineers, concrete batching plants, and independent builders.
                From washed natural river sand and cubical M-sand to heavy roadstone aggregates,
                every load is sourced with strict attention to structural durability.
              </p>

              <p className="mt-4 text-base leading-relaxed text-[#3D4148]">
                We know construction timelines leave no room for late trucks or inconsistent grading.
                Our yard combines high-capacity stockpiles, modern loading machinery, and disciplined
                dispatch scheduling so your site receives clean, accurately measured material right on
                time.
              </p>

              <ul className="mt-6 space-y-2.5">
                {ABOUT_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#2A2D33]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D1A]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Adjacent quantitative proof bar */}
            <div className="mt-8 grid grid-cols-1 divide-y divide-black/10 rounded-lg border border-black/10 bg-[#F6F3EE] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {PROOF_METRICS.map((metric) => (
                <div key={metric.label} className="p-4">
                  <div className="font-mono text-xl font-medium text-[#141517] tabular-nums">
                    {metric.figure}
                  </div>
                  <div className="mt-1 text-xs leading-snug text-[#5A5E66]">{metric.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

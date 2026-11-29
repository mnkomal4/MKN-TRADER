import {motion} from 'motion/react';
import {SUPPLY_STEPS} from '../data/materials';

export function SupplyProcessSection() {
  return (
    <section id="process" className="bg-[#141517] py-20 text-white lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#E85D1A]">Our Supply Process</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
              style={{textWrap: 'balance'}}
            >
              From Yard Selection to Site Unloading in Four Clear Steps
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/70">
            Streamlined dispatch built for contractors and site engineers—confirm pricing, load
            capacity, and delivery window without unnecessary paperwork.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Desktop horizontal connecting line */}
          <div
            aria-hidden="true"
            className="absolute top-6 right-12 left-12 hidden h-px bg-white/15 lg:block"
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {SUPPLY_STEPS.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-40px'}}
                transition={{
                  duration: 0.4,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative flex flex-col rounded-lg border border-white/10 bg-[#1D1F23] p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#E85D1A]/50 bg-[#141517] font-mono text-base font-medium text-[#E85D1A] tabular-nums">
                    {step.number}
                  </span>
                  <span className="h-px flex-1 bg-white/10 lg:hidden" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-white">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

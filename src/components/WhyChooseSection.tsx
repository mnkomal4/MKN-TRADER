import {
  ShieldCheck,
  BadgeIndianRupee,
  Clock,
  Truck,
  ClipboardCheck,
  Handshake,
} from 'lucide-react';
import {motion} from 'motion/react';
import {WHY_CHOOSE_ITEMS} from '../data/materials';

const ICONS = {
  quality: ShieldCheck,
  pricing: BadgeIndianRupee,
  delivery: Clock,
  bulk: Truck,
  service: ClipboardCheck,
  satisfaction: Handshake,
} as const;

export function WhyChooseSection() {
  return (
    <section id="why-us" className="bg-[#EAE3D7]/60 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#D94E0F]">Why Choose MKN TRADERS</p>
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141517] sm:text-4xl"
            style={{textWrap: 'balance'}}
          >
            Built Around Site Reliability &amp; Honest Supply
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#5A5E66]">
            Six operational standards that protect your structural quality, budget predictability, and
            construction schedule on every order.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_ITEMS.map((item, idx) => {
            const Icon = ICONS[item.id as keyof typeof ICONS];
            return (
              <motion.div
                key={item.id}
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-40px'}}
                transition={{
                  duration: 0.35,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col justify-between rounded-lg border border-black/10 bg-white p-6 transition-colors duration-150 hover:border-black/20"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#F6F3EE] text-[#E85D1A]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs text-[#5A5E66] tabular-nums">
                      {item.metric}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-[#141517]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A5E66]">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

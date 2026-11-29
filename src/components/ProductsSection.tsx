import {useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {motion} from 'motion/react';
import {PRODUCTS, type ProductItem} from '../data/materials';
import {MaterialVisual} from './MaterialVisual';

interface ProductsSectionProps {
  onEnquireProduct: (productName: string) => void;
}

type FilterCategory = 'all' | ProductItem['category'];

const FILTER_OPTIONS: {id: FilterCategory; label: string}[] = [
  {id: 'all', label: 'All Materials'},
  {id: 'sand', label: 'Sand & Plaster'},
  {id: 'aggregates', label: 'Crushed Aggregates'},
  {id: 'subbase', label: 'Sub-Base & Dust'},
];

export function ProductsSection({onEnquireProduct}: ProductsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');

  const filteredProducts =
    activeFilter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((item) => item.category === activeFilter);

  return (
    <section id="products" className="bg-[#F6F3EE] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-black/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#D94E0F]">Our Material Range</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141517] sm:text-4xl"
              style={{textWrap: 'balance'}}
            >
              Graded Sand &amp; Construction Aggregates
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5A5E66]">
              Supplied directly from screened stockyards in loose tipper loads and bulk project
              schedules. Select any grade below to pre-fill an instant quote.
            </p>
          </div>

          {/* Interactive category filter segmented buttons */}
          <div
            role="tablist"
            aria-label="Filter materials by category"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#EAE3D7] p-1.5 self-start lg:self-auto"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(option.id)}
                  className={`min-h-[40px] shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E85D1A] sm:text-sm ${
                    isActive
                      ? 'bg-[#141517] text-white shadow-xs'
                      : 'text-[#3F434A] hover:text-[#141517]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <motion.article
              key={product.id}
              initial={{opacity: 0, y: 14}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, margin: '-40px'}}
              transition={{
                duration: 0.35,
                delay: Math.min(index * 0.04, 0.2),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-lg border border-black/10 bg-white transition-shadow duration-200 hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#1D1F23]">
                <MaterialVisual product={product} />
              </div>

              <div className="flex flex-1 flex-col p-5">
                {/* Unboxed metadata line */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A5E66]">
                  <span className="font-medium text-[#34383F]">{product.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{product.sieveGrade}</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#141517]">
                  {product.name}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5A5E66]">
                  {product.shortDescription}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-black/8 pt-4">
                  <span className="font-mono text-xs font-medium text-[#5A5E66] tabular-nums">
                    {product.unitMeasure}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnquireProduct(product.name)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md bg-[#141517] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#E85D1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D1A] whitespace-nowrap"
                  >
                    <span>Enquire Now</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

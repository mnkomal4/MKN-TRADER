import {useEffect, useState} from 'react';
import {Maximize2, X, Camera} from 'lucide-react';
import {motion} from 'motion/react';
import {GALLERY_ITEMS, type GalleryItem} from '../data/materials';

type GalleryFilter = 'all' | GalleryItem['category'];

const GALLERY_FILTERS: {id: GalleryFilter; label: string}[] = [
  {id: 'all', label: 'All Operations'},
  {id: 'stockyards', label: 'Stockyards'},
  {id: 'aggregates', label: 'Aggregates'},
  {id: 'fleet', label: 'Fleet & Loading'},
];

export function GallerySection() {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  const visibleItems =
    filter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  return (
    <section id="gallery" className="bg-[#F6F3EE] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-black/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#D94E0F]">Project &amp; Yard Gallery</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141517] sm:text-4xl"
              style={{textWrap: 'balance'}}
            >
              Stockyards, Aggregates &amp; Dispatch Fleet
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5A5E66]">
              Inside our daily loading operations, graded sand bays, heavy tipper fleet, and bulk
              crushed stone reserves.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery images"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#EAE3D7] p-1.5 self-start lg:self-auto"
          >
            {GALLERY_FILTERS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[40px] shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E85D1A] sm:text-sm ${
                    active
                      ? 'bg-[#141517] text-white'
                      : 'text-[#3F434A] hover:text-[#141517]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Masonry column layout */}
        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {visibleItems.map((item, idx) => (
            <motion.figure
              key={item.id}
              initial={{opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, margin: '-40px'}}
              transition={{
                duration: 0.35,
                delay: Math.min(idx * 0.05, 0.2),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group break-inside-avoid overflow-hidden rounded-lg border border-black/10 bg-white"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D1A]"
                aria-label={`Inspect ${item.title}`}
              >
                <div className={`w-full overflow-hidden bg-[#1D1F23] ${item.aspectClass}`}>
                  {!failedImages[item.id] ? (
                    <img
                      src={item.image}
                      alt={item.caption}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({...prev, [item.id]: true}))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-white/80">
                      <Camera className="h-7 w-7 text-[#E85D1A]" aria-hidden="true" />
                      <span className="text-xs font-medium">{item.title}</span>
                    </div>
                  )}
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-md bg-[#141517]/75 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                >
                  <Maximize2 className="h-4 w-4" />
                </div>
              </button>

              <figcaption className="p-4">
                <div className="text-xs font-medium text-[#D94E0F]">{item.categoryLabel}</div>
                <h3 className="mt-1 font-display text-base font-bold text-[#141517]">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#5A5E66]">{item.caption}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>

      {/* Lightbox modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111214]/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-lg border border-white/15 bg-[#141517] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <p className="text-xs font-medium text-[#E85D1A]">{selectedItem.categoryLabel}</p>
                <h3 className="font-display text-lg font-bold">{selectedItem.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close image preview"
                onClick={() => setSelectedItem(null)}
                className="flex h-11 w-11 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#E85D1A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[72vh] overflow-hidden bg-black">
              <img
                src={selectedItem.image}
                alt={selectedItem.caption}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[72vh] w-full object-contain"
              />
            </div>
            <div className="border-t border-white/10 px-5 py-3.5 text-sm text-white/80">
              {selectedItem.caption}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

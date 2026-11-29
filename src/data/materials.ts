export interface ProductItem {
  id: string;
  name: string;
  category: 'sand' | 'aggregates' | 'subbase';
  categoryLabel: string;
  sieveGrade: string;
  unitMeasure: string;
  shortDescription: string;
  image?: string;
  imageAlt: string;
  specimenType?: 'p-sand' | '40mm' | 'stone-dust' | 'construction-agg';
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: 'stockyards' | 'aggregates' | 'fleet';
  categoryLabel: string;
  image: string;
  aspectClass: string;
}

export const BUSINESS_CONTACT = {
  brandName: 'MKN TRADERS',
  tagline: 'Building Strong Foundations, Delivering Quality.',
  phoneDisplay: '+91 82965 64256',
  phoneHref: 'tel:+918296564256',
  whatsappNumber: '918296564256',
  email: 'mnkomal4@gmail.com',
  yardLocation: 'Peresandra, Chickballapur Taluk',
  dispatchHours: 'Mon – Sat · 6:00 AM – 8:00 PM',
};

export function buildWhatsAppUrl(customMessage?: string): string {
  const defaultMsg =
    'Hello MKN TRADERS, I would like to request a quote for sand and construction aggregates.';
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${BUSINESS_CONTACT.whatsappNumber}?text=${text}`;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'river-sand',
    name: 'River Sand',
    category: 'sand',
    categoryLabel: 'Natural Silica Sand',
    sieveGrade: '0 – 4.75 mm',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'Double-washed natural silica river sand free from silt and organic clay. Ideal for high-strength RCC slabs, brickwork, and smooth concrete finishes.',
    image: '/src/assets/images/prod_river_sand_1795942809043.jpg',
    imageAlt: 'Sunlit mound of washed golden-beige natural river sand at the MKN TRADERS yard',
  },
  {
    id: 'm-sand',
    name: 'M-Sand (Manufactured Sand)',
    category: 'sand',
    categoryLabel: 'Crushed Granite Sand',
    sieveGrade: '0 – 4.75 mm · Zone II',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'VSI-crushed cubical granite sand engineered for superior concrete workability, consistent gradation, and zero silt loss across structural builds.',
    image: '/src/assets/images/prod_msand_1795942809672.jpg',
    imageAlt: 'Stockpile of uniform grey crushed M-Sand manufactured sand with angular mineral grains',
  },
  {
    id: 'p-sand',
    name: 'P-Sand (Plastering Sand)',
    category: 'sand',
    categoryLabel: 'Fine Graded Sand',
    sieveGrade: '0 – 2.36 mm · Zone III',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'Finely screened, washed plastering sand designed for crack-free internal and external wall plastering, tile bedding, and smooth mortar coats.',
    imageAlt: 'Fine graded P-Sand plastering sand specimen plate showing 0 to 2.36 mm grain profile',
    specimenType: 'p-sand',
  },
  {
    id: '20mm-aggregates',
    name: '20mm Aggregates',
    category: 'aggregates',
    categoryLabel: 'Structural Concrete Metal',
    sieveGrade: '16 – 20 mm',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'Clean, sharp-edged blue granite 20mm crushed stone chips for columns, beams, foundations, and ready-mix concrete batching.',
    image: '/src/assets/images/prod_aggregates_20mm_1795942811060.jpg',
    imageAlt: 'Washed 20mm angular charcoal-grey granite crushed aggregates piled at the depot',
  },
  {
    id: '40mm-aggregates',
    name: '40mm Aggregates',
    category: 'aggregates',
    categoryLabel: 'Heavy Foundation Metal',
    sieveGrade: '25 – 40 mm',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'Heavy-duty crushed stone ballast for mass concrete foundations, road sub-base compaction, drainage trenches, and industrial flooring beds.',
    imageAlt: 'Heavy 40mm crushed granite aggregate specimen plate showing 25 to 40 mm rock gradation',
    specimenType: '40mm',
  },
  {
    id: 'jelly-stones',
    name: 'Jelly Stones',
    category: 'aggregates',
    categoryLabel: 'Graded Crushed Granite',
    sieveGrade: '12 mm & 40 mm Grades',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'High-density crushed jelly stones sorted for interlock paving, precast concrete elements, septic soak pits, and heavy civil structural work.',
    image: '/src/assets/images/prod_jelly_stones_1795942810100.jpg',
    imageAlt: 'Coarse crushed jelly stones and roadstone granite boulders in an aggregate yard',
  },
  {
    id: 'stone-dust',
    name: 'Stone Dust',
    category: 'subbase',
    categoryLabel: 'Quarry Dust & Filler',
    sieveGrade: '0 – 150 µm Fines',
    unitMeasure: 'Per Ton / CFT',
    shortDescription:
      'Compaction-ready granite quarry dust suited for paver block bedding, hollow block manufacturing, floor leveling, and sub-base stabilization.',
    imageAlt: 'Compacted granite stone dust specimen plate illustrating sub-millimeter mineral fines',
    specimenType: 'stone-dust',
  },
  {
    id: 'construction-aggregates',
    name: 'Construction Aggregates',
    category: 'subbase',
    categoryLabel: 'Custom Blended GSB / WMM',
    sieveGrade: 'Multi-Sieve Engineered Blend',
    unitMeasure: 'Bulk Tipper Loads',
    shortDescription:
      'Project-specific Granular Sub-Base (GSB), Wet Mix Macadam (WMM), and blended aggregates proportioned for highways, layouts, and commercial slabs.',
    imageAlt: 'Engineered multi-layer construction aggregate blend cross-section for civil infrastructure',
    specimenType: 'construction-agg',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'yard-golden-hour',
    title: 'Primary Stockyard & Dispatch',
    caption: 'Conical stockpiles of river sand and crushed aggregates with active excavator loading.',
    category: 'stockyards',
    categoryLabel: 'Stockyards',
    image: '/src/assets/images/hero_supply_yard_1795942808666.jpg',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'wheel-loader-tipper',
    title: 'Wheel Loader & Tipper Fleet',
    caption: 'Heavy front-end loader transferring washed 20mm aggregates into high-capacity tippers.',
    category: 'fleet',
    categoryLabel: 'Fleet & Loading',
    image: '/src/assets/images/about_machinery_yard_1795942809395.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'river-sand-bay',
    title: 'Washed River Sand Bay',
    caption: 'Screened silica river sand stockpiled on drained concrete pads for moisture consistency.',
    category: 'stockyards',
    categoryLabel: 'Stockyards',
    image: '/src/assets/images/prod_river_sand_1795942809043.jpg',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'msand-screening',
    title: 'M-Sand Crushing & Screening',
    caption: 'High-volume manufactured sand piles graded to Zone II concrete specifications.',
    category: 'aggregates',
    categoryLabel: 'Aggregates',
    image: '/src/assets/images/prod_msand_1795942809672.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: '20mm-granite-pile',
    title: '20mm Structural Aggregate',
    caption: 'Angular blue-grey granite chips ready for batching plants and commercial foundations.',
    category: 'aggregates',
    categoryLabel: 'Aggregates',
    image: '/src/assets/images/prod_aggregates_20mm_1795942811060.jpg',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'coarse-jelly-excavator',
    title: 'Coarse Jelly & Roadstone Yard',
    caption: 'Heavy crushed boulders and 40mm jelly stones staged for bulk infrastructure haulage.',
    category: 'fleet',
    categoryLabel: 'Fleet & Loading',
    image: '/src/assets/images/prod_jelly_stones_1795942810100.jpg',
    aspectClass: 'aspect-[16/11]',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    id: 'quality',
    title: 'Quality Materials',
    description:
      'Every batch of river sand, M-sand, and crushed granite is screened, washed, and checked for zero silt or clay contamination.',
    metric: 'Sieve-Tested Stock',
  },
  {
    id: 'pricing',
    title: 'Competitive Pricing',
    description:
      'Direct quarry sourcing and dedicated yard logistics eliminate middleman markups, keeping per-ton rates transparent and fair.',
    metric: 'Direct Yard Rates',
  },
  {
    id: 'delivery',
    title: 'Timely Delivery',
    description:
      'Scheduled tipper dispatches aligned to your pouring and masonry timelines so site crews never stand idle waiting for material.',
    metric: 'On-Schedule Fleet',
  },
  {
    id: 'bulk',
    title: 'Bulk Supply Available',
    description:
      'High-volume yard reserves fulfill single residential builds as easily as multi-thousand-ton commercial and road contracts.',
    metric: '5T – 30T Tippers',
  },
  {
    id: 'service',
    title: 'Reliable Service',
    description:
      'Calibrated weighbridge slips accompany every load, backed by responsive dispatch coordinators from order to unloading.',
    metric: 'Weighbridge Verified',
  },
  {
    id: 'satisfaction',
    title: 'Customer Satisfaction',
    description:
      'Long-standing relationships with contractors, builders, and homeowners built on honest volume measurement and consistent grade.',
    metric: 'Repeat Builder Trust',
  },
];

export const SUPPLY_STEPS = [
  {
    number: '01',
    title: 'Choose Your Material',
    description:
      'Select river sand, M-sand, P-sand, 20mm/40mm aggregates, jelly stones, or stone dust tailored to your structural stage.',
  },
  {
    number: '02',
    title: 'Request Your Quote',
    description:
      'Share your required quantity and site location via our quick order form or WhatsApp for immediate transparent pricing.',
  },
  {
    number: '03',
    title: 'Confirm Your Order',
    description:
      'Lock in your preferred delivery slot and tipper capacity with a single confirmation—no complex paperwork delays.',
  },
  {
    number: '04',
    title: 'Get Your Delivery',
    description:
      'Weighbridge-checked materials arrive directly at your construction site on schedule, unloaded cleanly where you need them.',
  },
];

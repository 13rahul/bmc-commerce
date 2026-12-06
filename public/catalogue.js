/* Beard Man Company catalogue (pre-launch data).
   Mirrors the planned Shopify product model: one record per product, variants as colourways.
   Nothing here is invented commercial data: no prices, stock, fabric, ingredients or sizes until confirmed.
   status: 'draft' | 'coming-soon' | 'available' | 'sold-out' | 'archived'. Only 'available' can be bought. */

const P = 'assets/hq/';

export const collections = {
  'liquid-metal':       { no: '01', name: 'Liquid Metal',       palette: ['#0f1010', '#c9ccd1', '#5d6168'], line: 'Fluid chrome, sculptural metal, abstract reflections.' },
  'cosmic-orbit':       { no: '02', name: 'Cosmic Orbit',       palette: ['#0b1424', '#9aa1ab', '#F47721'], line: 'Planets, orbital systems, celestial geometry.' },
  'elemental-terrain':  { no: '03', name: 'Elemental Terrain',  palette: ['#1b1d1c', '#b9b1a1', '#6c7a62'], line: 'Mountains, geology, mineral textures, contour lines.' },
  'velocity':           { no: '04', name: 'Velocity',           palette: ['#121212', '#c8202a', '#F47721'], line: 'Motion, speed, racing-inspired geometry.' },
  'desert-nomad':       { no: '05', name: 'Desert Nomad',       palette: ['#c9a27a', '#9a4a2a', '#2a1d16'], line: 'Sand formations, sculptural dunes, erosion textures.' },
  'arctic-expedition':  { no: '06', name: 'Arctic Expedition',  palette: ['#eef3f6', '#7fa3c2', '#0e1a2c'], line: 'Snow, glaciers, ice formations.' },
  'nature-abstract':    { no: '07', name: 'Nature Abstract',    palette: ['#24402f', '#55613f', '#bdb6a6'], line: 'Organic geometry, foliage, abstract natural forms.' },
  'geometric-mineral':  { no: '08', name: 'Geometric Mineral',  palette: ['#2b2c2e', '#c7c9cc', '#b06a3a'], line: 'Crystal structures, faceted geometry, metallic-inspired patterns.' },
  'aurora':             { no: '09', name: 'Aurora',             palette: ['#5b2b9c', '#2fd0e0', '#1e3fd8'], line: 'Atmospheric colour, flowing light, abstract waves.' },
  'the-road-series':    { no: '10', name: 'The Road Series',    palette: ['#111', '#F47721', '#e9e3d6'], line: 'Travel storytelling, route graphics, technical motion and riding culture.' },
  'grooming':           { no: 'G',  name: 'The Grooming Ritual', palette: ['#F47721', '#111', '#efe6d6'], line: 'Everyday essentials. A different attitude.' },
  'everyday-carry':     { no: 'A',  name: 'Everyday Carry',     palette: ['#20382C', '#111', '#F4F0E6'], line: 'Bottles, mugs, caps and travel gear.' },
};

const tee = (o) => ({ category: 'streetwear', type: 'Oversized T-Shirt', status: 'coming-soon', concept: true, ...o });
const sw = (name, hex, img = null) => ({ name, hex, img, ready: !!img });

export const products = [
  // 01 Liquid Metal
  tee({ id: 'liquid-metal-tee', sku: 'BMC-LM-001', name: 'Liquid Metal Oversized Tee', collection: 'liquid-metal', featured: true,
    front: P + 'lm-front.webp', back: P + 'lm-back.webp', alt: 'Black oversized tee with flowing chrome ribbons and a ringed planet',
    colourways: [sw('Chrome Black', '#0f1010', P + 'lm-front.webp'), sw('Bone White', '#e9e3d6'), sw('Deep Burgundy', '#4a1420')] }),
  tee({ id: 'liquid-metal-flow', sku: 'BMC-LM-002', name: 'Liquid Metal Flow Tee', collection: 'liquid-metal',
    front: P + 'lmflow.webp', alt: 'Black tee with molten chrome running from shoulder to hem',
    colourways: [sw('Chrome Black', '#0f1010', P + 'lmflow.webp')] }),
  // 02 Cosmic Orbit / Aurora / Geometric Mineral
  tee({ id: 'cosmic-drive', sku: 'BMC-CO-001', name: 'Cosmic Drive Oversized Tee', collection: 'cosmic-orbit', featured: true,
    front: P + 'cosmicdrive-f.webp', back: P + 'cosmicdrive-b.webp', alt: 'Black oversized tee with a lunar surface, orbit lines and faceted sleeves',
    colourways: [sw('Midnight', '#0d0d10', P + 'cosmicdrive-f.webp'), sw('Lunar Grey', '#8d9096')] }),
  tee({ id: 'cosmic-orbit-tee', sku: 'BMC-CO-002', name: 'Cosmic Orbit Tee', collection: 'cosmic-orbit',
    front: P + 'cosmic-mid.webp', alt: 'Deep navy tee with a moon, target orbit and orange flare',
    colourways: [sw('Deep Space Navy', '#141b2c', P + 'cosmic-mid.webp')] }),
  tee({ id: 'geometric-mineral', sku: 'BMC-GM-001', name: 'Geometric Mineral Tee', collection: 'geometric-mineral', featured: true,
    front: P + 'mineral-f.webp', back: P + 'mineral-b.webp', alt: 'Washed graphite tee with quartz crystals, peaks and copper veins',
    colourways: [sw('Graphite', '#2b2c2e', P + 'mineral-f.webp'), sw('Quartz', '#d9d6d0'), sw('Copper', '#9a5a32')] }),
  tee({ id: 'aurora-tee', sku: 'BMC-AU-001', name: 'Aurora Tee', collection: 'aurora',
    front: P + 'aurora-art.webp', artOnly: true, alt: 'Aurora design direction: violet and cyan light in deep space',
    colourways: [sw('Northern Lights', '#1fb3a8'), sw('Violet Night', '#3b1f6e'), sw('Glacier Glow', '#9fd6f0')] }),
  // 03 Elemental Terrain
  tee({ id: 'elemental-terrain', sku: 'BMC-ET-001', name: 'Elemental Terrain Oversized Tee', collection: 'elemental-terrain', featured: true,
    front: P + 'terrain-f.webp', back: P + 'terrain-b.webp', alt: 'Black tee with silver rock strata, copper veins, a pale moon and contour lines',
    colourways: [sw('Ember Black', '#141414', P + 'terrain-ember.webp'), sw('Glacier White', '#efeeea'), sw('Sage', '#5d6650', P + 'terrain-sage.webp'), sw('Midnight Blue', '#22314c', P + 'terrain-midnight.webp')] }),
  tee({ id: 'elemental-peak', sku: 'BMC-ET-002', name: 'Elemental Peak Tee', collection: 'elemental-terrain',
    front: P + 'elemental.webp', alt: 'Stone tee with a snow-capped peak and contour lines across the chest',
    colourways: [sw('Stone', '#e6ddcc', P + 'elemental.webp')] }),
  // 04 Velocity
  tee({ id: 'velocity-tee', sku: 'BMC-VE-001', name: 'Velocity Tee', collection: 'velocity',
    front: P + 'velocity.webp', alt: 'Black tee with orange and white speed blades and a checker sleeve',
    colourways: [sw('Carbon Black', '#111', P + 'velocity.webp'), sw('Racing Red', '#b3202a'), sw('Electric Orange', '#F47721')] }),
  tee({ id: 'racing-tee', sku: 'BMC-VE-002', name: 'Racing Tee', collection: 'velocity', type: 'Relaxed Fit T-Shirt',
    front: P + 'racing.webp', pair: true, alt: 'Front and back: black racing tee with checker shoulders and orange piping, and a helmet on the back',
    colourways: [sw('Carbon Black', '#111', P + 'racing.webp')] }),
  // 05 Desert Nomad
  tee({ id: 'desert-nomad', sku: 'BMC-DN-001', name: 'Desert Nomad Tee', collection: 'desert-nomad', featured: true,
    front: P + 'desert.webp', alt: 'Sand tee with sculpted dunes and a copper sun',
    colourways: [sw('Sandstone', '#d8c2a0', P + 'desert.webp'), sw('Burnt Clay', '#9a4a2a'), sw('Dune Black', '#1d1915')] }),
  tee({ id: 'dune-rider', sku: 'BMC-DN-002', name: 'Dune Rider Tee', collection: 'desert-nomad', type: 'Relaxed Fit T-Shirt',
    front: P + 'dunes.webp', pair: true, alt: 'Front and back: sand tee with orange dunes at the hem, and a rider cresting a dune on the back',
    colourways: [sw('Sandstone', '#cdb08a', P + 'dunes.webp')] }),
  // 06 Arctic Expedition
  tee({ id: 'arctic-expedition', sku: 'BMC-AE-001', name: 'Arctic Expedition Tee', collection: 'arctic-expedition', featured: true,
    front: P + 'arctic.webp', alt: 'Ice white and navy tee with a glacier face and an orange zip detail',
    colourways: [sw('Polar Blue', '#1e2b45', P + 'arctic.webp'), sw('Ice White', '#f1f4f6'), sw('Midnight Black', '#0e1116')] }),
  tee({ id: 'winter-trail', sku: 'BMC-AE-002', name: 'Winter Trail Tee', collection: 'arctic-expedition', type: 'Relaxed Fit T-Shirt',
    front: P + 'winter.webp', pair: true, alt: 'Front and back: navy tee with snowy pines, and a rider on a winter road',
    colourways: [sw('Midnight Navy', '#1b2540', P + 'winter.webp')] }),
  // 07 Nature Abstract
  tee({ id: 'nature-abstract', sku: 'BMC-NA-001', name: 'Nature Abstract Tee', collection: 'nature-abstract', featured: true,
    front: P + 'natural.webp', pair: true, alt: 'Front and back: stone tee with pine silhouettes and misty ridges, and an orange sun on the back',
    colourways: [sw('Stone', '#e6ddcc', P + 'natural.webp'), sw('Forest', '#24402f'), sw('Moss', '#55613f')] }),
  // 10 The Road Series
  tee({ id: 'speedometer', sku: 'BMC-RS-001', name: 'Speedometer: Motion Edition', collection: 'the-road-series', type: 'Relaxed Fit T-Shirt', featured: true,
    front: P + 'speedo.webp', pair: true, alt: 'Front and back: black tee with orange shoulder stripes, and a speedometer dial on the back',
    colourways: [sw('Carbon Black', '#111', P + 'speedo.webp')] }),
  tee({ id: 'handlebar', sku: 'BMC-RS-002', name: 'Handlebar: Rider Edition', collection: 'the-road-series', type: 'Relaxed Fit T-Shirt',
    front: P + 'handlebar.webp', pair: true, alt: 'Front and back: bone tee with a handlebar across the chest, and a headlamp on the back',
    colourways: [sw('Bone', '#e9e3d6', P + 'handlebar.webp')] }),
  tee({ id: 'bangalore-to-ladakh', sku: 'BMC-RS-003', name: 'Bangalore to Ladakh: Expedition Edition', collection: 'the-road-series', type: 'Relaxed Fit T-Shirt',
    front: P + 'route.webp', pair: true, alt: 'Front and back: rust tee with contour lines, and a Bangalore to Ladakh route on the back',
    routeNote: 'Route artwork is illustrative and must be checked against a real map before production.',
    colourways: [sw('Rust', '#8e3a22', P + 'route.webp')] }),
  tee({ id: 'south-india-circuit', sku: 'BMC-RS-004', name: 'South India Circuit: Explorer Edition', collection: 'the-road-series',
    front: null, alt: 'Artwork in development', colourways: [] }),

  // Grooming (concept sizes from the brief, provisional)
  { id: 'beard-wash', sku: 'BMC-GR-001', name: 'Daily Beard Wash', category: 'beard-care', type: 'Beard Wash', collection: 'grooming', status: 'coming-soon', concept: true, featured: true,
    front: P + 'wash.webp', alt: 'Orange pump bottle of Beard Wash with a black pump', size: '250 ml', copy: 'A cleaner start to your daily ritual.', h: 1 },
  { id: 'beard-oil', sku: 'BMC-GR-002', name: 'Daily Beard Oil', category: 'beard-care', type: 'Beard Oil', collection: 'grooming', status: 'coming-soon', concept: true, featured: true,
    front: P + 'oil.webp', alt: 'Amber dropper bottle of Beard Oil with an orange label', size: '30 ml', copy: 'Your beard’s daily essential.', h: .78 },
  { id: 'beard-balm', sku: 'BMC-GR-003', name: 'Beard Balm', category: 'beard-care', type: 'Beard Balm', collection: 'grooming', status: 'coming-soon', concept: true,
    front: P + 'balm.webp', alt: 'Round black and orange tin of Beard Balm', size: '50 g', copy: 'Shape your everyday look.', h: .5 },
  { id: 'beard-softener', sku: 'BMC-GR-004', name: 'Beard Softener', category: 'beard-care', type: 'Beard Softener', collection: 'grooming', status: 'coming-soon', concept: true,
    front: P + 'softener.webp', alt: 'Cream squeeze tube of Beard Softener with a black cap', size: '100 ml', copy: 'Make every day feel smoother.', h: .86 },
  { id: 'styling-wax', sku: 'BMC-GR-005', name: 'Styling Wax', category: 'beard-care', type: 'Styling Wax', collection: 'grooming', status: 'coming-soon', concept: true,
    front: P + 'wax.webp', alt: 'Orange jar of Styling Wax with a black lid', size: '50 g', copy: 'Style with intention.', h: .42 },
  { id: 'complete-ritual', sku: 'BMC-GR-006', name: 'The Complete Ritual', category: 'beard-care', type: 'Kit', collection: 'grooming', status: 'coming-soon', concept: true, featured: true,
    front: P + 'ritual-lineup.webp', scene: true, alt: 'The grooming range in front of an orange presentation box', copy: 'A curated grooming collection in a premium box.' },
  { id: 'everyday-travel-kit', sku: 'BMC-GR-007', name: 'The Everyday Travel Kit', category: 'beard-care', type: 'Kit', collection: 'grooming', status: 'coming-soon', concept: true,
    front: P + 'roll.webp', alt: 'Orange canvas roll pouch with black straps and the B emblem', copy: 'Compact grooming essentials in a reusable pouch.' },
  { id: 'road-kit', sku: 'BMC-GR-008', name: 'The Road Kit', category: 'beard-care', type: 'Kit', collection: 'grooming', status: 'coming-soon', concept: true,
    front: P + 'roadkit.webp', alt: 'Open zip case holding a comb, two bottles, scissors, a brush and a towel', copy: 'A rugged, organized grooming case designed around travel convenience.' },

  // Everyday carry and road essentials
  ...[
    ['trail-bottle-black', 'BMC Trail Bottle: Matte Black', 'Water Bottle', 'bottle-black'],
    ['trail-bottle-forest', 'BMC Trail Bottle: Forest', 'Water Bottle', 'bottle-forest'],
    ['trail-bottle-steel', 'BMC Trail Bottle: Brushed Steel', 'Water Bottle', 'bottle-steel'],
    ['thermal-mug-black', 'BMC Thermal Mug: Black', 'Mug', 'mug-black'],
    ['explorer-mug-ivory', 'BMC Explorer Mug: Ivory', 'Mug', 'mug-ivory'],
    ['terrain-gaiter', 'BMC Terrain Neck Gaiter', 'Neck Gaiter', 'gaiter-terrain'],
    ['midnight-gaiter', 'BMC Midnight Neck Gaiter', 'Neck Gaiter', 'gaiter-midnight'],
    ['racing-gaiter', 'BMC Racing Neck Gaiter', 'Neck Gaiter', 'gaiter-racing'],
    ['signature-cap', 'BMC Signature Cap', 'Cap', 'cap'],
    ['canvas-tote', 'BMC Canvas Tote: Terrain', 'Bag', 'tote'],
    ['signature-keychain', 'BMC Signature Keychain', 'Keychain', 'keychain'],
  ].map(([id, name, type, img], i) => ({ id, sku: `BMC-AC-${String(i + 1).padStart(3, '0')}`, name, type, category: 'accessories', collection: 'everyday-carry', status: 'coming-soon', concept: true, front: P + img + '.webp', alt: name.replace('BMC ', '') })),
];

export const byId = Object.fromEntries(products.map(p => [p.id, p]));
export const inCollection = (c) => products.filter(p => p.collection === c);
export const canBuy = (p) => p.status === 'available';
export const statusLabel = { draft: 'In development', 'coming-soon': 'Coming soon', available: 'Available', 'sold-out': 'Sold out', archived: 'Archived' };

export const journal = [
  { slug: 'more-than-a-beard', cat: 'Behind the Brand', title: 'More Than a Beard: The Story Behind the Brand', dek: 'Why a grooming company makes T-shirts, bottles and travel kits, and why that was always the point.', img: P + 'ritual-lineup.webp' },
  { slug: 'beyond-the-ordinary', cat: 'Design Notes', title: 'Why We Design Beyond the Ordinary', dek: 'Chrome, contour lines and planets: how each collection starts as a world before it becomes a print.', img: P + 'mineral-art.webp' },
  { slug: 'everyday-grooming-ritual', cat: 'The Grooming Journal', title: 'A Better Everyday Grooming Ritual', dek: 'Wash, oil, balm, shape. A simple order of operations for a beard that looks looked-after.', img: P + 'oil.webp' },
  { slug: 'art-of-oversized', cat: 'Culture & Everyday Life', title: 'The Art of Oversized Streetwear', dek: 'Dropped shoulders, boxy cuts and prints that travel round the body: what makes an oversized tee work.', img: P + 'cosmicdrive-b.webp' },
  { slug: 'travel-grooming-kit', cat: 'The Open Road', title: 'What Makes a Great Travel Grooming Kit?', dek: 'Fewer things, better organised, nothing that leaks. A checklist for the road.', img: P + 'roadkit.webp' },
  { slug: 'city-to-mountain', cat: 'Places & People', title: 'From City Streets to Mountain Roads', dek: 'Planning a long ride out of Bangalore: what to pack, and what to leave behind.', img: P + 'route.webp' },
];

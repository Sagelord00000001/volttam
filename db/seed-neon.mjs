// Seed Neon database with initial data
// Run: node db/seed-neon.mjs
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

// Properties
const properties = [
  {
    slug: 'voltte-residence',
    name: 'Voltte Residence',
    status: 'SELLING',
    status_label: 'NOW SELLING',
    status_color: 'gold',
    location: 'Ajah, Lagos',
    price: 'From ₦80,000,000',
    price_short: 'From ₦80M',
    beds: 3,
    baths: null,
    area: null,
    img: '/assets/building-hero.jpg',
    img_pos: 'center 30%',
    description: "3 and 4-bedroom terrace duplexes beside Lekki Gardens Phase 4, Ajah, Lekki-Epe Expressway. Governor's Consent secured. Choose a 3-bedroom at ₦80M or 4-bedroom at ₦90M — flexible payment plan available with an initial deposit of just ₦20M.",
    overlay: null,
    features: JSON.stringify(["Governor's Consent","Secure Environment","Modern Architecture","Excellent Road Network","High Capital Appreciation","Flexible Payment Plan (up to 6 months)"]),
    gallery: JSON.stringify(["/assets/building-hero.jpg","/assets/building-2.png","/assets/building-3.png"]),
    published: true,
  },
  {
    slug: 'cove-terraces',
    name: 'Cove Terraces',
    status: 'SELLING',
    status_label: 'NOW SELLING',
    status_color: 'gold',
    location: 'Ikoyi, Lagos',
    price: '₦620,000,000',
    price_short: '₦620M',
    beds: 4,
    baths: 5,
    area: null,
    img: '/assets/building-3.png',
    img_pos: 'center 18%',
    description: 'Exclusive terraces in the heart of Ikoyi, finished to the highest Volttam standard. Designed for those who expect the very best.',
    overlay: null,
    features: JSON.stringify(["Prime Ikoyi location","Exclusive terrace layout","Premium Volttam finish","24/7 security","Swimming pool"]),
    gallery: JSON.stringify(["/assets/building-3.png","/assets/building-hero.jpg","/assets/building-2.png"]),
    published: true,
  },
  {
    slug: 'aurora-heights',
    name: 'Aurora Heights',
    status: 'UPCOMING',
    status_label: 'Q4 2026',
    status_color: 'muted',
    location: 'Victoria Island, Lagos',
    price: 'From ₦380,000,000',
    price_short: 'From ₦380M',
    beds: null,
    baths: null,
    area: null,
    img: '/assets/building-sketch.png',
    img_pos: 'center 28%',
    description: 'A landmark tower rising on Victoria Island. Every unit finished in Volttam paint, every detail engineered to a standard that endures.',
    overlay: 'IN CONSTRUCTION',
    features: JSON.stringify(["Victoria Island prime location","Mixed-use development","Volttam paint throughout","Rooftop amenities","Underground parking"]),
    gallery: JSON.stringify(["/assets/building-sketch.png","/assets/building-2.png","/assets/building-hero.jpg"]),
    published: true,
  },
];

// Paint products — prices mirror the canonical values in lib/pricing.ts.
const paintProducts = [
  { product_id: 'screeding', name: 'Screeding', desc: 'Superior coverage', long_desc: 'Professional-grade screeding paint delivers superior coverage and protection for concrete and masonry surfaces. Ideal for foundations, floors, and exterior walls.', price: '₦8,500', gradient: 'linear-gradient(135deg,#cdc3af,#a89d85)', features: JSON.stringify(["Superior coverage","Weather resistant","Fast drying","Concrete & masonry"]), published: true },
  { product_id: 'emulsion', name: 'Emulsion', desc: 'Rich colour', long_desc: 'Rich pigmentation for interior walls, delivering vibrant colour that stays true over time. Our emulsion is low-VOC and easy to apply.', price: '₦18,000', gradient: 'linear-gradient(135deg,#dbe3d8,#b7c6b6)', features: JSON.stringify(["Rich pigmentation","Interior use","Low VOC","Easy application"]), published: true },
  { product_id: 'matt', name: 'Matt', desc: 'Noise insulation', long_desc: 'Premium matt finish with micro-fibre technology that delivers a flat, luxurious look and acoustic benefits. Perfect for high-end interiors.', price: '₦42,000', gradient: 'linear-gradient(135deg,#1f6b3d,#0e3d22)', features: JSON.stringify(["Flat luxurious finish","Acoustic benefits","Premium formula","High-end interiors"]), published: true },
  { product_id: 'satin', name: 'Satin', desc: 'Silky sheen', long_desc: 'Our signature satin finish — the same coating on every Volttam residence — brings a silky sheen that is easy to clean and built to last.', price: '₦65,000', gradient: 'linear-gradient(135deg,#3a9a6c,#1d6b43)', features: JSON.stringify(["Silky sheen","Easy to clean","Used in every Volttam home","Premium spaces"]), published: true },
];

// Testimonials
const testimonials = [
  { name: 'Adaeze Okonkwo', role: 'Homeowner', quote: 'The quality of finish on my home is beyond what I expected. Every surface is perfect — Volttam delivered exactly what they promised.', property: 'Voltte Residence', avatar: null, visible: true },
  { name: 'Emeka Nwosu', role: 'Interior Designer, Lagos', quote: 'I specify Volttam Satin on all my premium projects. The sheen, durability and consistency batch-to-batch is unmatched in the Nigerian market.', property: null, avatar: null, visible: true },
  { name: 'Funke Adeyemi', role: 'Real Estate Developer', quote: 'We have partnered with Volttam on three developments now. Their paint and their professionalism on the build side are both first-rate.', property: 'Cove Terraces', avatar: null, visible: true },
];

async function tryInsert(label, fn) {
  for (let i = 0; i < 3; i++) {
    try {
      await fn();
      console.log(`${label} ✓`);
      return;
    } catch (e) {
      if (i === 2) { console.error(`${label} ✗`, e.message); }
      else { await new Promise(r => setTimeout(r, 1500)); }
    }
  }
}

// Insert properties
for (const p of properties) {
  await tryInsert(`property: ${p.name}`, () => sql`
    INSERT INTO properties (slug, name, status, status_label, status_color, location, price, price_short, beds, baths, area, img, img_pos, description, overlay, features, gallery, published)
    VALUES (${p.slug}, ${p.name}, ${p.status}, ${p.status_label}, ${p.status_color}, ${p.location}, ${p.price}, ${p.price_short}, ${p.beds}, ${p.baths}, ${p.area}, ${p.img}, ${p.img_pos}, ${p.description}, ${p.overlay}, ${p.features}, ${p.gallery}, ${p.published})
    ON CONFLICT (slug) DO UPDATE SET name=${p.name}, status=${p.status}, status_label=${p.status_label}, status_color=${p.status_color}, location=${p.location}, price=${p.price}, price_short=${p.price_short}, beds=${p.beds}, baths=${p.baths}, area=${p.area}, img=${p.img}, img_pos=${p.img_pos}, description=${p.description}, overlay=${p.overlay}, features=${p.features}, gallery=${p.gallery}, published=${p.published}
  `);
}

// Insert paint products
for (const p of paintProducts) {
  await tryInsert(`paint: ${p.name}`, () => sql`
    INSERT INTO paint_products (product_id, name, "desc", long_desc, price, gradient, features, published)
    VALUES (${p.product_id}, ${p.name}, ${p.desc}, ${p.long_desc}, ${p.price}, ${p.gradient}, ${p.features}, ${p.published})
    ON CONFLICT (product_id) DO UPDATE SET name=${p.name}, "desc"=${p.desc}, long_desc=${p.long_desc}, price=${p.price}, gradient=${p.gradient}, features=${p.features}, published=${p.published}
  `);
}

// Insert testimonials
for (const t of testimonials) {
  await tryInsert(`testimonial: ${t.name}`, () => sql`
    INSERT INTO testimonials (name, role, quote, property, avatar, visible)
    VALUES (${t.name}, ${t.role}, ${t.quote}, ${t.property}, ${t.avatar}, ${t.visible})
    ON CONFLICT DO NOTHING
  `);
}

console.log('\nSeed complete.');

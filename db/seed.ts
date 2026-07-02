import path from 'path';
// Load .env.local so the script works standalone (tsx doesn't auto-load it)
try { process.loadEnvFile(path.join(process.cwd(), '.env.local')); } catch {}

import { db } from './index';
import * as schema from './schema';
import { properties as propData, paintProducts as paintData, testimonials as testimonialsData } from '../app/lib/data';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Seeding Volttam database...\n');

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@volttam.com';
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error(
      'ADMIN_PASSWORD env var must be set (min 12 chars) before seeding.\n' +
      'Add it to .env.local: ADMIN_PASSWORD=<your-secure-password>'
    );
  }
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await db.insert(schema.adminUsers).values({
    email: adminEmail,
    passwordHash,
    name: 'Volttam Admin',
  }).onConflictDoNothing();
  console.log(`✅ Admin user: ${adminEmail}`);

  // Properties
  for (const p of propData) {
    await db.insert(schema.properties).values({
      slug: p.slug,
      name: p.name,
      status: p.status,
      statusLabel: p.statusLabel,
      statusColor: p.statusColor,
      location: p.location,
      price: p.price,
      priceShort: p.priceShort,
      beds: p.beds ?? undefined,
      baths: p.baths ?? undefined,
      area: p.area ?? undefined,
      img: p.img,
      imgPos: p.imgPos,
      description: p.description,
      overlay: p.overlay ?? undefined,
      features: JSON.stringify(p.features),
      gallery: JSON.stringify(p.gallery),
    }).onConflictDoNothing();
  }
  console.log(`✅ ${propData.length} properties seeded`);

  // Paint products
  for (const p of paintData) {
    await db.insert(schema.paintProducts).values({
      productId: p.id,
      name: p.name,
      desc: p.desc,
      longDesc: p.longDesc,
      price: p.price,
      gradient: p.gradient,
      features: JSON.stringify(p.features),
    }).onConflictDoNothing();
  }
  console.log(`✅ ${paintData.length} paint products seeded`);

  // Testimonials
  for (const t of testimonialsData) {
    await db.insert(schema.testimonials).values({
      name: t.name,
      role: t.role,
      quote: t.quote,
      property: t.property ?? undefined,
      avatar: t.avatar ?? undefined,
    }).onConflictDoNothing();
  }
  console.log(`✅ ${testimonialsData.length} testimonials seeded`);

  console.log('\n🎉 Database seeded successfully!');
  console.log(`\nAdmin login email: ${adminEmail}`);
  console.log('Visit http://localhost:3000/admin to log in.\n');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

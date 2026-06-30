import { notFound } from 'next/navigation';
import { db } from '@/db';
import { properties } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PropertyForm from '../_form';

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const rows = await db
    .select()
    .from(properties)
    .where(eq(properties.id, parseInt(id)));
  const property = rows[0];

  if (!property) notFound();

  return (
    <div style={{ padding: '32px 40px' }}>
      <h1
        style={{
          font: '700 24px var(--font-jakarta)',
          color: '#15241c',
          marginTop: 0,
          marginBottom: 24,
        }}
      >
        Edit Property: {property.name}
      </h1>
      <PropertyForm property={property} />
    </div>
  );
}

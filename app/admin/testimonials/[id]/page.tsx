import { db } from '@/db';
import { testimonials } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import TestimonialForm from '../_form';

export default async function EditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const rows = await db
    .select()
    .from(testimonials)
    .where(eq(testimonials.id, Number(id)));
  const testimonial = rows[0];

  if (!testimonial) notFound();

  return (
    <div style={{ padding: '32px 40px' }}>
      <div style={{ marginBottom: 16 }}>
        <Link
          href="/admin/testimonials"
          style={{
            fontSize: 13,
            color: '#8a9a90',
            textDecoration: 'none',
            fontWeight: 500,
          }}
        >
          ← Back to Testimonials
        </Link>
      </div>

      <h1
        style={{
          font: '700 24px var(--font-jakarta)',
          color: '#15241c',
          margin: '0 0 24px',
        }}
      >
        Edit Testimonial
      </h1>

      <TestimonialForm testimonial={testimonial} />
    </div>
  );
}

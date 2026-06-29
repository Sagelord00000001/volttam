import TestimonialForm from '../_form';
import Link from 'next/link';

export default function NewTestimonialPage() {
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
        Add Testimonial
      </h1>

      <TestimonialForm />
    </div>
  );
}

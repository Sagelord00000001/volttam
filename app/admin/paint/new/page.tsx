import Link from 'next/link';
import PaintForm from '../_form';

export default function NewPaintPage() {
  return (
    <div style={{ padding: '32px 40px' }}>
      <div style={{ marginBottom: 24 }}>
        <Link
          href="/admin/paint"
          style={{ fontSize: 13, color: '#8a9a90', textDecoration: 'none' }}
        >
          ← Paint Products
        </Link>
        <h1
          style={{
            margin: '8px 0 0',
            font: '700 24px var(--font-jakarta)',
            color: '#15241c',
          }}
        >
          Add Paint Product
        </h1>
      </div>
      <PaintForm />
    </div>
  );
}

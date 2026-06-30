import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/db';
import { paintProducts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PaintForm from '../_form';

export default async function EditPaintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const rows = await db
    .select()
    .from(paintProducts)
    .where(eq(paintProducts.id, parseInt(id)));
  const product = rows[0];

  if (!product) notFound();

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
          Edit: {product.name}
        </h1>
      </div>
      <PaintForm product={product} />
    </div>
  );
}

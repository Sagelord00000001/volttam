'use server';

import { db } from '@/db';
import { paintProducts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/requireAdmin';
import { uploadImage } from '@/lib/uploadImage';

async function parsePaintFields(formData: FormData) {
  const existingImg = (formData.get('existingImg') as string) ?? '';
  const imgFile = formData.get('imgFile') as File | null;
  const img = imgFile && imgFile.size > 0 ? await uploadImage(imgFile, 'paint') : (existingImg || undefined);

  return {
    productId: (formData.get('productId') as string).trim(),
    name: (formData.get('name') as string).trim(),
    desc: (formData.get('desc') as string).trim(),
    longDesc: (formData.get('longDesc') as string).trim(),
    price: (formData.get('price') as string).trim(),
    img,
    gradient: (formData.get('gradient') as string).trim(),
    features: JSON.stringify(
      (formData.get('features') as string)
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
    published: formData.get('published') === 'true',
  };
}

export async function createPaint(_prevState: unknown, formData: FormData) {
  await requireAdmin();
  try {
    await db.insert(paintProducts).values(await parsePaintFields(formData));
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create paint product' };
  }
  revalidatePath('/admin/paint');
  revalidatePath('/paint');
  redirect('/admin/paint');
}

export async function updatePaint(_prevState: unknown, formData: FormData) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return { error: 'Invalid product ID.' };
  try {
    await db.update(paintProducts)
      .set({ ...(await parsePaintFields(formData)), updatedAt: new Date() })
      .where(eq(paintProducts.id, id));
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update paint product' };
  }
  revalidatePath('/admin/paint');
  revalidatePath('/paint');
  redirect('/admin/paint');
}

export async function deletePaintById(formData: FormData) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return;
  await db.delete(paintProducts).where(eq(paintProducts.id, id));
  revalidatePath('/admin/paint');
  revalidatePath('/paint');
  redirect('/admin/paint');
}

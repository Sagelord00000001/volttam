'use server';

import { db } from '@/db';
import { properties } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/requireAdmin';

function parsePropertyFields(formData: FormData) {
  return {
    slug: (formData.get('slug') as string).trim(),
    name: (formData.get('name') as string).trim(),
    status: (formData.get('status') as string).trim(),
    statusLabel: (formData.get('statusLabel') as string).trim(),
    statusColor: (formData.get('statusColor') as string).trim(),
    location: (formData.get('location') as string).trim(),
    price: (formData.get('price') as string).trim(),
    priceShort: (formData.get('priceShort') as string).trim(),
    beds: formData.get('beds') ? parseInt(formData.get('beds') as string) : undefined,
    baths: formData.get('baths') ? parseInt(formData.get('baths') as string) : undefined,
    area: (formData.get('area') as string)?.trim() || undefined,
    img: (formData.get('img') as string).trim(),
    imgPos: (formData.get('imgPos') as string)?.trim() || 'center',
    description: (formData.get('description') as string).trim(),
    overlay: (formData.get('overlay') as string)?.trim() || undefined,
    features: JSON.stringify(
      (formData.get('features') as string)
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
    gallery: JSON.stringify(
      (formData.get('gallery') as string)
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
    published: formData.get('published') === 'true',
  };
}

export async function createProperty(_prevState: unknown, formData: FormData) {
  await requireAdmin();
  try {
    await db.insert(properties).values(parsePropertyFields(formData));
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create property' };
  }
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  redirect('/admin/properties');
}

export async function updateProperty(_prevState: unknown, formData: FormData) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return { error: 'Invalid property ID.' };
  try {
    await db.update(properties)
      .set({ ...parsePropertyFields(formData), updatedAt: new Date() })
      .where(eq(properties.id, id));
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update property' };
  }
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  redirect('/admin/properties');
}

export async function deletePropertyById(formData: FormData) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return;
  await db.delete(properties).where(eq(properties.id, id));
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  redirect('/admin/properties');
}

'use server';

import { put } from '@vercel/blob';
import { randomUUID } from 'crypto';
import { db } from '@/db';
import { properties } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/requireAdmin';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB per photo
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

async function uploadPropertyImage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error(`Unsupported image type: ${file.type || 'unknown'}`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`Image "${file.name}" is too large (max 8MB)`);
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const blob = await put(`properties/${randomUUID()}.${ext}`, file, {
    access: 'public',
    addRandomSuffix: false,
  });
  return blob.url;
}

async function parsePropertyFields(formData: FormData) {
  const existingImg = (formData.get('existingImg') as string) ?? '';
  const imgFile = formData.get('imgFile') as File | null;
  const img = imgFile && imgFile.size > 0 ? await uploadPropertyImage(imgFile) : existingImg;
  if (!img) throw new Error('A main image is required');

  const keptGallery = formData.getAll('keepGallery').map((v) => String(v));
  const newGalleryFiles = formData
    .getAll('galleryFiles')
    .filter((f): f is File => f instanceof File && f.size > 0);
  const newGalleryUrls = await Promise.all(newGalleryFiles.map(uploadPropertyImage));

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
    img,
    imgPos: (formData.get('imgPos') as string)?.trim() || 'center',
    description: (formData.get('description') as string).trim(),
    overlay: (formData.get('overlay') as string)?.trim() || undefined,
    features: JSON.stringify(
      (formData.get('features') as string)
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
    gallery: JSON.stringify([...keptGallery, ...newGalleryUrls]),
    published: formData.get('published') === 'true',
  };
}

export async function createProperty(_prevState: unknown, formData: FormData) {
  await requireAdmin();
  try {
    const fields = await parsePropertyFields(formData);
    await db.insert(properties).values(fields);
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create property' };
  }
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  redirect('/admin/properties');
}

export async function updateProperty(_prevState: unknown, formData: FormData) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return { error: 'Invalid property ID.' };
  try {
    const fields = await parsePropertyFields(formData);
    await db.update(properties)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(properties.id, id));
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update property' };
  }
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  redirect('/admin/properties');
}

export async function deletePropertyById(formData: FormData) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return;
  await db.delete(properties).where(eq(properties.id, id));
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  redirect('/admin/properties');
}

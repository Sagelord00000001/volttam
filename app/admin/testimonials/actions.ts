'use server';

import { db } from '@/db';
import { testimonials } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/requireAdmin';

export async function createTestimonial(
  _prevState: unknown,
  formData: FormData,
) {
  await requireAdmin();
  try {
    await db.insert(testimonials)
      .values({
        name:     (formData.get('name') as string).trim(),
        role:     (formData.get('role') as string).trim(),
        quote:    (formData.get('quote') as string).trim(),
        property: (formData.get('property') as string)?.trim() || undefined,
        avatar:   (formData.get('avatar') as string)?.trim() || undefined,
        visible:  formData.get('visible') === 'true',
      });
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to create testimonial' };
  }
  revalidatePath('/admin/testimonials');
  redirect('/admin/testimonials');
}

export async function updateTestimonial(
  _prevState: unknown,
  formData: FormData,
) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return { error: 'Invalid testimonial ID.' };
  try {
    await db.update(testimonials)
      .set({
        name:     (formData.get('name') as string).trim(),
        role:     (formData.get('role') as string).trim(),
        quote:    (formData.get('quote') as string).trim(),
        property: (formData.get('property') as string)?.trim() || undefined,
        avatar:   (formData.get('avatar') as string)?.trim() || undefined,
        visible:  formData.get('visible') === 'true',
        updatedAt: new Date(),
      })
      .where(eq(testimonials.id, id));
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to update testimonial' };
  }
  revalidatePath('/admin/testimonials');
  redirect('/admin/testimonials');
}

export async function deleteTestimonialById(
  _prevState: unknown,
  formData: FormData,
) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return;
  await db.delete(testimonials).where(eq(testimonials.id, id));
  revalidatePath('/admin/testimonials');
  redirect('/admin/testimonials');
}

export async function toggleTestimonialVisibility(
  _prevState: unknown,
  formData: FormData,
) {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return;
  const visible = formData.get('visible') === 'true';
  await db.update(testimonials)
    .set({ visible: !visible, updatedAt: new Date() })
    .where(eq(testimonials.id, id));
  revalidatePath('/admin/testimonials');
}

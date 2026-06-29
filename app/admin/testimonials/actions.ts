'use server';
import { db } from '@/db';
import { testimonials } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createTestimonial(
  _prevState: unknown,
  formData: FormData,
) {
  try {
    db.insert(testimonials)
      .values({
        name:     (formData.get('name') as string).trim(),
        role:     (formData.get('role') as string).trim(),
        quote:    (formData.get('quote') as string).trim(),
        property: (formData.get('property') as string)?.trim() || undefined,
        avatar:   (formData.get('avatar') as string)?.trim() || undefined,
        visible:  formData.get('visible') === 'true',
      })
      .run();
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
  const id = parseInt(formData.get('id') as string);
  try {
    db.update(testimonials)
      .set({
        name:     (formData.get('name') as string).trim(),
        role:     (formData.get('role') as string).trim(),
        quote:    (formData.get('quote') as string).trim(),
        property: (formData.get('property') as string)?.trim() || undefined,
        avatar:   (formData.get('avatar') as string)?.trim() || undefined,
        visible:  formData.get('visible') === 'true',
      })
      .where(eq(testimonials.id, id))
      .run();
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
  const id = parseInt(formData.get('id') as string);
  db.delete(testimonials).where(eq(testimonials.id, id)).run();
  revalidatePath('/admin/testimonials');
  redirect('/admin/testimonials');
}

export async function toggleTestimonialVisibility(
  _prevState: unknown,
  formData: FormData,
) {
  const id = parseInt(formData.get('id') as string);
  const visible = formData.get('visible') === 'true';
  db.update(testimonials)
    .set({ visible: !visible })
    .where(eq(testimonials.id, id))
    .run();
  revalidatePath('/admin/testimonials');
}

'use server';
import { db } from '@/db';
import { enquiries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function updateEnquiryStatus(_prevState: unknown, formData: FormData) {
  const id = parseInt(formData.get('id') as string);
  const status = formData.get('status') as string;
  const notes = formData.get('notes') as string;

  await db.update(enquiries)
    .set({
      status,
      notes: notes?.trim() || undefined,
    })
    .where(eq(enquiries.id, id));

  revalidatePath('/admin/enquiries');
  revalidatePath(`/admin/enquiries/${id}`);
}

export async function deleteEnquiry(_prevState: unknown, formData: FormData) {
  const id = parseInt(formData.get('id') as string);
  await db.delete(enquiries).where(eq(enquiries.id, id));
  revalidatePath('/admin/enquiries');
  redirect('/admin/enquiries');
}

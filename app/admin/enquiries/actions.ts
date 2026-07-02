'use server';

import { db } from '@/db';
import { enquiries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/requireAdmin';

const VALID_STATUSES = ['new', 'read', 'replied', 'archived'] as const;
type EnquiryStatus = typeof VALID_STATUSES[number];

export async function updateEnquiryStatus(_prevState: unknown, formData: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) throw new Error('Invalid enquiry ID.');

  const status = formData.get('status') as string;
  if (!VALID_STATUSES.includes(status as EnquiryStatus)) {
    throw new Error('Invalid status value.');
  }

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

export async function deleteEnquiry(_prevState: unknown, formData: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(formData.get('id') as string);
  if (isNaN(id)) return;
  await db.delete(enquiries).where(eq(enquiries.id, id));
  revalidatePath('/admin/enquiries');
  redirect('/admin/enquiries');
}

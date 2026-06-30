'use server';
import { db } from '@/db';
import { subscribers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function toggleSubscriberStatus(
  _prevState: unknown,
  formData: FormData,
) {
  const id = parseInt(formData.get('id') as string);
  const currentStatus = formData.get('currentStatus') as string;
  const newStatus = currentStatus === 'active' ? 'unsubscribed' : 'active';
  await db.update(subscribers).set({ status: newStatus }).where(eq(subscribers.id, id));
  revalidatePath('/admin/subscribers');
}

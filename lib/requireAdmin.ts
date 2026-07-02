import { cookies } from 'next/headers';
import { verifyToken } from './auth';

export async function requireAdmin() {
  const store = await cookies();
  const token = store.get('admin_token')?.value;
  const user = token ? await verifyToken(token) : null;
  if (!user) throw new Error('Unauthorized');
  return user;
}

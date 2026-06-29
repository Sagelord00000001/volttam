import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import AdminSidebar from './AdminSidebar';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Admin — Volttam' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const user = token ? await verifyToken(token) : null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-jakarta)' }}>
      <AdminSidebar adminEmail={user?.email} />
      <main
        style={{
          flex: 1,
          background: '#f4f7f5',
          minHeight: '100vh',
          overflowY: 'auto',
        }}
      >
        {children}
      </main>
    </div>
  );
}

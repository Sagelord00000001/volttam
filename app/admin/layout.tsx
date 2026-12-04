import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import AdminSidebar from './AdminSidebar';
import type { Metadata } from 'next';
import './admin.css';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const user = token ? await verifyToken(token) : null;

  return (
    <div className="admin-shell">
      <AdminSidebar adminEmail={user?.email} />
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}

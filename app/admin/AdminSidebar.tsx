'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { logoutAction } from './login/actions';

interface NavItem {
  label: string;
  href: string;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin', exact: true },
  { label: 'Properties', href: '/admin/properties' },
  { label: 'Paint Products', href: '/admin/paint' },
  { label: 'Journal', href: '/admin/journal' },
  { label: 'Enquiries', href: '/admin/enquiries' },
  { label: 'Subscribers', href: '/admin/subscribers' },
  { label: 'Testimonials', href: '/admin/testimonials' },
];

interface AdminSidebarProps {
  adminEmail?: string;
}

export default function AdminSidebar({ adminEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  function isActive(item: NavItem): boolean {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  }

  return (
    <>
      {/* Mobile top bar */}
      <div className="admin-mobile-bar">
        <button
          className="admin-hamburger"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <span />
          <span />
          <span />
        </button>
        <span style={{ fontSize: 18, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.3px' }}>
          Volttam
        </span>
        <div style={{ width: 38 }} />
      </div>

      {/* Backdrop */}
      {open && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar panel */}
      <aside className={`admin-sidebar${open ? ' open' : ''}`}>
        {/* Logo / Brand */}
        <div
          style={{
            padding: '28px 24px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: '#ffffff',
                letterSpacing: '-0.4px',
              }}
            >
              Volttam
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 3 }}>
              Admin Panel
            </div>
          </div>
          <button
            className="admin-sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'block',
                  padding: '10px 14px',
                  borderRadius: 8,
                  marginBottom: 2,
                  fontSize: 14,
                  fontWeight: active ? 600 : 400,
                  color: active ? '#c4922b' : 'rgba(255,255,255,0.72)',
                  background: active ? 'rgba(196,146,43,0.12)' : 'transparent',
                  borderLeft: active ? '3px solid #c4922b' : '3px solid transparent',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer: user info + sign out */}
        <div
          style={{
            padding: '16px 16px 20px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {adminEmail && (
            <div
              style={{
                fontSize: 12,
                color: 'rgba(255,255,255,0.4)',
                marginBottom: 12,
                wordBreak: 'break-all',
                lineHeight: 1.4,
              }}
            >
              {adminEmail}
            </div>
          )}
          <form action={logoutAction}>
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(255,255,255,0.72)',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'var(--font-jakarta)',
                textAlign: 'left',
              }}
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

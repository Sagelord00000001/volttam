'use client';

import { useActionState } from 'react';
import { loginAction } from './actions';

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0e3a24',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        fontFamily: 'var(--font-jakarta)',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 16,
          padding: '40px 36px',
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
        }}
      >
        {/* Branding */}
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: '#0e3a24',
              fontFamily: 'var(--font-jakarta)',
              letterSpacing: '-0.5px',
            }}
          >
            Volttam
          </div>
          <div style={{ fontSize: 13, color: '#8a9a90', marginTop: 4 }}>
            Admin Dashboard
          </div>
        </div>

        <form action={action}>
          {state?.error && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 14,
                marginBottom: 16,
              }}
            >
              {state.error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 600,
                color: '#15241c',
                marginBottom: 6,
              }}
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid #e8ede9',
                fontSize: 15,
                outline: 'none',
                boxSizing: 'border-box',
                color: '#15241c',
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 600,
                color: '#15241c',
                marginBottom: 6,
              }}
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid #e8ede9',
                fontSize: 15,
                outline: 'none',
                boxSizing: 'border-box',
                color: '#15241c',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 8,
              background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
              border: 'none',
              color: '#231703',
              fontWeight: 700,
              fontSize: 15,
              cursor: pending ? 'not-allowed' : 'pointer',
              opacity: pending ? 0.7 : 1,
              fontFamily: 'var(--font-jakarta)',
            }}
          >
            {pending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

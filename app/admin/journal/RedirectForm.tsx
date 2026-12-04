'use client';

import { useActionState } from 'react';
import { createJournalRedirect, type JournalActionState } from './actions';

const initial: JournalActionState = { ok: false, message: '' };

export default function RedirectForm() {
  const [state, action, pending] = useActionState(createJournalRedirect, initial);
  return (
    <form action={action} style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <input name="fromSlug" placeholder="old-slug" required style={{ padding: 9, borderRadius: 8, border: '1px solid #dbe4dd', fontSize: 13 }} />
        <input name="toSlug" placeholder="new-slug" required style={{ padding: 9, borderRadius: 8, border: '1px solid #dbe4dd', fontSize: 13 }} />
      </div>
      <button type="submit" disabled={pending} style={{ padding: '9px 12px', borderRadius: 8, border: 'none', background: '#1f7a43', color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
        {pending ? 'Saving…' : 'Save 301 redirect'}
      </button>
      {state.message ? <div style={{ fontSize: 12, color: state.ok ? '#165c32' : '#a32b22' }}>{state.message}</div> : null}
    </form>
  );
}

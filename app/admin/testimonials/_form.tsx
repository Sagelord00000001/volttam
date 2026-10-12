'use client';
import { useActionState } from 'react';
import type { InferSelectModel } from 'drizzle-orm';
import type { testimonials } from '@/db/schema';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { createTestimonial, updateTestimonial, deleteTestimonialById } from './actions';

type Testimonial = InferSelectModel<typeof testimonials>;

interface Props {
  testimonial?: Testimonial;
}

type ActionState = { error?: string } | null | undefined;

// deleteTestimonialById always redirects — bind null prevState so it's
// callable directly as a form action without useActionState.
const boundDeleteTestimonial = deleteTestimonialById.bind(null, null);

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid #e8ede9',
  fontSize: 14,
  color: '#15241c',
  fontFamily: 'var(--font-jakarta)',
  background: '#fff',
  boxSizing: 'border-box',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: '#4a5a52',
  marginBottom: 6,
};

const fieldStyle: CSSProperties = {
  marginBottom: 20,
};

export default function TestimonialForm({ testimonial }: Props) {
  const isEdit = !!testimonial;

  const [createState, createAction, createPending] = useActionState<ActionState, FormData>(
    createTestimonial,
    null,
  );
  const [updateState, updateAction, updatePending] = useActionState<ActionState, FormData>(
    updateTestimonial,
    null,
  );

  const formAction = isEdit ? updateAction : createAction;
  const pending = isEdit ? updatePending : createPending;
  const state = isEdit ? updateState : createState;

  return (
    <div>
      {/* Main form */}
      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          border: '1px solid #e8ede9',
          padding: '28px 32px',
          maxWidth: 640,
        }}
      >
        {state?.error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 8,
              padding: '12px 16px',
              marginBottom: 20,
              color: '#dc2626',
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {state.error}
          </div>
        )}

        <form action={formAction}>
          {isEdit && (
            <input type="hidden" name="id" value={testimonial.id} />
          )}

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Name <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              type="text"
              name="name"
              required
              defaultValue={testimonial?.name ?? ''}
              placeholder="e.g. Adaeze Okafor"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Role / Title <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              type="text"
              name="role"
              required
              defaultValue={testimonial?.role ?? ''}
              placeholder="e.g. Property Buyer, Lekki"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Quote <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <textarea
              name="quote"
              required
              defaultValue={testimonial?.quote ?? ''}
              rows={5}
              placeholder="Write the testimonial quote here..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Property (optional)</label>
            <input
              type="text"
              name="property"
              defaultValue={testimonial?.property ?? ''}
              placeholder="e.g. Volttam Heights, Abuja"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Avatar URL (optional)</label>
            <input
              type="text"
              name="avatar"
              defaultValue={testimonial?.avatar ?? ''}
              placeholder="e.g. /avatars/adaeze.jpg"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Visibility</label>
            <select
              name="visible"
              defaultValue={
                testimonial !== undefined
                  ? testimonial.visible
                    ? 'true'
                    : 'false'
                  : 'true'
              }
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="true">Visible — shown on the website</option>
              <option value="false">Hidden — not shown on the website</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              type="submit"
              disabled={pending}
              style={{
                padding: '10px 28px',
                borderRadius: 8,
                background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
                color: '#231703',
                fontWeight: 700,
                fontSize: 14,
                border: 'none',
                cursor: pending ? 'not-allowed' : 'pointer',
                opacity: pending ? 0.7 : 1,
                fontFamily: 'var(--font-jakarta)',
              }}
            >
              {pending
                ? isEdit
                  ? 'Saving…'
                  : 'Creating…'
                : isEdit
                ? 'Save Changes'
                : 'Create Testimonial'}
            </button>

            {!isEdit && (
              <Link
                href="/admin/testimonials"
                style={{
                  padding: '10px 20px',
                  borderRadius: 8,
                  background: '#f4f7f5',
                  border: '1px solid #e8ede9',
                  color: '#15241c',
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                Cancel
              </Link>
            )}
          </div>
        </form>
      </div>

      {/* Delete section (edit mode only) */}
      {isEdit && (
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            border: '1px solid #e8ede9',
            padding: '24px 32px',
            maxWidth: 640,
            marginTop: 20,
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: '#15241c',
              marginBottom: 6,
            }}
          >
            Danger Zone
          </div>
          <p style={{ margin: '0 0 14px', fontSize: 13, color: '#8a9a90', lineHeight: 1.5 }}>
            Permanently delete this testimonial. This action cannot be undone.
          </p>

          <form action={boundDeleteTestimonial}>
            <input type="hidden" name="id" value={testimonial.id} />
            <button
              type="submit"
              style={{
                padding: '9px 20px',
                borderRadius: 8,
                background: '#dc2626',
                color: '#fff',
                fontWeight: 700,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-jakarta)',
              }}
            >
              Delete Testimonial
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

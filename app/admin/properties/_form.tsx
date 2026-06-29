'use client';

import { useActionState } from 'react';
import type { CSSProperties } from 'react';
import type { InferSelectModel } from 'drizzle-orm';
import type { properties } from '@/db/schema';
import { createProperty, updateProperty, deletePropertyById } from './actions';

type Property = InferSelectModel<typeof properties>;

interface PropertyFormProps {
  property?: Property;
}

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid #e8ede9',
  fontSize: 15,
  outline: 'none',
  boxSizing: 'border-box',
  color: '#15241c',
  background: '#fff',
  fontFamily: 'var(--font-jakarta)',
};

const labelStyle: CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#15241c',
  marginBottom: 6,
  display: 'block',
};

const fieldStyle: CSSProperties = { marginBottom: 20 };

const cardStyle: CSSProperties = {
  background: '#fff',
  borderRadius: 12,
  border: '1px solid #e8ede9',
  padding: 24,
  marginBottom: 20,
};

const cardTitleStyle: CSSProperties = {
  margin: '0 0 20px',
  fontSize: 15,
  fontWeight: 700,
  color: '#15241c',
};

export default function PropertyForm({ property }: PropertyFormProps) {
  const action = property ? updateProperty : createProperty;
  const [state, formAction, pending] = useActionState(action, null);

  const existingFeatures = property?.features
    ? (JSON.parse(property.features) as string[]).join('\n')
    : '';
  const existingGallery = property?.gallery
    ? (JSON.parse(property.gallery) as string[]).join('\n')
    : '';

  return (
    <div style={{ maxWidth: 800 }}>
      {/* ── Create / Update form ── */}
      <form action={formAction}>
        {property && <input type="hidden" name="id" value={property.id} />}

        {state?.error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 14,
              marginBottom: 20,
            }}
          >
            {state.error}
          </div>
        )}

        {/* ── Basic Information ── */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Basic Information</h2>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="slug">
              Slug
            </label>
            <input
              id="slug"
              name="slug"
              type="text"
              required
              defaultValue={property?.slug ?? ''}
              placeholder="e.g. skyline-twin-duplex"
              style={inputStyle}
            />
            <span style={{ fontSize: 12, color: '#8a9a90', marginTop: 4, display: 'block' }}>
              URL-safe identifier — no spaces, use hyphens
            </span>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="name">
              Property Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={property?.name ?? ''}
              placeholder="e.g. Skyline Twin Duplex"
              style={inputStyle}
            />
          </div>

          {/* Status key + Status label */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle} htmlFor="status">
                Status Key
              </label>
              <select
                id="status"
                name="status"
                required
                defaultValue={property?.status ?? 'available'}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="available">available</option>
                <option value="sold">sold</option>
                <option value="coming-soon">coming-soon</option>
              </select>
            </div>
            <div>
              <label style={labelStyle} htmlFor="statusLabel">
                Status Label
              </label>
              <input
                id="statusLabel"
                name="statusLabel"
                type="text"
                required
                defaultValue={property?.statusLabel ?? ''}
                placeholder="e.g. For Sale"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="statusColor">
              Status Color
            </label>
            <select
              id="statusColor"
              name="statusColor"
              required
              defaultValue={property?.statusColor ?? 'green'}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="green">Green — Available / For Sale</option>
              <option value="gold">Gold — Coming Soon</option>
              <option value="muted">Muted — Sold</option>
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="location">
              Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              required
              defaultValue={property?.location ?? ''}
              placeholder="e.g. Lekki Phase 1, Lagos"
              style={inputStyle}
            />
          </div>
        </div>

        {/* ── Pricing & Specs ── */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Pricing &amp; Specs</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle} htmlFor="price">
                Price (full)
              </label>
              <input
                id="price"
                name="price"
                type="text"
                required
                defaultValue={property?.price ?? ''}
                placeholder="₦450,000,000"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle} htmlFor="priceShort">
                Price (short)
              </label>
              <input
                id="priceShort"
                name="priceShort"
                type="text"
                required
                defaultValue={property?.priceShort ?? ''}
                placeholder="₦450M"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div>
              <label style={labelStyle} htmlFor="beds">
                Beds
              </label>
              <input
                id="beds"
                name="beds"
                type="number"
                min="0"
                defaultValue={property?.beds ?? ''}
                placeholder="4"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle} htmlFor="baths">
                Baths
              </label>
              <input
                id="baths"
                name="baths"
                type="number"
                min="0"
                defaultValue={property?.baths ?? ''}
                placeholder="3"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle} htmlFor="area">
                Area (optional)
              </label>
              <input
                id="area"
                name="area"
                type="text"
                defaultValue={property?.area ?? ''}
                placeholder="320 sqm"
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* ── Images ── */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Images</h2>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="img">
              Main Image Path
            </label>
            <input
              id="img"
              name="img"
              type="text"
              required
              defaultValue={property?.img ?? ''}
              placeholder="/properties/skyline.jpg"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle} htmlFor="imgPos">
                Image Position
              </label>
              <select
                id="imgPos"
                name="imgPos"
                defaultValue={property?.imgPos ?? 'center'}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="center">center</option>
                <option value="top">top</option>
                <option value="bottom">bottom</option>
                <option value="left">left</option>
                <option value="right">right</option>
              </select>
            </div>
            <div>
              <label style={labelStyle} htmlFor="overlay">
                Overlay Text (optional)
              </label>
              <input
                id="overlay"
                name="overlay"
                type="text"
                defaultValue={property?.overlay ?? ''}
                placeholder="COMING SOON"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="gallery">
              Gallery Images (one path per line)
            </label>
            <textarea
              id="gallery"
              name="gallery"
              rows={4}
              defaultValue={existingGallery}
              placeholder={'/properties/skyline-1.jpg\n/properties/skyline-2.jpg'}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
            />
          </div>
        </div>

        {/* ── Content ── */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Content</h2>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              required
              defaultValue={property?.description ?? ''}
              placeholder="Full property description…"
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="features">
              Features (one per line)
            </label>
            <textarea
              id="features"
              name="features"
              rows={5}
              defaultValue={existingFeatures}
              placeholder={'Swimming pool\nGated community\n24/7 security'}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
            />
          </div>
        </div>

        {/* ── Publishing ── */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Publishing</h2>
          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="published">
              Visibility
            </label>
            <select
              id="published"
              name="published"
              defaultValue={property?.published === false ? 'false' : 'true'}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="true">● Published — visible on site</option>
              <option value="false">○ Draft — hidden from site</option>
            </select>
          </div>
        </div>

        {/* ── Submit ── */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
          <button
            type="submit"
            disabled={pending}
            style={{
              padding: '10px 24px',
              background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
              color: '#231703',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 14,
              border: 'none',
              cursor: pending ? 'not-allowed' : 'pointer',
              opacity: pending ? 0.7 : 1,
              fontFamily: 'var(--font-jakarta)',
            }}
          >
            {pending ? 'Saving…' : property ? 'Update Property' : 'Create Property'}
          </button>
        </div>
      </form>

      {/* ── Delete (separate form, no useActionState needed) ── */}
      {property && (
        <div style={{ marginTop: 40, paddingTop: 28, borderTop: '1px solid #f0f2f0' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: '#15241c' }}>
            Danger Zone
          </h3>
          <p style={{ fontSize: 13, color: '#8a9a90', margin: '0 0 16px', lineHeight: 1.5 }}>
            Permanently removes this property from the database. This action cannot be undone.
          </p>
          <form
            action={deletePropertyById}
            onSubmit={(e) => {
              if (!window.confirm('Delete this property? This cannot be undone.')) {
                e.preventDefault();
              }
            }}
          >
            <input type="hidden" name="id" value={property.id} />
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                background: '#dc2626',
                color: '#fff',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-jakarta)',
              }}
            >
              Delete Property
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

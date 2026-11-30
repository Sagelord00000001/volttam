'use client';

import { useActionState, useState } from 'react';
import type { ChangeEvent, CSSProperties } from 'react';
import type { InferSelectModel } from 'drizzle-orm';
import type { paintProducts } from '@/db/schema';
import { createPaint, updatePaint, deletePaintById } from './actions';

type PaintProduct = InferSelectModel<typeof paintProducts>;

interface PaintFormProps {
  product?: PaintProduct;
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

export default function PaintForm({ product }: PaintFormProps) {
  const action = product ? updatePaint : createPaint;
  const [state, formAction, pending] = useActionState(action, null);

  const existingFeatures = product?.features
    ? (JSON.parse(product.features) as string[]).join('\n')
    : '';

  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const handleImgChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImgPreview(file ? URL.createObjectURL(file) : null);
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <form action={formAction}>
        {product && <input type="hidden" name="id" value={product.id} />}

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

        {/* Basic Information */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Basic Information</h2>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="productId">
              Product ID
            </label>
            <input
              id="productId"
              name="productId"
              type="text"
              required
              defaultValue={product?.productId ?? ''}
              placeholder="e.g. pro-silk"
              style={inputStyle}
            />
            <span style={{ fontSize: 12, color: '#8a9a90', marginTop: 4, display: 'block' }}>
              Unique slug identifier — no spaces, use hyphens
            </span>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="name">
              Product Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={product?.name ?? ''}
              placeholder="e.g. Volttam ProSilk"
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="desc">
              Short Description
            </label>
            <input
              id="desc"
              name="desc"
              type="text"
              required
              defaultValue={product?.desc ?? ''}
              placeholder="e.g. Premium interior emulsion with ultra-smooth finish"
              style={inputStyle}
            />
            <span style={{ fontSize: 12, color: '#8a9a90', marginTop: 4, display: 'block' }}>
              One-line summary shown on product cards
            </span>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="longDesc">
              Full Description
            </label>
            <textarea
              id="longDesc"
              name="longDesc"
              rows={5}
              required
              defaultValue={product?.longDesc ?? ''}
              placeholder="Detailed product description shown on the product page…"
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
            />
          </div>
        </div>

        {/* Pricing & Appearance */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Pricing &amp; Appearance</h2>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="price">
              Price
            </label>
            <input
              id="price"
              name="price"
              type="text"
              required
              defaultValue={product?.price ?? ''}
              placeholder="e.g. ₦18,000 / 20L bucket"
              style={inputStyle}
            />
            <p style={{ margin: "6px 0 0", font: "500 12px/1.5 var(--font-jakarta)", color: "var(--muted)" }}>
              Standard VOLTTAM paint prices are managed in the shared pricing configuration; this field applies to custom catalogue items.
            </p>
          </div>

          <input type="hidden" name="existingImg" value={product?.img ?? ''} />

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="imgFile">
              Product Photo (optional)
            </label>
            {(imgPreview || product?.img) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imgPreview ?? product?.img ?? ''}
                alt="Product"
                style={{
                  width: 160,
                  height: 110,
                  objectFit: 'cover',
                  borderRadius: 8,
                  border: '1px solid #e8ede9',
                  marginBottom: 10,
                  display: 'block',
                }}
              />
            )}
            <input
              id="imgFile"
              name="imgFile"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleImgChange}
              style={inputStyle}
            />
            <span style={{ fontSize: 12, color: '#8a9a90', marginTop: 4, display: 'block' }}>
              JPEG, PNG, WEBP or AVIF — max 8MB. If left empty, the gradient below is used instead.
            </span>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="gradient">
              Card Gradient (CSS)
            </label>
            <input
              id="gradient"
              name="gradient"
              type="text"
              required
              defaultValue={product?.gradient ?? ''}
              placeholder="linear-gradient(135deg,#1a1a2e,#16213e)"
              style={inputStyle}
            />
            <span style={{ fontSize: 12, color: '#8a9a90', marginTop: 4, display: 'block' }}>
              CSS gradient used as the product card background
            </span>
            {(product?.gradient || '') && (
              <div
                style={{
                  marginTop: 10,
                  height: 40,
                  borderRadius: 8,
                  background: product?.gradient ?? '',
                  border: '1px solid #e8ede9',
                }}
              />
            )}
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
              placeholder={'Washable & scrub-resistant\nLow VOC formula\nDries in 2 hours'}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
            />
          </div>
        </div>

        {/* Publishing */}
        <div style={cardStyle}>
          <h2 style={cardTitleStyle}>Publishing</h2>
          <div style={fieldStyle}>
            <label style={labelStyle} htmlFor="published">
              Visibility
            </label>
            <select
              id="published"
              name="published"
              defaultValue={product?.published === false ? 'false' : 'true'}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="true">● Published — visible on site</option>
              <option value="false">○ Draft — hidden from site</option>
            </select>
          </div>
        </div>

        {/* Submit */}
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
            {pending ? 'Saving…' : product ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>

      {/* Delete (separate form) */}
      {product && (
        <div style={{ marginTop: 40, paddingTop: 28, borderTop: '1px solid #f0f2f0' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: '#15241c' }}>
            Danger Zone
          </h3>
          <p style={{ fontSize: 13, color: '#8a9a90', margin: '0 0 16px', lineHeight: 1.5 }}>
            Permanently removes this paint product from the database. This action cannot be undone.
          </p>
          <form
            action={deletePaintById}
            onSubmit={(e) => {
              if (!window.confirm('Delete this paint product? This cannot be undone.')) {
                e.preventDefault();
              }
            }}
          >
            <input type="hidden" name="id" value={product.id} />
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
              Delete Product
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

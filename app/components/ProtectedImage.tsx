'use client';

import Image, { type ImageProps } from 'next/image';

export default function ProtectedImage({ style, ...props }: ImageProps) {
  return (
    <>
      <Image
        {...props}
        alt={props.alt}
        draggable={false}
        style={{ WebkitUserDrag: 'none', userSelect: 'none', ...style } as React.CSSProperties}
      />
      {/* Transparent overlay — captures right-click and drag on the image element */}
      <div
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
        style={{ position: 'absolute', inset: 0, zIndex: 1, userSelect: 'none' }}
      />
    </>
  );
}

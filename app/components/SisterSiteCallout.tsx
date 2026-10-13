export default function SisterSiteCallout({ variant }: { variant: 'homes' | 'paint' }) {
  const homesUrl = process.env.HOMES_URL ?? '/';
  const paintUrl = process.env.PAINT_URL ?? '/paint';

  const content =
    variant === 'homes'
      ? {
          eyebrow: 'VOLTTAM PAINT',
          headline: 'Every Volttam home is finished in Volttam paint.',
          body: 'The same professional-grade coatings used on our residences are available for your own projects — screeding to satin.',
          cta: 'Explore Volttam Paint →',
          href: paintUrl,
          bg: 'var(--green-deep)',
          color: '#fff',
          eyebrowColor: 'var(--gold)',
          bodyColor: 'rgba(255,255,255,.75)',
          ctaBg: 'linear-gradient(180deg,var(--gold-lt),var(--gold))',
          ctaColor: '#231703',
        }
      : {
          eyebrow: 'VOLTTAM HOMES',
          headline: 'See our paint in the homes we build.',
          body: 'Every Volttam residence is finished with our own coatings — from screeding to satin. Explore the homes where Volttam paint lives.',
          cta: 'View Volttam Homes →',
          href: homesUrl,
          bg: 'var(--surface)',
          color: 'var(--ink)',
          eyebrowColor: 'var(--gold-text)',
          bodyColor: 'var(--body)',
          ctaBg: 'var(--green-deep)',
          ctaColor: '#fff',
        };

  return (
    <section style={{ background: content.bg, borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: 'clamp(48px,6vw,72px) clamp(20px,4vw,40px)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'clamp(24px,3vw,40px)',
        }}
      >
        <div style={{ flex: '1 1 320px', minWidth: 280 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: 'var(--gold)' }} />
            <span style={{ font: '600 11px var(--font-grotesk)', letterSpacing: '.26em', color: content.eyebrowColor }}>
              {content.eyebrow}
            </span>
          </div>
          <h2
            style={{
              margin: 0,
              font: '800 clamp(24px,3.2vw,36px)/1.1 var(--font-jakarta)',
              letterSpacing: '-.02em',
              color: content.color,
            }}
          >
            {content.headline}
          </h2>
          <p
            style={{
              margin: '14px 0 0',
              font: '500 16px/1.6 var(--font-jakarta)',
              color: content.bodyColor,
              maxWidth: 480,
            }}
          >
            {content.body}
          </p>
        </div>

        <a
          href={content.href}
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '15px 28px',
            borderRadius: 14,
            font: '700 15px var(--font-jakarta)',
            whiteSpace: 'nowrap',
            background: content.ctaBg,
            color: content.ctaColor,
            boxShadow: '0 12px 26px -10px rgba(0,0,0,.2)',
            textDecoration: 'none',
          }}
        >
          {content.cta}
        </a>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";
import Image from "next/image";
import {
  extractToc,
  headingId,
  safeHref,
  type JournalBlock,
} from "@/lib/journal";
import { paintPriceLabel } from "@/lib/pricing";
import type { PaintProductRow, PropertyRow } from "@/lib/queries";
import JournalTrackedLink from "@/app/components/journal/JournalTrackedLink";

type Product = Pick<PaintProductRow, "productId" | "name" | "desc" | "price" | "img">;
type Property = Pick<PropertyRow, "slug" | "name" | "location" | "statusLabel" | "priceShort" | "img">;

type Props = {
  blocks: JournalBlock[];
  articleSlug: string;
  products: Product[];
  properties: Property[];
};

const INLINE_RE = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;

function eventForHref(href: string): "journal_calculator_click" | "journal_quote_click" | "journal_property_click" | "journal_cta_click" {
  if (/calculator/i.test(href)) return "journal_calculator_click";
  if (/paint-projects|quote/i.test(href)) return "journal_quote_click";
  if (/^\/properties/.test(href)) return "journal_property_click";
  return "journal_cta_click";
}

/**
 * Parse the tiny safe inline subset: [label](/path) and **bold**. React escapes
 * everything else, so administrator text can never become HTML.
 */
function renderInline(text: string, articleSlug: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const regex = new RegExp(INLINE_RE.source, "g");
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));

    if (match[1] !== undefined) {
      const href = safeHref(match[2]);
      nodes.push(
        href ? (
          <JournalTrackedLink
            key={`${match.index}-link`}
            href={href}
            articleSlug={articleSlug}
            eventName={eventForHref(href)}
            metadata={{ inline: true, label: match[1].slice(0, 80) }}
          >
            {match[1]}
          </JournalTrackedLink>
        ) : (
          match[1]
        ),
      );
    } else if (match[3] !== undefined) {
      nodes.push(<strong key={`${match.index}-bold`}>{match[3]}</strong>);
    }

    last = regex.lastIndex;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export default function JournalArticleBody({ blocks, articleSlug, products, properties }: Props) {
  const toc = extractToc(blocks);
  let headingIndex = 0;

  return (
    <div className="j-body">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "toc":
            if (!toc.length) return null;
            return (
              <nav key={index} className="j-callout" aria-label="On this page">
                <strong>On this page</strong>
                <div className="j-toc">
                  {toc.map((item) => (
                    <a key={item.id} href={`#${item.id}`} data-level={item.level}>
                      {item.text}
                    </a>
                  ))}
                </div>
              </nav>
            );

          case "heading": {
            const id = headingId(block.text, headingIndex++);
            const Tag = block.level === 3 ? "h3" : block.level === 4 ? "h4" : "h2";
            return <Tag key={index} id={id}>{block.text}</Tag>;
          }

          case "paragraph":
            return <p key={index}>{renderInline(block.text, articleSlug)}</p>;

          case "list":
            return block.ordered ? (
              <ol key={index}>
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item, articleSlug)}</li>
                ))}
              </ol>
            ) : (
              <ul key={index}>
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item, articleSlug)}</li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <blockquote key={index}>
                {renderInline(block.text, articleSlug)}
                {block.attribution ? <cite>— {block.attribution}</cite> : null}
              </blockquote>
            );

          case "image":
            return (
              <div className="j-body-image" key={index}>
                <figure>
                  <Image
                    src={block.src}
                    alt={block.alt}
                    width={block.width || 1200}
                    height={block.height || 675}
                    sizes="(max-width: 767px) 100vw, 720px"
                  />
                  {block.caption ? <figcaption>{block.caption}</figcaption> : null}
                </figure>
              </div>
            );

          case "table":
            return (
              <div className="j-table-wrap" key={index}>
                <table>
                  {block.headers.length ? (
                    <thead>
                      <tr>
                        {block.headers.map((header, i) => (
                          <th key={i} scope="col">{header}</th>
                        ))}
                      </tr>
                    </thead>
                  ) : null}
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex}>{renderInline(cell, articleSlug)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "callout":
            return (
              <aside className="j-callout" data-tone={block.tone} key={index}>
                <strong>{block.title}</strong>
                <p>{renderInline(block.text, articleSlug)}</p>
              </aside>
            );

          case "cta": {
            const href = safeHref(block.href);
            if (!href) return null;
            return (
              <div className="j-body-cta" key={index}>
                <JournalTrackedLink
                  href={href}
                  articleSlug={articleSlug}
                  eventName={eventForHref(href)}
                  metadata={{ label: block.label.slice(0, 80), block: "cta" }}
                  className="j-button"
                  variant={block.variant}
                >
                  {block.label || "Learn more"}
                </JournalTrackedLink>
                {block.note ? <span style={{ fontSize: 13, color: "var(--muted)" }}>{block.note}</span> : null}
              </div>
            );
          }

          case "product": {
            const product = products.find((p) => p.productId === block.productId);
            if (!product) return null;
            const price = paintPriceLabel(product.productId) ?? product.price;
            return (
              <div className="j-embed" key={index}>
                <div className="j-embed-label">VOLTTAM PAINT</div>
                <div className="j-embed-title">{product.name}</div>
                <p>{product.desc}</p>
                <p style={{ fontWeight: 700, color: "var(--ink)" }}>{price} <span style={{ fontWeight: 500, color: "var(--muted)" }}>/ 20-litre bucket</span></p>
                <div className="j-body-cta" style={{ margin: 0 }}>
                  <JournalTrackedLink
                    href="/paint"
                    articleSlug={articleSlug}
                    eventName="journal_cta_click"
                    metadata={{ product: product.productId, block: "product" }}
                    className="j-button"
                    variant="secondary"
                  >
                    View paint details
                  </JournalTrackedLink>
                  <JournalTrackedLink
                    href="/paint-projects"
                    articleSlug={articleSlug}
                    eventName="journal_quote_click"
                    metadata={{ product: product.productId, block: "product" }}
                    className="j-button"
                    variant="primary"
                  >
                    Request a quote
                  </JournalTrackedLink>
                </div>
                {block.note ? <p className="j-embed-note">{block.note}</p> : null}
              </div>
            );
          }

          case "property": {
            const property = properties.find((p) => p.slug === block.slug);
            if (!property) return null;
            return (
              <div className="j-embed" key={index}>
                <div className="j-embed-label">VOLTTAM PROPERTY</div>
                <div className="j-embed-title">{property.name}</div>
                <p>{property.location} · {property.statusLabel} · {property.priceShort}</p>
                <JournalTrackedLink
                  href={`/properties/${property.slug}`}
                  articleSlug={articleSlug}
                  eventName="journal_property_click"
                  metadata={{ property: property.slug, block: "property" }}
                  className="j-button"
                  variant="primary"
                >
                  View property details
                </JournalTrackedLink>
                {block.note ? <p className="j-embed-note">{block.note}</p> : null}
              </div>
            );
          }

          case "faq":
            if (!block.items.length) return null;
            return (
              <section className="j-faq" key={index} aria-label="Frequently asked questions">
                <h2>Frequently asked questions</h2>
                {block.items.map((item, i) => (
                  <details key={i}>
                    <summary>{item.question}</summary>
                    <p>{renderInline(item.answer, articleSlug)}</p>
                  </details>
                ))}
              </section>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import JsonLd from "@/app/components/JsonLd";
import ProtectedImage from "@/app/components/ProtectedImage";
import TrackedWhatsAppLink from "@/app/components/TrackedWhatsAppLink";
import BulkOrderOffer from "@/app/components/BulkOrderOffer";
import PaintQuoteForm from "./PaintQuoteForm";
import PaintProjectCart from "./PaintProjectCart";
import PaintCartBar from "./PaintCartBar";
import ProductLink from "./ProductLink";
import { getPaintProducts } from "@/lib/queries";
import { paintProducts as fallbackPaintProducts } from "@/app/lib/data";
import { absoluteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { PAINT_WHATSAPP_DISPLAY } from "@/lib/paintContact";
import styles from "./paint-projects.module.css";

const TITLE = "Volttam Paints | Paint Solutions for Building Projects";
const DESCRIPTION =
  "Explore Volttam paints for residential, commercial, and development projects. Tell us about your requirements and request a paint quotation.";

export const metadata: Metadata = {
  ...pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/paint-projects",
    ogImage: "/assets/building-hero.jpg",
  }),
  title: { absolute: TITLE },
};

type DisplayProduct = {
  productId: string;
  name: string;
  desc: string;
  price: string;
  img: string | null;
  gradient: string;
};

type ProductMeta = {
  group: "interior" | "exterior";
  groupLabel: string;
  category: string;
  use: string;
  order: number;
};

type PaintProjectsPageProps = {
  searchParams: Promise<{
    products?: string | string[];
    quantity?: string | string[];
  }>;
};

function firstSearchParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

const PRODUCT_META: Record<string, ProductMeta> = {
  emulsion: {
    group: "interior",
    groupLabel: "Interior walls",
    category: "Interior paint",
    use: "Interior walls",
    order: 1,
  },
  matt: {
    group: "interior",
    groupLabel: "Interior walls",
    category: "Interior paint",
    use: "High-end interiors",
    order: 2,
  },
  satin: {
    group: "interior",
    groupLabel: "Interior walls",
    category: "Interior paint",
    use: "Premium interior spaces",
    order: 3,
  },
  screeding: {
    group: "exterior",
    groupLabel: "Concrete & exterior",
    category: "Screeding paint",
    use: "Foundations, floors & exterior walls",
    order: 4,
  },
};

const FALLBACK_PRODUCTS: DisplayProduct[] = fallbackPaintProducts.map((product) => ({
  productId: product.id,
  name: product.name,
  desc: product.desc,
  price: product.price,
  img: null,
  gradient: product.gradient,
}));

function metaFor(productId: string): ProductMeta {
  return (
    PRODUCT_META[productId] ?? {
      group: "interior",
      groupLabel: "Paint range",
      category: "Paint",
      use: "Ask us where it fits",
      order: 99,
    }
  );
}

function Arrow() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={styles.arrow}
    >
      <path
        d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export default async function PaintProjectsPage({
  searchParams,
}: PaintProjectsPageProps) {
  const [params, liveProducts] = await Promise.all([
    searchParams,
    getPaintProducts(),
  ]);
  const initialProducts = firstSearchParam(params.products);
  const initialQuantity = firstSearchParam(params.quantity);

  const products: DisplayProduct[] = (
    liveProducts.length > 0 ? liveProducts : FALLBACK_PRODUCTS
  )
    .map((product) => ({
      productId: product.productId,
      name: product.name,
      desc: product.desc,
      price: product.price,
      img: product.img,
      gradient: product.gradient,
    }))
    .sort((a, b) => metaFor(a.productId).order - metaFor(b.productId).order);

  const groups = (["interior", "exterior"] as const)
    .map((key) => {
      const items = products.filter((product) => metaFor(product.productId).group === key);
      return {
        key,
        label: items[0] ? metaFor(items[0].productId).groupLabel : key,
        items,
      };
    })
    .filter((group) => group.items.length > 0);

  const satin = products.find((product) => product.productId === "satin");
  const swatchProducts = ["screeding", "matt", "satin"]
    .map((id) => products.find((product) => product.productId === id))
    .filter((product): product is DisplayProduct => Boolean(product));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl("/paint-projects")}#webpage`,
        url: absoluteUrl("/paint-projects"),
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": `${absoluteUrl("/")}#website` },
        about: { "@id": `${absoluteUrl("/")}#organization` },
        primaryImageOfPage: absoluteUrl("/assets/building-hero.jpg"),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${absoluteUrl("/paint-projects")}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Paint Projects",
            item: absoluteUrl("/paint-projects"),
          },
        ],
      },
      {
        "@type": "Service",
        "@id": `${absoluteUrl("/paint-projects")}#service`,
        name: "Paint project quotations",
        serviceType: "Paint supply and project quotation",
        description:
          "Quotation support for residential, commercial, contractor and property development paint projects.",
        provider: { "@id": `${absoluteUrl("/")}#organization` },
        areaServed: [
          { "@type": "City", name: "Lagos" },
          { "@type": "Country", name: "Nigeria" },
        ],
      },
    ],
  };

  return (
    <>
      <Header ctaHref="#quote" ctaLabel="Request a Quote" />
      <main className={styles.page}>
        {/* A — Hero */}
        <section className={styles.hero} aria-labelledby="paint-projects-title">
          <div className={styles.container}>
            <div className={styles.heroInner}>
              <div className={styles.heroCopy}>
                <p className={styles.eyebrowOnDark}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  VOLTTAM PAINTS · PAINT FOR EVERY PROJECT
                </p>
                <h1 id="paint-projects-title" className={styles.heroTitle}>
                  The Right Paint
                  <br />
                  Makes All the
                  <br />
                  <span className={styles.heroAccent}>Difference.</span>
                </h1>
                <p className={styles.heroLead}>
                  Whether you&apos;re building a new property, renovating a home,
                  or sourcing paint for a larger development, choosing the right
                  finish matters. Explore Volttam&apos;s paint range and tell us
                  about your project. We&apos;ll help you find the right options
                  for your needs.
                </p>
                <div className={styles.heroActions}>
                  <Link href="#quote" className={styles.primaryButton}>
                    Request a Quote <Arrow />
                  </Link>
                  <Link href="#paints" className={styles.ghostButton}>
                    Browse Paint Range
                  </Link>
                </div>
                <p className={styles.heroMicrocopy}>
                  Planning a larger project? Tell us what you need and request a
                  quotation tailored to your requirements.
                </p>
              </div>

              <div className={styles.heroVisual}>
                <div className={styles.heroFrame}>
                  <Image
                    src="/frames/f39.jpg"
                    alt="A completed Volttam residence finished with Volttam paint"
                    fill
                    priority
                    sizes="(max-width: 900px) 92vw, 520px"
                    className={styles.heroImage}
                  />
                  <span className={styles.heroFrameShade} aria-hidden="true" />
                </div>
                {satin && (
                  <Link href="/paint#satin" className={styles.heroProduct}>
                    <span className={styles.heroProductThumb}>
                      {satin.img ? (
                        <ProtectedImage
                          src={satin.img}
                          alt={`Volttam ${satin.name} paint product`}
                          fill
                          sizes="64px"
                          style={{ objectFit: "cover" }}
                        />
                      ) : (
                        <span
                          className={styles.heroProductSwatch}
                          style={{ background: satin.gradient }}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className={styles.heroProductText}>
                      <strong>Volttam {satin.name}</strong>
                      <span>{satin.desc}</span>
                    </span>
                    <Arrow />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* B — Project types */}
        <section className={styles.projects} id="projects" aria-labelledby="projects-heading">
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <div className={styles.sectionHeadCopy}>
                <p className={styles.eyebrow}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  PROJECT TYPES
                </p>
                <h2 id="projects-heading">
                  Paint Solutions for the Projects That Matter
                </h2>
              </div>
              <p className={styles.sectionLead}>
                Every project has different requirements. Start with what
                you&apos;re working on, and let us help you explore suitable paint
                options.
              </p>
            </div>

            <div className={styles.projectGrid}>
              <Link
                href="#quote"
                className={`${styles.projectCard} ${styles.projectResidential}`}
              >
                <Image
                  src="/frames/f39.jpg"
                  alt="Volttam residential property"
                  fill
                  sizes="(max-width: 760px) 92vw, (max-width: 1040px) 48vw, 680px"
                  className={styles.projectImage}
                />
                <span className={styles.projectShade} aria-hidden="true" />
                <span className={styles.projectTop}>
                  <span className={styles.projectNumber}>01</span>
                  <span className={styles.projectTag}>RESIDENTIAL</span>
                </span>
                <span className={styles.projectBody}>
                  <span className={styles.projectTitle}>Residential Projects</span>
                  <span className={styles.projectCopy}>
                    For new homes, apartments, renovations, and property
                    improvements.
                  </span>
                  <span className={styles.projectCta}>
                    Request a quote <Arrow />
                  </span>
                </span>
              </Link>

              <Link
                href="#quote"
                className={`${styles.projectCard} ${styles.projectCommercial}`}
              >
                <span className={styles.commercialArt} aria-hidden="true">
                  <svg width="190" height="150" viewBox="0 0 190 150" fill="none">
                    <path
                      d="M22 134V70h44v64M66 134V42h48v92M114 134V82h50v52M10 134h172M33 84h22M33 101h22M33 118h22M78 58h24M78 76h24M78 94h24M78 112h24M126 98h26M126 116h26"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                    <path d="M52 30h12v16H52zM140 60h10v22h-10z" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                </span>
                <span className={styles.projectTop}>
                  <span className={styles.projectNumber}>02</span>
                  <span className={styles.projectTag}>COMMERCIAL</span>
                </span>
                <span className={styles.projectBody}>
                  <span className={styles.projectTitle}>Commercial Buildings</span>
                  <span className={styles.projectCopy}>
                    For offices, retail spaces, business premises, and other
                    commercial properties.
                  </span>
                  <span className={styles.projectCta}>
                    Request a quote <Arrow />
                  </span>
                </span>
              </Link>

              <Link
                href="#paints"
                className={`${styles.projectCard} ${styles.projectContractors}`}
              >
                <span className={styles.swatchArt} aria-hidden="true">
                  {swatchProducts.map((product, index) => (
                    <span
                      key={product.productId}
                      className={styles.swatchBar}
                      style={{
                        background: product.gradient,
                        transform: `rotate(${(index - 1) * 5}deg)`,
                      }}
                    />
                  ))}
                </span>
                <span className={styles.projectTop}>
                  <span className={styles.projectNumber}>03</span>
                  <span className={styles.projectTag}>TRADE</span>
                </span>
                <span className={styles.projectBody}>
                  <span className={styles.projectTitle}>Contractors &amp; Painters</span>
                  <span className={styles.projectCopy}>
                    For professionals sourcing paint for active projects and
                    upcoming jobs.
                  </span>
                  <span className={styles.projectCta}>
                    Explore paint options <Arrow />
                  </span>
                </span>
              </Link>

              <Link
                href="#quote"
                className={`${styles.projectCard} ${styles.projectDevelopments}`}
              >
                <Image
                  src="/assets/building-sketch.png"
                  alt="Architectural sketch of a Volttam property development"
                  fill
                  sizes="(max-width: 760px) 92vw, (max-width: 1040px) 48vw, 680px"
                  className={styles.projectSketch}
                />
                <span className={styles.projectTop}>
                  <span className={styles.projectNumber}>04</span>
                  <span className={styles.projectTag}>DEVELOPMENTS</span>
                </span>
                <span className={styles.projectBody}>
                  <span className={styles.projectTitle}>Property Developments</span>
                  <span className={styles.projectCopy}>
                    For developers coordinating materials and finishes across
                    larger building projects.
                  </span>
                  <span className={styles.projectCta}>
                    Request a quote <Arrow />
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* C — Product discovery */}
        <section
          className={styles.products}
          id="paints"
          aria-labelledby="paints-heading"
        >
          <div className={styles.container}>
            <div className={styles.productLayout}>
              <div className={styles.productIntro}>
                <p className={styles.eyebrow}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  THE RANGE
                </p>
                <h2 id="paints-heading">Find the Right Paint for Your Project</h2>
                <p className={styles.sectionLead}>
                  Request a quote for project quantities and current pricing.
                  If you only need a small quantity or a specific variant,
                  choose it below and add it to the cart.
                </p>

                <div className={styles.quickGuide}>
                  <p className={styles.quickGuideTitle}>QUICK GUIDE</p>
                  <div>
                    <span>Interior walls</span>
                    <strong>Emulsion · Matt · Satin</strong>
                  </div>
                  <div>
                    <span>Concrete &amp; exterior</span>
                    <strong>Screeding</strong>
                  </div>
                  <div>
                    <span>High-end interiors</span>
                    <strong>Matt · Satin</strong>
                  </div>
                </div>

                <Link href="/paint" className={styles.textLink}>
                  Browse the full paint range <Arrow />
                </Link>
              </div>

              <div className={styles.productList}>
                {groups.map((group) => (
                  <div key={group.key} className={styles.productGroup}>
                    <p className={styles.productGroupLabel}>
                      {group.label}
                      <span>{String(group.items.length).padStart(2, "0")}</span>
                    </p>
                    {group.items.map((product) => {
                      const meta = metaFor(product.productId);
                      return (
                        <div key={product.productId} className={styles.productRow}>
                          <div
                            className={styles.productSwatch}
                            style={{ background: product.gradient }}
                          >
                            {product.img ? (
                              <ProtectedImage
                                src={product.img}
                                alt={`Volttam ${product.name} paint product`}
                                fill
                                sizes="88px"
                                style={{ objectFit: "cover" }}
                              />
                            ) : (
                              <span className={styles.swatchSheen} aria-hidden="true" />
                            )}
                          </div>
                          <div className={styles.productContent}>
                            <div className={styles.productTitleRow}>
                              <h3>{product.name}</h3>
                              <span>{meta.use}</span>
                            </div>
                            <p>{product.desc}</p>
                          </div>
                          <div className={styles.productAside}>
                            <div className={styles.productPriceWrap}>
                              <span className={styles.productPrice}>{product.price}</span>
                              <span className={styles.priceLabel}>Catalogue price</span>
                            </div>
                            <PaintProjectCart
                              productId={product.productId}
                              name={product.name}
                              price={product.price}
                            />
                            <ProductLink
                              href={`/paint#${product.productId}`}
                              name={product.name}
                              category={meta.category}
                              className={styles.productLink}
                            >
                              View details <Arrow />
                            </ProductLink>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
                <p className={styles.priceNote}>
                  Prices are per 20-litre bucket. Orders of 200 buckets or more
                  qualify for a 20% discount on the product subtotal; smaller
                  orders are charged at standard prices. Request a quote for
                  project quantities.
                </p>
                <BulkOrderOffer compact />
              </div>
            </div>
          </div>
        </section>

        {/* D — Why choose Volttam */}
        <section className={styles.why} aria-labelledby="why-heading">
          <div className={styles.container}>
            <div className={styles.whyLayout}>
              <div className={styles.whyIntro}>
                <p className={styles.eyebrowOnDark}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  WHY VOLTTAM
                </p>
                <h2 id="why-heading">Make Your Next Paint Purchase with Confidence</h2>
                <p>
                  Choosing paint is about more than colour. It&apos;s about
                  finding options that suit your project, understanding what you
                  need, and getting the information required to move forward.
                </p>
                <Link href="#quote" className={styles.goldTextLink}>
                  Discuss your project <Arrow />
                </Link>
              </div>

              <ol className={styles.whyList}>
                <li>
                  <span className={styles.whyNumber}>01</span>
                  <div>
                    <h3>Options for Your Project</h3>
                    <p>
                      Explore available products and finishes based on the needs
                      of your building or renovation.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.whyNumber}>02</span>
                  <div>
                    <h3>Support with Your Selection</h3>
                    <p>
                      Tell us about your project and ask questions about suitable
                      products, quantities, and finishes.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.whyNumber}>03</span>
                  <div>
                    <h3>A Clearer Quotation Process</h3>
                    <p>
                      Share the details of your requirements so the team can
                      respond with relevant product and pricing information.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* E — How it works */}
        <section className={styles.how} aria-labelledby="how-heading">
          <div className={styles.container}>
            <div className={styles.howHead}>
              <div>
                <p className={styles.eyebrow}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  HOW IT WORKS
                </p>
                <h2 id="how-heading">Getting a Quote Should Be Simple</h2>
              </div>
              <Link href="#quote" className={styles.darkButton}>
                Start Your Quote Request <Arrow />
              </Link>
            </div>

            <ol className={styles.steps}>
              <li>
                <span className={styles.stepKicker}>STEP 1</span>
                <span className={styles.stepNumber}>01</span>
                <h3>Tell Us About Your Project</h3>
                <p>
                  Share your project type, location, and the paint requirements
                  you already know.
                </p>
              </li>
              <li>
                <span className={styles.stepKicker}>STEP 2</span>
                <span className={styles.stepNumber}>02</span>
                <h3>Discuss Your Requirements</h3>
                <p>
                  Provide details about the products, quantities, or finishes you
                  are considering. If you are unsure, explain what you need help
                  with.
                </p>
              </li>
              <li>
                <span className={styles.stepKicker}>STEP 3</span>
                <span className={styles.stepNumber}>03</span>
                <h3>Receive Your Quotation</h3>
                <p>
                  Submit your enquiry so the Volttam team can review your
                  requirements and respond with relevant information.
                </p>
              </li>
            </ol>
          </div>
        </section>

        {/* F — Primary quotation form */}
        <section className={styles.quoteSection} id="quote" aria-labelledby="quote-heading">
          <div className={styles.container}>
            <div className={styles.quoteLayout}>
              <div className={styles.quoteAside}>
                <p className={styles.eyebrowOnDark}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  REQUEST A QUOTE
                </p>
                <h2 id="quote-heading">Tell Us About Your Project</h2>
                <p className={styles.quoteAsideLead}>
                  Give us a few details about what you&apos;re working on. The
                  more we know about your requirements, the easier it is to direct
                  your enquiry appropriately.
                </p>

                <div className={styles.asideGuide}>
                  <p className={styles.asideGuideTitle}>HELPFUL TO INCLUDE</p>
                  <ul>
                    <li>Project type and location</li>
                    <li>Products or finishes you are considering</li>
                    <li>Estimated quantities, if you know them</li>
                  </ul>
                </div>

                <div className={styles.asideContact}>
                  <span>Prefer email or phone?</span>
                  <a href="mailto:hello@volttam.com">hello@volttam.com</a>
                  <a href="tel:+2348126949927">+234 812 694 9927</a>
                </div>

                <TrackedWhatsAppLink
                  location="quote_panel"
                  className={styles.asideWhatsApp}
                  message="Hello Volttam, I'm enquiring about paint for a project and would like to discuss suitable products and request a quotation."
                >
                  <WhatsAppIcon size={19} />
                  Chat with Volttam
                </TrackedWhatsAppLink>
              </div>

              <div className={styles.quoteFormWrap}>
                <PaintQuoteForm
                  key={`${initialProducts}\u0000${initialQuantity}`}
                  initialProducts={initialProducts}
                  initialQuantity={initialQuantity}
                />
              </div>
            </div>
          </div>
        </section>

        {/* G — WhatsApp */}
        <section className={styles.whatsapp} aria-labelledby="whatsapp-heading">
          <div className={styles.container}>
            <div className={styles.waBand}>
              <span className={styles.waIcon} aria-hidden="true">
                <WhatsAppIcon size={30} />
              </span>
              <div className={styles.waCopy}>
                <h2 id="whatsapp-heading">
                  Prefer to Discuss Your Project Directly?
                </h2>
                <p>
                  Have a question about paint options or an upcoming project?
                  Contact the Volttam team through WhatsApp to discuss your
                  requirements.
                </p>
                <p className={styles.waNumber}>
                  WhatsApp {PAINT_WHATSAPP_DISPLAY}
                </p>
              </div>
              <TrackedWhatsAppLink
                location="whatsapp_section"
                className={styles.whatsAppButton}
              >
                Chat with Volttam <Arrow />
              </TrackedWhatsAppLink>
            </div>
          </div>
        </section>

        {/* H — Final CTA */}
        <section className={styles.finalCta} aria-labelledby="final-cta-heading">
          <div className={styles.container}>
            <div className={styles.finalInner}>
              <div>
                <p className={styles.eyebrowOnDark}>
                  <span className={styles.eyebrowLine} aria-hidden="true" />
                  START A CONVERSATION
                </p>
                <h2 id="final-cta-heading">
                  Planning Your Next Project? Let&apos;s Talk Paint.
                </h2>
                <p>
                  Share your requirements with Volttam and take the next step
                  towards choosing the right paint for your project.
                </p>
              </div>
              <div className={styles.finalActions}>
                <Link href="#quote" className={styles.primaryButton}>
                  Request a Quote <Arrow />
                </Link>
                <Link href="#paints" className={styles.ghostButton}>
                  Browse Paint Range
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <PaintCartBar />
      <JsonLd data={schema} />
    </>
  );
}

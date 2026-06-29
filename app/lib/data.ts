export interface Property {
  slug: string;
  name: string;
  status: string;
  statusLabel: string;
  statusColor: "green" | "gold" | "muted";
  location: string;
  price: string;
  priceShort: string;
  beds: number | null;
  baths: number | null;
  area: string | null;
  img: string;
  imgPos: string;
  description: string;
  overlay: string | null;
  features: string[];
  gallery: string[];
}

export interface PaintProduct {
  id: string;
  name: string;
  desc: string;
  longDesc: string;
  price: string;
  gradient: string;
  features: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  property: string | null;
  avatar: string | null;
}

export const properties: Property[] = [
  {
    slug: "skyline-twin-duplex",
    name: "Skyline Twin Duplex",
    status: "READY",
    statusLabel: "READY TO MOVE IN",
    statusColor: "green",
    location: "Lekki Phase 1, Lagos",
    price: "₦450,000,000",
    priceShort: "₦450M",
    beds: 5,
    baths: 6,
    area: "540m²",
    img: "/assets/building-hero.jpg",
    imgPos: "center 30%",
    description:
      "Smart twin duplex with floor-to-ceiling glazing, private balconies and a Volttam satin finish throughout—move-in ready, fully serviced.",
    overlay: null,
    features: [
      "Floor-to-ceiling glazing",
      "Private balconies",
      "Volttam satin finish",
      "Fully serviced",
      "Smart home wiring",
      "Generator backup",
    ],
    gallery: ["/assets/building-hero.jpg", "/assets/building-2.png", "/assets/building-3.png"],
  },
  {
    slug: "cove-terraces",
    name: "Cove Terraces",
    status: "SELLING",
    statusLabel: "NOW SELLING",
    statusColor: "gold",
    location: "Ikoyi, Lagos",
    price: "₦620,000,000",
    priceShort: "₦620M",
    beds: 4,
    baths: 5,
    area: null,
    img: "/assets/building-3.png",
    imgPos: "center 18%",
    description:
      "Exclusive terraces in the heart of Ikoyi, finished to the highest Volttam standard. Designed for those who expect the very best.",
    overlay: null,
    features: [
      "Prime Ikoyi location",
      "Exclusive terrace layout",
      "Premium Volttam finish",
      "24/7 security",
      "Swimming pool",
    ],
    gallery: ["/assets/building-3.png", "/assets/building-hero.jpg", "/assets/building-2.png"],
  },
  {
    slug: "aurora-heights",
    name: "Aurora Heights",
    status: "UPCOMING",
    statusLabel: "Q4 2026",
    statusColor: "muted",
    location: "Victoria Island, Lagos",
    price: "From ₦380,000,000",
    priceShort: "From ₦380M",
    beds: null,
    baths: null,
    area: null,
    img: "/assets/building-sketch.png",
    imgPos: "center 28%",
    description:
      "A landmark tower rising on Victoria Island. Every unit finished in Volttam paint, every detail engineered to a standard that endures.",
    overlay: "IN CONSTRUCTION",
    features: [
      "Victoria Island prime location",
      "Mixed-use development",
      "Volttam paint throughout",
      "Rooftop amenities",
      "Underground parking",
    ],
    gallery: ["/assets/building-sketch.png", "/assets/building-2.png", "/assets/building-hero.jpg"],
  },
];

export const paintProducts: PaintProduct[] = [
  {
    id: "screeding",
    name: "Screeding",
    desc: "Superior coverage",
    longDesc:
      "Professional-grade screeding paint delivers superior coverage and protection for concrete and masonry surfaces. Ideal for foundations, floors, and exterior walls.",
    price: "₦8,500",
    gradient: "linear-gradient(135deg,#cdc3af,#a89d85)",
    features: ["Superior coverage", "Weather resistant", "Fast drying", "Concrete & masonry"],
  },
  {
    id: "emulsion",
    name: "Emulsion",
    desc: "Rich colour",
    longDesc:
      "Rich pigmentation for interior walls, delivering vibrant colour that stays true over time. Our emulsion is low-VOC and easy to apply.",
    price: "₦16,000",
    gradient: "linear-gradient(135deg,#dbe3d8,#b7c6b6)",
    features: ["Rich pigmentation", "Interior use", "Low VOC", "Easy application"],
  },
  {
    id: "matt",
    name: "Matt",
    desc: "Noise insulation",
    longDesc:
      "Premium matt finish with micro-fibre technology that delivers a flat, luxurious look and acoustic benefits. Perfect for high-end interiors.",
    price: "₦42,000",
    gradient: "linear-gradient(135deg,#1f6b3d,#0e3d22)",
    features: ["Flat luxurious finish", "Acoustic benefits", "Premium formula", "High-end interiors"],
  },
  {
    id: "satin",
    name: "Satin",
    desc: "Silky sheen",
    longDesc:
      "Our signature satin finish — the same coating on every Volttam residence — brings a silky sheen that is easy to clean and built to last.",
    price: "₦65,000",
    gradient: "linear-gradient(135deg,#3a9a6c,#1d6b43)",
    features: ["Silky sheen", "Easy to clean", "Used in every Volttam home", "Premium spaces"],
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Adaeze Okonkwo",
    role: "Homeowner",
    quote:
      "The quality of finish on my home is beyond what I expected. Every surface is perfect — Volttam delivered exactly what they promised.",
    property: "Skyline Twin Duplex",
    avatar: null,
  },
  {
    id: "2",
    name: "Emeka Nwosu",
    role: "Interior Designer, Lagos",
    quote:
      "I specify Volttam Satin on all my premium projects. The sheen, durability and consistency batch-to-batch is unmatched in the Nigerian market.",
    property: null,
    avatar: null,
  },
  {
    id: "3",
    name: "Funke Adeyemi",
    role: "Real Estate Developer",
    quote:
      "We have partnered with Volttam on three developments now. Their paint and their professionalism on the build side are both first-rate.",
    property: "Cove Terraces",
    avatar: null,
  },
];

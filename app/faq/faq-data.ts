export type FaqItem = {
  q: string;
  a: string;
};

export const propertiesFaqs: FaqItem[] = [
  {
    q: "What documents do I need to purchase a property?",
    a: "You will need a valid government-issued ID (NIN, International Passport or Driver's Licence), proof of funds or a bank statement, and a completed expression of interest form. For mortgage-backed purchases, additional lender documentation will apply. Our team will guide you through the full process.",
  },
  {
    q: "Do you offer a payment plan?",
    a: "Yes. Volttam offers flexible developer payment plans: typically 30–40% initial deposit with the balance spread over 12 to 24 months. Specific plan terms vary by property — contact our sales team for a personalised payment schedule.",
  },
  {
    q: "Can I inspect the property before committing?",
    a: "Absolutely. We encourage all prospective buyers to visit in person. Use the 'Book a Viewing' button on any property page to schedule a guided tour at your convenience.",
  },
  {
    q: "Are the properties freehold or leasehold?",
    a: "All Volttam properties are sold with a Deed of Assignment and a Governor's Consent, giving you the strongest form of title available in Lagos State.",
  },
  {
    q: "What is included in the purchase price?",
    a: "The purchase price includes the property, all Volttam paint finishes, fitted kitchen, built-in wardrobes, and generator connection. Legal fees and stamp duty are charged separately.",
  },
];

export const paintFaqs: FaqItem[] = [
  {
    q: "How much paint do I need?",
    a: "A general rule: 1 litre of Volttam emulsion or satin covers approximately 10m² per coat on a smooth wall. Measure your total wall area (perimeter × height, minus doors and windows) and divide by 10. For screeding, coverage is closer to 6–8m² per litre. Our paint calculator on the Paint page can help.",
  },
  {
    q: "What is the difference between emulsion, matt and satin finishes?",
    a: "Emulsion is a water-based interior paint ideal for bedrooms and living rooms. Matt gives a flat, non-reflective finish that hides imperfections and has acoustic benefits — ideal for premium interiors. Satin has a subtle sheen that is easy to clean, making it perfect for kitchens, bathrooms and high-traffic areas.",
  },
  {
    q: "Do you offer a bulk-order discount?",
    a: "Yes. Orders of 200 buckets or more qualify for a 20% discount on the eligible product subtotal. For smaller orders, standard product prices apply. All VOLTTAM paints are sold in 20-litre buckets.",
  },
  {
    q: "Do you deliver paint outside Lagos?",
    a: "Yes. We ship to major cities across Nigeria including Abuja, Port Harcourt and Ibadan. Delivery timelines and costs vary by location — contact us for a quote.",
  },
  {
    q: "Can I order a custom colour?",
    a: "Our current range covers our four signature finishes. Custom tinting is available for bulk orders of 20 litres or more — reach out to our team to discuss your requirements.",
  },
  {
    q: "Can I order paint samples before buying?",
    a: "Yes. We offer 250ml sample pots of all our finishes. Contact us or use the 'Order Sample' button on the Paint page.",
  },
];

export const allFaqs: FaqItem[] = [...propertiesFaqs, ...paintFaqs];

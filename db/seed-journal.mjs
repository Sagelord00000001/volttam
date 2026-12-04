import path from 'node:path';
import { neon } from '@neondatabase/serverless';

// Next.js loads .env.local for the app, but plain `node` invocations do not.
try {
  process.loadEnvFile(path.join(process.cwd(), '.env.local'));
} catch {
  // Fall back to an already-exported DATABASE_URL.
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error(
    'DATABASE_URL is not set. Add it to .env.local or export it before running this script.',
  );
  process.exit(1);
}

/**
 * Editorial seed data. Run only after db/migrate-neon.mjs has created the
 * journal tables. Safe to re-run: every row uses a stable slug and upserts.
 *
 * Content is deliberately grounded in existing Volttam products, URLs and the
 * approved 200-bucket discount rule. No stats, testimonials or property claims
 * are invented.
 */

const sql = neon(databaseUrl);
const now = new Date().toISOString();
const later = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

const AUTHOR = {
  slug: 'chukwuebuka-sage',
  name: 'Chukwuebuka Sage',
  role: 'CTO and founder of Aelionix (getaelionix.com)',
  bio: 'Build to dominate.',
  profileUrl: 'https://getaelionix.com',
};

const CATEGORIES = [
  { slug: 'paint-guides', name: 'Paint & Finishing', description: 'Practical guidance on choosing, estimating and maintaining Volttam paint.' },
  { slug: 'property-guides', name: 'Property & Investment', description: 'Straight answers for people buying or developing property in Lagos.' },
  { slug: 'construction-insights', name: 'Construction Insights', description: 'Planning, finishing and maintenance decisions that affect a building for years.' },
  { slug: 'volttam-projects', name: 'Volttam Projects', description: 'Project updates and behind-the-scenes looks at Volttam work.' },
];

const TAGS = [
  'paint-quantity', 'paint-calculator', 'interior-finishes', 'bulk-orders',
  'pricing', 'property-buying', 'lagos', 'finishing', 'maintenance', 'planning',
];

const posts = [
  {
    "slug": "how-to-calculate-paint-for-a-room",
    "title": "How to Calculate Paint for a Room in Nigeria",
    "excerpt": "A practical way to estimate wall area, choose the right bucket size and avoid buying more paint than your project needs.",
    "categorySlug": "paint-guides",
    "tags": [
      "paint-quantity",
      "paint-calculator",
      "planning"
    ],
    "featuredImage": "/assets/building-hero.jpg",
    "featuredImageAlt": "A finished interior showing even paint coverage and clean edges",
    "seoTitle": "Calculate Paint for a Room in Nigeria",
    "seoDescription": "Learn how to calculate paint for a room, measure wall area and plan 20-litre Volttam buckets for Nigerian homes and projects.",
    "focusKeyword": "calculate paint for a room",
    "relatedKeywords": [
      "paint calculator Nigeria",
      "how much paint for a room",
      "20 litre paint coverage",
      "cost to paint a room in Lagos",
      "paint quantity estimation",
      "how many buckets of paint"
    ],
    "relatedProducts": [
      "emulsion",
      "matt",
      "satin"
    ],
    "relatedProperties": [],
    "featured": true,
    "status": "published",
    "primaryCta": {
      "label": "Use the paint calculator",
      "href": "/paint#calculator"
    },
    "secondaryCta": {
      "label": "Request a paint quote",
      "href": "/paint-projects#quote"
    },
    "body": [
      {
        "type": "paragraph",
        "text": "To calculate paint for a room, start with the wall area rather than a guess. A simple measurement routine helps you estimate the number of 20-litre buckets, compare finishes and avoid buying more paint than the project needs."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Step 1: measure the room"
      },
      {
        "type": "paragraph",
        "text": "Measure the length, width and ceiling height in metres. For a rectangular room, the wall area is roughly 2 × (length + width) × height. A room measuring 4 m by 5 m with a 3 m ceiling has about 54 square metres of wall area before openings are deducted."
      },
      {
        "type": "table",
        "headers": [
          "Measurement",
          "Example"
        ],
        "rows": [
          [
            "Length",
            "4 m"
          ],
          [
            "Width",
            "5 m"
          ],
          [
            "Height",
            "3 m"
          ],
          [
            "Wall area",
            "2 × (4 + 5) × 3 = 54 m²"
          ]
        ]
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Step 2: subtract doors and windows"
      },
      {
        "type": "paragraph",
        "text": "Doors and windows do not usually need paint. Measure each opening and subtract the area from the wall total. A standard door is roughly 0.8 m by 2.1 m, but use the actual measurement rather than a rule of thumb."
      },
      {
        "type": "paragraph",
        "text": "For the example room, subtracting one door and one large window might bring the paintable area to around 48 square metres. That figure is a better starting point than the raw wall total."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Working across multiple rooms"
      },
      {
        "type": "paragraph",
        "text": "For a whole apartment, calculate each room separately and add the totals. A single average can hide small rooms, wardrobes and bathrooms that need different products. Keep a simple schedule with the room name, wall area, ceiling area, number of coats and the finish."
      },
      {
        "type": "paragraph",
        "text": "A manual estimate is useful because it shows where the numbers come from. The paint calculator is faster and reduces arithmetic errors, especially when several rooms are involved. Use both: calculate one room by hand, then run the full schedule through the calculator and compare the results."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Step 3: account for coats"
      },
      {
        "type": "paragraph",
        "text": "Most projects need more than one coat, and the number depends on the surface, the colour change and the product. If two coats are specified, multiply the paintable area by two. A dramatic colour change or a porous surface may need additional preparation or coverage."
      },
      {
        "type": "callout",
        "tone": "note",
        "title": "Coverage is not a fixed number",
        "text": "Coverage varies with surface texture, porosity, application method and the number of coats. Treat any estimate as a planning figure and confirm the final quantity with your installer or the Volttam team."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Step 4: convert the estimate into buckets"
      },
      {
        "type": "paragraph",
        "text": "Volttam paint is supplied in 20-litre buckets. The [paint calculator](/paint#calculator) turns your room measurements into a starting bucket estimate. Use that result to plan the order, then adjust for the actual surface conditions and the painter’s advice."
      },
      {
        "type": "paragraph",
        "text": "Do not buy the exact estimate and nothing else. A small allowance for touch-ups, cutting in and minor wastage is sensible. At the same time, avoid over-ordering simply because the buckets are available; storage and handling have a cost."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Step 5: choose the finish before you price the job"
      },
      {
        "type": "paragraph",
        "text": "The finish affects both the look and the budget. Emulsion is the general interior choice; matt gives a flat, premium appearance; satin adds a gentle sheen. Compare the options in the [finish guide](/journal/emulsion-matt-or-satin-interior-finish) before you finalise quantities."
      },
      {
        "type": "product",
        "productId": "emulsion",
        "note": "A common choice for general interior wall finishes."
      },
      {
        "type": "product",
        "productId": "matt",
        "note": "Consider for premium interiors where a flat look is wanted."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Do not forget primer and undercoat"
      },
      {
        "type": "paragraph",
        "text": "The topcoat estimate is not the whole paint order. New plaster, repaired walls and strong colour changes may need a primer or undercoat. Ask the installer whether these products are required and add them to the schedule. They are part of the job even if they are not the final colour."
      },
      {
        "type": "paragraph",
        "text": "Primer can also affect coverage. A porous or uneven surface may absorb more topcoat than a properly sealed surface, which is why the cheapest preparation is rarely the cheapest finish."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "What the calculator cannot see"
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          "The actual condition of the walls",
          "How porous the surface is",
          "Whether a primer or undercoat is needed",
          "The painter's application method",
          "The number of colours and cut-in areas"
        ]
      },
      {
        "type": "paragraph",
        "text": "Use the calculator as a starting point, not a substitute for a site assessment. For a full building or a multi-phase project, a paint schedule is more reliable than a single room calculation."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Buying for a larger project?"
      },
      {
        "type": "paragraph",
        "text": "Volttam’s 20% bulk paint discount applies only to qualifying orders of 200 buckets or more. Smaller orders use standard product prices. If the room-by-room estimate adds up to a project quantity, use the [project quote form](/paint-projects#quote) to request a written quotation."
      },
      {
        "type": "cta",
        "label": "Calculate your buckets",
        "href": "/paint#calculator",
        "variant": "primary",
        "note": "Enter your room dimensions to get a starting estimate."
      },
      {
        "type": "cta",
        "label": "Request a project quote",
        "href": "/paint-projects#quote",
        "variant": "secondary"
      },
      {
        "type": "heading",
        "level": 2,
        "text": "A simple measurement checklist"
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Measure each room",
          "Subtract doors and windows",
          "Multiply by the number of coats",
          "Check the finish and surface condition",
          "Add a small touch-up allowance",
          "Confirm with the calculator and your installer"
        ]
      },
      {
        "type": "faq",
        "items": [
          {
            "question": "How do I calculate paint for a room?",
            "answer": "Measure the wall area, subtract doors and windows, multiply by the number of coats, then convert the result into 20-litre buckets. Confirm the estimate with the paint calculator and your installer."
          },
          {
            "question": "How many coats should I plan for?",
            "answer": "Follow the product and installer specification. Two coats are common, but porous surfaces, repairs or a strong colour change may need more preparation or additional coverage."
          },
          {
            "question": "Does the calculator include the ceiling?",
            "answer": "Measure the ceiling separately and add it to the wall area if it is being painted. The wall formula does not include the ceiling."
          },
          {
            "question": "Can I use one bucket for multiple rooms?",
            "answer": "A bucket can be used across rooms if the same product and colour are specified, but plan the full quantity before starting. Stopping and restarting can affect colour consistency."
          },
          {
            "question": "Does the 20% bulk discount apply below 200 buckets?",
            "answer": "No. The 20% bulk paint discount applies only to qualifying orders of 200 buckets or more. Standard prices apply below that threshold."
          }
        ]
      }
    ]
  },
  {
    "slug": "emulsion-matt-or-satin-interior-finish",
    "title": "Emulsion vs Matt vs Satin: Choosing the Right Interior Finish",
    "excerpt": "A practical comparison of Volttam Emulsion, Matt and Satin paints — how they look, how they handle light, and where each finish fits.",
    "categorySlug": "paint-guides",
    "tags": [
      "interior-finishes",
      "finishing"
    ],
    "featuredImage": "/assets/building-hero.jpg",
    "featuredImageAlt": "Neatly finished interior wall with a calm, even colour",
    "seoTitle": "Emulsion vs Matt vs Satin Paint",
    "seoDescription": "Compare emulsion vs matt vs satin paint for Nigerian interiors. See how each Volttam finish looks, reflects light and suits different rooms.",
    "focusKeyword": "emulsion vs matt vs satin",
    "relatedKeywords": [
      "emulsion paint price Lagos",
      "matt vs satin paint",
      "best interior paint Nigeria",
      "washable paint for walls",
      "interior wall finish",
      "satin paint for living room"
    ],
    "relatedProducts": [
      "emulsion",
      "matt",
      "satin"
    ],
    "relatedProperties": [],
    "featured": false,
    "status": "published",
    "primaryCta": {
      "label": "See Volttam paint prices",
      "href": "/paint"
    },
    "secondaryCta": {
      "label": "Request a paint quote",
      "href": "/paint-projects#quote"
    },
    "body": [
      {
        "type": "paragraph",
        "text": "Choosing between emulsion, matt and satin is really a question about how the room should look, how much light it gets and how often the walls need cleaning. This guide compares emulsion vs matt vs satin using the Volttam range, so you can match the finish to the room instead of choosing from a colour card alone."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "The short answer"
      },
      {
        "type": "paragraph",
        "text": "Emulsion is the practical all-round interior choice. Matt gives a flatter, quieter look with less reflection. Satin adds a gentle sheen and is often used where a more wipeable surface is useful. None of them is universally better; the right choice depends on the room."
      },
      {
        "type": "table",
        "headers": [
          "Finish",
          "Look",
          "Light",
          "Best fit"
        ],
        "rows": [
          [
            "Emulsion",
            "Rich colour, general interior",
            "Moderate",
            "Bedrooms, living areas, general walls"
          ],
          [
            "Matt",
            "Flat, soft, premium",
            "Low reflection",
            "Feature walls, low-traffic premium rooms"
          ],
          [
            "Satin",
            "Silky sheen",
            "Higher reflection",
            "Living spaces, high-touch areas, trim"
          ]
        ]
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Emulsion: the dependable base"
      },
      {
        "type": "paragraph",
        "text": "Volttam Emulsion is built for interior walls where rich pigmentation and easy application matter. It is a sensible starting point for bedrooms, living rooms and general wall areas. The finish keeps colour clear without adding a strong sheen."
      },
      {
        "type": "product",
        "productId": "emulsion"
      },
      {
        "type": "paragraph",
        "text": "Use emulsion when the priority is colour and a straightforward interior finish. If the wall is exposed to frequent handling or repeated cleaning, compare it with satin before deciding."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Matt: quiet and flat"
      },
      {
        "type": "paragraph",
        "text": "A matt finish absorbs more light than a sheen finish, which gives the wall a softer, more uniform appearance. That can be useful in rooms where you want the colour to feel calm and the surface to recede."
      },
      {
        "type": "product",
        "productId": "matt"
      },
      {
        "type": "paragraph",
        "text": "Volttam positions Matt as a premium interior finish with acoustic benefits. The flat look is attractive in low-traffic spaces, but flat finishes can show marks more readily than a sheen. Confirm the cleaning routine with your installer before using it in busy family areas."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Satin: a gentle sheen"
      },
      {
        "type": "paragraph",
        "text": "Satin reflects a little more light and gives the wall a subtle sheen. It is often chosen for living spaces and areas where a surface that is easier to wipe is useful. The sheen can also make a room feel brighter, especially where natural light is limited."
      },
      {
        "type": "product",
        "productId": "satin"
      },
      {
        "type": "paragraph",
        "text": "Because satin shows more reflection, surface preparation matters. Filling, sanding and priming should be finished properly before the topcoat, or imperfections can become more visible."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "How to choose by room"
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          "Bedrooms: emulsion or matt where a calm, flat look is wanted.",
          "Living rooms: satin where light and easier cleaning matter; matt where a softer look is preferred.",
          "Hallways and high-touch areas: satin is often the more practical starting point.",
          "Ceilings: matt or emulsion, usually in a lighter colour to soften the room.",
          "Feature walls: matt can make a strong colour feel more controlled."
        ]
      },
      {
        "type": "callout",
        "tone": "tip",
        "title": "Test the finish in the room",
        "text": "A colour card cannot show how a finish will react to the light in your room. Ask for a sample and view it on the actual wall, in daylight and at night."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Common mistakes when comparing finishes"
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Choosing a finish before considering the room's light and traffic.",
          "Using matt everywhere because it looks premium on a sample, then finding it harder to clean in busy areas.",
          "Assuming a higher sheen always means a better finish. Sheen is a design choice, not a quality ranking.",
          "Skipping surface preparation. The finish cannot hide poor filling or sanding.",
          "Buying the topcoat before confirming the primer and undercoat system."
        ]
      },
      {
        "type": "heading",
        "level": 2,
        "text": "What about price?"
      },
      {
        "type": "paragraph",
        "text": "The three finishes sit at different price points in the Volttam range. Check the [paint page](/paint) for current per-bucket prices and remember that the full job includes preparation, labour and the number of coats. A cheaper bucket is not cheaper if it needs an extra coat or fails early."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "When to ask for help"
      },
      {
        "type": "paragraph",
        "text": "If the project has several rooms, different light levels or a tight maintenance plan, ask for a specification instead of buying finish by finish. Share the room schedule and the look you want; the team can recommend a combination."
      },
      {
        "type": "cta",
        "label": "See the Volttam paint range",
        "href": "/paint",
        "variant": "primary",
        "note": "Prices are shown per 20-litre bucket."
      },
      {
        "type": "cta",
        "label": "Request a project quote",
        "href": "/paint-projects#quote",
        "variant": "secondary"
      },
      {
        "type": "faq",
        "items": [
          {
            "question": "Which is better, emulsion or matt?",
            "answer": "Neither is automatically better. Emulsion is a practical general interior choice; matt gives a flatter, more premium look with less reflection. Match the finish to the room and the maintenance plan."
          },
          {
            "question": "Is satin paint washable?",
            "answer": "Satin is generally easier to wipe than a flat matt, but no paint should be treated as stain-proof. Clean spills promptly and confirm the recommended cleaning method for the product."
          },
          {
            "question": "Can I use emulsion on ceilings?",
            "answer": "Yes, emulsion can be used on ceilings. A lighter colour is often chosen to soften the room, and the surface should be properly prepared before painting."
          },
          {
            "question": "Can I mix finishes in one room?",
            "answer": "Yes. Many projects use a flatter finish on ceilings or feature walls and a more wipeable finish on high-touch walls. Test samples in the actual light before committing."
          },
          {
            "question": "Can I request a paint sample?",
            "answer": "Yes. Use the [contact page](/contact?interest=paint) to ask about samples and the right finish for your rooms."
          }
        ]
      }
    ]
  },
  {
    "slug": "questions-to-ask-before-buying-property-in-lagos",
    "title": "Buying Property in Lagos: Questions to Ask Before You Pay",
    "excerpt": "A due-diligence checklist for buying property in Lagos — documents, payment terms, approvals, site visits and the questions to ask before you commit.",
    "categorySlug": "property-guides",
    "tags": [
      "property-buying",
      "lagos",
      "planning"
    ],
    "featuredImage": "/assets/building-hero.jpg",
    "featuredImageAlt": "Volttam residential building exterior in Lagos",
    "seoTitle": "Buying Property in Lagos: Questions to Ask",
    "seoDescription": "Buying property in Lagos? Ask these questions about title documents, approvals, payment plans, delivery and site visits before you pay.",
    "focusKeyword": "buying property in Lagos",
    "relatedKeywords": [
      "questions before buying property",
      "property due diligence Lagos",
      "documents to check before buying land",
      "cost of finishing a house in Lagos",
      "buying land in Lagos",
      "new property developments Lagos"
    ],
    "relatedProducts": [],
    "relatedProperties": [
      "voltte-residence",
      "cove-terraces"
    ],
    "featured": false,
    "status": "published",
    "primaryCta": {
      "label": "View Volttam properties",
      "href": "/properties"
    },
    "secondaryCta": {
      "label": "Book a viewing",
      "href": "/contact?interest=viewing"
    },
    "body": [
      {
        "type": "paragraph",
        "text": "Buying property in Lagos is a major decision, and the questions you ask early can save months of uncertainty later. This checklist covers the practical areas to clarify before you pay a deposit: documents, approvals, payment terms, delivery, site conditions and the true cost of finishing the property."
      },
      {
        "type": "callout",
        "tone": "note",
        "title": "Not legal advice",
        "text": "This guide is a starting point for conversations with the seller, your lawyer, your surveyor and your financial adviser. Verify every document independently before paying."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "1. Who owns the property?"
      },
      {
        "type": "paragraph",
        "text": "Ask who the current owner is and whether the seller is acting for themselves or for a company. Request the ownership documents and confirm the seller’s authority to sell. A developer selling a new project should be able to explain the entity that holds the land and the approval under which the project is being built."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "2. What documents support the title?"
      },
      {
        "type": "paragraph",
        "text": "The documents depend on the property and the location. Ask for the title document, survey plan, building approval and any relevant consent or allocation letter. Do not rely on photocopies alone; your lawyer should verify the documents with the relevant authorities."
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          "Title document or certificate of occupancy, where applicable",
          "Survey plan",
          "Building approval and planning permits",
          "Deed of assignment or sublease",
          "Company registration documents if the seller is a company"
        ]
      },
      {
        "type": "heading",
        "level": 2,
        "text": "3. What exactly is included in the price?"
      },
      {
        "type": "paragraph",
        "text": "Confirm the unit, parking, finishes, fittings and any extras included in the quoted price. Ask whether the price covers the land, the building, the finishing package or only a shell. Get the inclusions in writing so there is no disagreement later."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "4. What is the payment schedule?"
      },
      {
        "type": "paragraph",
        "text": "Ask for the full payment plan, not only the initial deposit. Understand the milestones, due dates, currency, receipt process and what happens if a payment is late. If the developer offers a payment plan, ask whether there are fees or conditions attached."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "5. What approvals exist for the development?"
      },
      {
        "type": "paragraph",
        "text": "For a new development, ask about planning approval, building approval and any conditions attached to them. A beautiful render is not evidence of approval. Your lawyer and surveyor should confirm that the project is properly authorised."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "6. Can you visit the site?"
      },
      {
        "type": "paragraph",
        "text": "A site visit shows access, drainage, surrounding development and actual progress. Visit at different times if possible, and ask about the condition of the road, power and water. If the property is off-plan, ask for the construction schedule and the stage payments tied to it."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "7. What are the ongoing costs?"
      },
      {
        "type": "paragraph",
        "text": "Ask about service charges, estate levies, utilities, maintenance fees and any other recurring costs. A property can be affordable to buy and expensive to hold. Get the current figures and ask how they are reviewed."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "8. What happens after payment?"
      },
      {
        "type": "paragraph",
        "text": "Clarify the documentation you will receive, the timeline for handover and the process for transferring the property into your name. Ask what happens if the developer delays delivery, and make sure the remedy is written into the agreement."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "9. What will it cost to finish the property?"
      },
      {
        "type": "paragraph",
        "text": "If the property is being sold unfinished, budget for finishing before you commit. Painting, flooring, kitchen, bathroom, electrical fittings and external works can add significantly to the total. Use the [paint calculator](/paint#calculator) to estimate quantities, and get written quotes for the major items."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "10. Does the property fit your plan?"
      },
      {
        "type": "paragraph",
        "text": "Think about how you will use the property: living, renting, reselling or holding. Check the neighbourhood, access, title status and resale demand. The cheapest property is not always the best value if it is difficult to sell or rent."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "A practical due-diligence sequence"
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Ask for the documents and review them with your lawyer.",
          "Confirm the seller's authority and the property's approval status.",
          "Visit the site and inspect access, drainage and progress.",
          "Compare the payment plan and ongoing costs.",
          "Budget for finishing and any immediate repairs.",
          "Put every material promise in the sale agreement before paying."
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "Never rely on verbal promises",
        "text": "Availability, documentation status, completion dates and returns should be evidenced in writing. If a claim cannot be verified, treat it as unresolved."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Volttam properties in Lagos"
      },
      {
        "type": "paragraph",
        "text": "Volttam’s current residential listings are in Ajah, Lagos. If you are comparing new homes, view the available properties and ask the same questions of every developer, including Volttam. A site visit and a clear document trail are part of the decision."
      },
      {
        "type": "property",
        "slug": "voltte-residence",
        "note": "A Volttam residential listing in Ajah, Lagos."
      },
      {
        "type": "property",
        "slug": "cove-terraces",
        "note": "A Volttam residential listing in Ajah, Lagos."
      },
      {
        "type": "cta",
        "label": "View available properties",
        "href": "/properties",
        "variant": "primary"
      },
      {
        "type": "cta",
        "label": "Book a viewing",
        "href": "/contact?interest=viewing",
        "variant": "secondary"
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Plan the finishing before you commit"
      },
      {
        "type": "paragraph",
        "text": "The purchase price is only one part of the budget. If the property needs painting, ask for a paint schedule and a written quote before you finalise the plan. Volttam can help with the paint quantity and product specification, and the [bulk paint discount](/journal/bulk-paint-orders-200-buckets) applies only to qualifying orders of 200 buckets or more."
      },
      {
        "type": "faq",
        "items": [
          {
            "question": "What documents should I check before buying property in Lagos?",
            "answer": "Ask for the title document, survey plan, building approval, deed of assignment or sublease and any relevant consent. Your lawyer should verify the documents independently before you pay."
          },
          {
            "question": "Is a survey plan enough?",
            "answer": "No. A survey plan shows the extent and location of the land, but it does not replace title verification, approval checks or a search at the relevant land registry."
          },
          {
            "question": "Should I pay before seeing the property?",
            "answer": "No. Visit the site and complete your due diligence before paying a deposit. If distance makes that impossible, appoint a trusted representative and your own lawyer."
          },
          {
            "question": "How much should I budget for finishing?",
            "answer": "It depends on the property and the specification. Get itemised quotes for painting, flooring, kitchen, bathroom and external works rather than relying on a single estimate."
          },
          {
            "question": "Can Volttam help with paint after purchase?",
            "answer": "Yes. Volttam supplies screeding, emulsion, matt and satin paint in 20-litre buckets. Use the [paint page](/paint) to compare products or request a project quote."
          }
        ]
      }
    ]
  },
  {
    "slug": "bulk-paint-orders-200-buckets",
    "title": "Bulk Paint Discount: How the 200-Bucket Rule Works",
    "excerpt": "How the Volttam 20% bulk paint discount works, what counts toward the 200-bucket minimum, and how to request a written quote.",
    "categorySlug": "paint-guides",
    "tags": [
      "bulk-orders",
      "pricing"
    ],
    "featuredImage": "/assets/building-hero.jpg",
    "featuredImageAlt": "Stacked paint buckets prepared for a bulk project order",
    "seoTitle": "Bulk Paint Discount: 200-Bucket Rule",
    "seoDescription": "The Volttam bulk paint discount is 20% on qualifying orders of 200 buckets or more. See how the 200-bucket rule works and request a quote.",
    "focusKeyword": "bulk paint discount",
    "relatedKeywords": [
      "bulk paint price Nigeria",
      "200 buckets of paint",
      "bulk paint supplier Lagos",
      "20% paint discount",
      "20 litre paint bucket price",
      "contractor paint pricing Nigeria"
    ],
    "relatedProducts": [
      "screeding",
      "emulsion",
      "matt"
    ],
    "relatedProperties": [],
    "featured": false,
    "status": "published",
    "primaryCta": {
      "label": "Request a bulk paint quote",
      "href": "/paint-projects#quote"
    },
    "secondaryCta": {
      "label": "See the Volttam paint range",
      "href": "/paint"
    },
    "body": [
      {
        "type": "paragraph",
        "text": "A bulk paint discount can change the economics of a large project, but only when the order qualifies. At Volttam, the 20% bulk paint discount applies to qualifying orders of 200 buckets or more. Orders below that threshold use standard product prices."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "What the 200-bucket rule means"
      },
      {
        "type": "paragraph",
        "text": "The threshold is based on the total number of 20-litre buckets in the order, not the number of product lines or the size of the invoice. If the combined qualifying quantity reaches 200 buckets, the 20% discount can apply to the eligible product subtotal. A single product or a mix of qualifying Volttam paints can be included."
      },
      {
        "type": "paragraph",
        "text": "That distinction matters for contractors, developers and project managers who buy across several finishes. A project may need emulsion for interior walls, matt for premium rooms and screeding for concrete surfaces. The bucket count is what determines eligibility, so it helps to build the full paint schedule before placing separate orders."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "How the discount is calculated"
      },
      {
        "type": "paragraph",
        "text": "The discount is calculated against the eligible product subtotal. Delivery, installation or other charges are not part of the paint subtotal, so they should not be used to judge whether the 200-bucket threshold has been met. The final figures should always be confirmed in a written quotation."
      },
      {
        "type": "table",
        "headers": [
          "Order size",
          "What happens"
        ],
        "rows": [
          [
            "1–199 buckets",
            "Standard product prices"
          ],
          [
            "200 buckets",
            "20% bulk paint discount applies to qualifying products"
          ],
          [
            "250 or 500 buckets",
            "The same 20% rate applies; the quote uses the actual quantities"
          ]
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "No discount below 200 buckets",
        "text": "Volttam does not advertise or apply the 20% bulk paint discount to orders below 200 buckets. A 199-bucket order is priced at standard rates."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Who the bulk discount is for"
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          "Contractors buying for multiple sites or phases",
          "Developers finishing residential or commercial projects",
          "Interior designers and project managers coordinating a full paint schedule",
          "Facility teams planning maintenance or repainting work"
        ]
      },
      {
        "type": "paragraph",
        "text": "The offer is not limited to a single product. It is designed for genuine project quantities, where the total order reaches the threshold. If your quantity is close to 200 buckets, it is worth checking the complete schedule before placing separate orders."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Why the threshold is measured in buckets"
      },
      {
        "type": "paragraph",
        "text": "Paint is sold in 20-litre buckets, so the bucket count is the clearest unit for both the buyer and the supplier. It avoids confusion between litres, kilograms and different pack sizes. It also makes the offer consistent across the range: a mixed order can be assessed on the same basis whether the project uses emulsion, matt, satin or screeding."
      },
      {
        "type": "paragraph",
        "text": "If you are comparing quotes from different suppliers, check the pack size before comparing the headline price. A lower price per bucket may not be lower per litre, and a discount that applies to a different pack size may not be equivalent. Compare the total delivered cost for the same specification."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Common bulk-order mistakes"
      },
      {
        "type": "list",
        "ordered": false,
        "items": [
          "Waiting until the last minute and splitting the order below 200 buckets.",
          "Forgetting to include a product in the schedule, then placing a second order that misses the threshold.",
          "Assuming delivery is included without confirming it in writing.",
          "Ordering more than the site can store safely."
        ]
      },
      {
        "type": "heading",
        "level": 2,
        "text": "How to request a bulk paint quote"
      },
      {
        "type": "paragraph",
        "text": "Start with your paint schedule: product names, quantities and the destination. If you do not have a final schedule, share the room or project measurements and the finishes you are considering. Volttam can help turn that into a bucket estimate."
      },
      {
        "type": "paragraph",
        "text": "Use the [project quote form](/paint-projects#quote) to send the details. The team will confirm product availability, pricing and delivery. For a smaller order, use the [paint range](/paint) and standard checkout path instead."
      },
      {
        "type": "cta",
        "label": "Request a bulk paint quote",
        "href": "/paint-projects#quote",
        "variant": "primary",
        "note": "Include your product mix and quantities for a faster response."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "What to confirm in the quotation"
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "The exact products and quantities included",
          "Whether the 200-bucket threshold has been met",
          "The eligible subtotal and the 20% discount amount",
          "Delivery timing, destination and any additional charges",
          "The validity period of the quote"
        ]
      },
      {
        "type": "paragraph",
        "text": "A written quote removes ambiguity. It also gives your finance or procurement team a clear record of what was approved, which is useful when the order is large or split across several deliveries."
      },
      {
        "type": "product",
        "productId": "screeding",
        "note": "Screeding is often specified for concrete, floors and exterior walls."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Plan the order before you commit"
      },
      {
        "type": "paragraph",
        "text": "Bulk buying works best when the paint schedule is tied to the actual construction sequence. Ordering too early can create storage and handling problems; ordering too late can delay the finishing team. Confirm the delivery plan with the site manager before the order is placed."
      },
      {
        "type": "paragraph",
        "text": "If the project is phased, ask whether the quantities can be scheduled across deliveries without losing bulk eligibility. Any such arrangement should be confirmed in writing, with the qualifying quantity and delivery dates clearly stated."
      },
      {
        "type": "faq",
        "items": [
          {
            "question": "Does the bulk paint discount apply to 199 buckets?",
            "answer": "No. The 20% bulk paint discount applies only to qualifying orders of 200 buckets or more. Orders below 200 buckets use standard product prices."
          },
          {
            "question": "Can I mix products to reach 200 buckets?",
            "answer": "Yes, eligibility is based on the total number of qualifying 20-litre buckets in the order. Share your full product mix in the quote request so the team can confirm the calculation."
          },
          {
            "question": "Is the discount 20% on the whole invoice?",
            "answer": "The 20% applies to the eligible product subtotal for qualifying orders. Delivery and other charges are handled separately, and the written quote shows the calculation."
          },
          {
            "question": "Do I need a company account to request a bulk quote?",
            "answer": "No. Contractors, developers, designers and project teams can request a quote by sharing the required quantities and delivery details."
          }
        ]
      }
    ]
  },
  {
    "slug": "home-finishing-budget-checklist",
    "title": "A Practical Home Finishing Budget Checklist",
    "excerpt": "A working checklist for planning the finishing stage of a home build or renovation.",
    "categorySlug": "construction-insights",
    "tags": [
      "finishing",
      "planning",
      "maintenance"
    ],
    "featuredImage": "/assets/building-hero.jpg",
    "featuredImageAlt": "A building being prepared for final finishes",
    "seoTitle": "Home Finishing Budget Checklist",
    "seoDescription": "Plan the finishing stage of a home build with a practical checklist for surfaces, products, labour and maintenance.",
    "focusKeyword": "home finishing budget",
    "relatedKeywords": [],
    "relatedProducts": [],
    "relatedProperties": [],
    "featured": false,
    "status": "draft",
    "primaryCta": {
      "label": "Talk to Volttam",
      "href": "/contact"
    },
    "secondaryCta": {},
    "body": [
      {
        "type": "paragraph",
        "text": "Draft article. This checklist is kept in review until the editorial team confirms the final product and labour guidance."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "List every surface before pricing anything"
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Interior walls",
          "Exterior walls",
          "Concrete and masonry surfaces",
          "High-traffic areas"
        ]
      }
    ]
  },
  {
    "slug": "volttam-project-walkthrough",
    "title": "Inside a Volttam Project: From Structure to Finish",
    "excerpt": "A future project walkthrough showing how structure, surface preparation and finishing decisions connect.",
    "categorySlug": "volttam-projects",
    "tags": [
      "finishing",
      "planning"
    ],
    "featuredImage": "/assets/building-hero.jpg",
    "featuredImageAlt": "Volttam building exterior",
    "seoTitle": "Inside a Volttam Project",
    "seoDescription": "A scheduled project walkthrough from structure through surface preparation and final finishes.",
    "focusKeyword": "volttam project",
    "relatedKeywords": [],
    "relatedProducts": [],
    "relatedProperties": [],
    "featured": false,
    "status": "scheduled",
    "scheduledFor": "2027-11-30T20:53:20.382Z",
    "primaryCta": {
      "label": "View properties",
      "href": "/properties"
    },
    "secondaryCta": {},
    "body": [
      {
        "type": "paragraph",
        "text": "Scheduled article. It remains private until the scheduled publication date and editorial approval are complete."
      },
      {
        "type": "heading",
        "level": 2,
        "text": "Structure first"
      },
      {
        "type": "paragraph",
        "text": "A good finish starts with sound structure and careful surface preparation."
      }
    ]
  }
];

function json(value) {
  return JSON.stringify(value);
}

try {
  await sql`INSERT INTO journal_authors (slug, name, role, bio, avatar_url, profile_url, same_as, created_at, updated_at)
    VALUES (${AUTHOR.slug}, ${AUTHOR.name}, ${AUTHOR.role}, ${AUTHOR.bio}, NULL, ${AUTHOR.profileUrl}, ${json([AUTHOR.profileUrl])}, ${now}, ${now})
    ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, bio = EXCLUDED.bio, profile_url = EXCLUDED.profile_url, same_as = EXCLUDED.same_as, updated_at = EXCLUDED.updated_at`;
  console.log('journal author ✓');

  for (const category of CATEGORIES) {
    await sql`INSERT INTO journal_categories (slug, name, description, created_at)
      VALUES (${category.slug}, ${category.name}, ${category.description}, ${now})
      ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description`;
  }
  console.log('journal categories ✓');

  for (const tag of TAGS) {
    await sql`INSERT INTO journal_tags (slug, name, created_at)
      VALUES (${tag}, ${tag.replace(/-/g, ' ')}, ${now})
      ON CONFLICT (slug) DO NOTHING`;
  }
  console.log('journal tags ✓');

  for (const post of posts) {
    await sql`INSERT INTO journal_posts (
      slug, title, excerpt, body, author_slug, category_slug, tags,
      featured_image, featured_image_alt, seo_title, seo_description,
      focus_keyword, related_keywords, related_products, related_properties,
      status, scheduled_for, published_at, last_modified_at,
      featured, primary_cta, secondary_cta, created_at, updated_at
    ) VALUES (
      ${post.slug}, ${post.title}, ${post.excerpt}, ${json(post.body)}, ${AUTHOR.slug}, ${post.categorySlug}, ${json(post.tags)},
      ${post.featuredImage}, ${post.featuredImageAlt}, ${post.seoTitle}, ${post.seoDescription},
      ${post.focusKeyword}, ${json(post.relatedKeywords || [])}, ${json(post.relatedProducts || [])}, ${json(post.relatedProperties || [])},
      ${post.status}, ${post.scheduledFor ? post.scheduledFor : null}, ${post.status === 'published' ? now : null}, ${now},
      ${post.featured}, ${json(post.primaryCta || {})}, ${json(post.secondaryCta || {})}, ${now}, ${now}
    ) ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      excerpt = EXCLUDED.excerpt,
      body = EXCLUDED.body,
      author_slug = EXCLUDED.author_slug,
      category_slug = EXCLUDED.category_slug,
      tags = EXCLUDED.tags,
      featured_image = EXCLUDED.featured_image,
      featured_image_alt = EXCLUDED.featured_image_alt,
      seo_title = EXCLUDED.seo_title,
      seo_description = EXCLUDED.seo_description,
      focus_keyword = EXCLUDED.focus_keyword,
      related_keywords = EXCLUDED.related_keywords,
      related_products = EXCLUDED.related_products,
      related_properties = EXCLUDED.related_properties,
      status = EXCLUDED.status,
      scheduled_for = EXCLUDED.scheduled_for,
      last_modified_at = EXCLUDED.last_modified_at,
      featured = EXCLUDED.featured,
      primary_cta = EXCLUDED.primary_cta,
      secondary_cta = EXCLUDED.secondary_cta,
      updated_at = EXCLUDED.updated_at`;
  }
  console.log(`journal posts ✓ (${posts.length})`);

  console.log('\nJournal seed complete.');
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}

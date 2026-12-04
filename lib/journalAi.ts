/**
 * Optional, provider-independent drafting assistance.
 *
 * The API is edit-only: it returns suggestions for a human editor and never
 * writes to journal_posts or changes a workflow status. If no provider is
 * configured (or the provider fails), a deterministic local draft is returned
 * so the editorial workflow keeps working.
 */

export type JournalAiInput = {
  title: string;
  excerpt: string;
  focusKeyword: string;
  relatedKeywords: string[];
  audience: string;
  tone: string;
  notes: string;
};

export type JournalAiDraft = {
  provider: "openai-compatible" | "local";
  model?: string;
  generatedAt: string;
  headlineOptions: string[];
  metaDescription: string;
  outline: { heading: string; points: string[] }[];
  faq: { question: string; answer: string }[];
  distributionCaption: string;
};

const MAX = {
  title: 200,
  excerpt: 1000,
  focusKeyword: 120,
  audience: 120,
  tone: 80,
  notes: 2000,
};

function clean(value: unknown, max: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function stringArray(value: unknown, max: number, length: number): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).map((v) => clean(v, length)).filter(Boolean);
}

export function normalizeJournalAiInput(raw: Record<string, unknown>): JournalAiInput {
  return {
    title: clean(raw.title, MAX.title),
    excerpt: clean(raw.excerpt, MAX.excerpt),
    focusKeyword: clean(raw.focusKeyword, MAX.focusKeyword),
    relatedKeywords: stringArray(raw.relatedKeywords, 12, 80),
    audience: clean(raw.audience, MAX.audience) || "homeowners and project buyers in Lagos",
    tone: clean(raw.tone, MAX.tone) || "plain, practical and trustworthy",
    notes: clean(raw.notes, MAX.notes),
  };
}

function localDraft(input: JournalAiInput): JournalAiDraft {
  const topic = input.focusKeyword || input.title || "Volttam guide";
  const audience = input.audience;
  const note = input.notes ? ` ${input.notes}` : "";
  return {
    provider: "local",
    generatedAt: new Date().toISOString(),
    headlineOptions: [
      input.title || `${topic}: A Practical Guide`,
      `How to Approach ${topic} With Confidence`,
      `${topic}: What ${audience} Should Check First`,
    ].map((v) => clean(v, MAX.title)).filter(Boolean),
    metaDescription: clean(
      input.excerpt ||
        `A practical Volttam guide to ${topic} for ${audience}. Learn what to check, what to ask and what to do next.${note}`,
      320,
    ),
    outline: [
      {
        heading: `Why ${topic} matters`,
        points: ["Set out the decision the reader is trying to make.", "Name the costs and risks of getting it wrong."],
      },
      {
        heading: `What to check before you decide`,
        points: ["Give a short checklist.", "Explain what good evidence looks like.", "Link to the relevant Volttam product or property page."],
      },
      {
        heading: `Common mistakes`,
        points: ["List two or three mistakes in plain language.", "Explain the practical consequence of each."],
      },
      {
        heading: `Next step with Volttam`,
        points: ["Point the reader to the calculator, quote form, viewing booking or contact page."],
      },
    ],
    faq: [
      {
        question: `Where should I start with ${topic}?`,
        answer: `Start by writing down your exact requirement, then compare options against that list. Ask Volttam to confirm anything that is unclear.`,
      },
      {
        question: `Can Volttam help with ${topic}?`,
        answer: `Yes. Use the enquiry form at the end of this guide and tell us what you are planning.`,
      },
    ],
    distributionCaption: clean(`Practical guidance on ${topic} for ${audience} — from Volttam.`, 500),
  };
}

function parseProviderDraft(raw: unknown, model: string): JournalAiDraft | null {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!obj) return null;
  const outlineRaw = Array.isArray(obj.outline) ? obj.outline : [];
  const faqRaw = Array.isArray(obj.faq) ? obj.faq : [];

  return {
    provider: "openai-compatible",
    model,
    generatedAt: new Date().toISOString(),
    headlineOptions: stringArray(obj.headlineOptions, 6, 200),
    metaDescription: clean(obj.metaDescription, 320),
    outline: outlineRaw.slice(0, 10).map((item) => {
      const section = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      return { heading: clean(section.heading, 200), points: stringArray(section.points, 8, 400) };
    }).filter((section) => section.heading),
    faq: faqRaw.slice(0, 8).map((item) => {
      const entry = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      return { question: clean(entry.question, 300), answer: clean(entry.answer, 1200) };
    }).filter((entry) => entry.question && entry.answer),
    distributionCaption: clean(obj.distributionCaption, 500),
  };
}

export async function generateJournalDraft(input: JournalAiInput): Promise<JournalAiDraft> {
  const baseUrl = process.env.JOURNAL_AI_BASE_URL?.replace(/\/$/, "");
  const apiKey = process.env.JOURNAL_AI_API_KEY;
  const model = process.env.JOURNAL_AI_MODEL || "gpt-4o-mini";

  if (!baseUrl || !apiKey) return localDraft(input);

  const prompt = `You are an editor assisting Volttam, a Lagos-based paint and property company. Return ONLY valid JSON with keys: headlineOptions (array of 3 strings), metaDescription (string under 160 chars), outline (array of 4 objects {heading, points: string[]}), faq (array of 3 objects {question, answer}), distributionCaption (string). Plain, factual language. Do not invent statistics, credentials, prices, project claims or guarantees. Do not write finished article prose.

Working title: ${input.title}
Excerpt: ${input.excerpt}
Focus keyword: ${input.focusKeyword}
Related keywords: ${input.relatedKeywords.join(", ")}
Audience: ${input.audience}
Tone: ${input.tone}
Editor notes: ${input.notes}`;

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 1600,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("AI provider returned no content");
    const parsed = parseProviderDraft(JSON.parse(content), model);
    if (!parsed) throw new Error("AI provider returned an unusable draft");
    return parsed;
  } catch (err) {
    console.warn("[journalAi] provider unavailable — using local draft", err);
    return localDraft(input);
  }
}

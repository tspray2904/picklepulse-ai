export interface KnowledgeDocument {
  id: string;
  title: string;
  category: "POLICY" | "EQUIPMENT_SPEC" | "COURT_RULES" | "MEMBERSHIP";
  content: string;
  metadata: Record<string, any>;
  keywords: string[];
}

// Pre-seeded company documentation chunks for the RAG pipeline
let knowledgeBase: KnowledgeDocument[] = [
  {
    id: "kb-1",
    title: "Club Rainout & Inclement Weather Policy",
    category: "POLICY",
    content: `POLICY #4: RAINOUT & WEATHER CANCELLATIONS.
Outdoor courts (Courts 4, 5, and 6) are subject to weather cancellations.
1. If rain occurs or is forecasted with >75% probability within 2 hours of a scheduled slot, players may cancel without penalty.
2. Players receive 100% instant club credit balance, which can be applied to future bookings or pro shop purchases.
3. If an indoor court (Courts 1, 2, or 3) is vacant, staff will offer a free direct reschedule to the indoor court before issuing credits.`,
    metadata: { ruleId: "POL-04", effectiveDate: "2026-01-01" },
    keywords: ["rain", "weather", "outdoor", "refund", "credit", "cancel", "shower", "storm"],
  },
  {
    id: "kb-2",
    title: "Demo Paddle Rental Program & Purchase Credit",
    category: "POLICY",
    content: `POLICY #9: DEMO PADDLE RENTAL PROGRAM.
1. Players can rent up to 2 high-performance demo paddles per session for a flat fee of $10.00.
2. 100% of the demo rental fee ($10.00) is credited back toward the purchase of any new paddle from the Pro Shop if bought within 14 calendar days.
3. Any rental paddle returned cracked, broken, or missing the edge guard is subject to a $50.00 damage fee unless covered by Club Member Protection.`,
    metadata: { ruleId: "POL-09", creditDays: 14 },
    keywords: ["demo", "paddle", "rental", "fee", "10", "credit", "purchase", "damage", "selkirk", "joola"],
  },
  {
    id: "kb-3",
    title: "Joola Perseus 3S 16mm Paddle Specifications",
    category: "EQUIPMENT_SPEC",
    content: `EQUIPMENT SPECIFICATION: JOOLA PERSEUS 3S 16MM (Ben Johns Signature).
- Core: 16mm Reactive Polymer Honeycomb for elite control and dampening.
- Surface: Charged Carbon Surface (Friction-enhanced for maximum topspin).
- Weight: 7.8 - 8.2 oz (Midweight).
- Grip Size: 4.25 in (Feel-Tec Pure Grip).
- USAPA Approved: Yes, approved for all sanctioned tournament play.
- Best For: Intermediate to Advanced players looking for controlled resets, spin generation, and tennis elbow protection due to vibration dampening.`,
    metadata: { sku: "PAD-JLA-PER-01", price: 249.99, level: "intermediate_pro" },
    keywords: ["joola", "perseus", "3s", "spin", "control", "16mm", "tennis elbow", "ben johns", "carbon"],
  },
  {
    id: "kb-4",
    title: "Selkirk Vanguard Power Air Invikta Specifications",
    category: "EQUIPMENT_SPEC",
    content: `EQUIPMENT SPECIFICATION: SELKIRK VANGUARD POWER AIR INVIKTA.
- Core: 13mm SuperCore Polymer designed for explosive power and fast hands.
- Surface: QuadFlex 4-layer Hybrid Face (Carbon Fiber + Fiberglass blend).
- Edge: Edgeless Aero-DuraEdge design for minimal drag and high swing speed.
- Weight: 7.7 - 8.1 oz.
- Best For: Power baseline drivers, fast kitchen hand battles, and aggressive singles/doubles attackers.`,
    metadata: { sku: "PAD-SLK-AIR-02", price: 229.99, level: "power_attacker" },
    keywords: ["selkirk", "power air", "invikta", "power", "edgeless", "speed", "fast"],
  },
  {
    id: "kb-5",
    title: "Pickleball Court Dimensions & Line Marking Standard",
    category: "COURT_RULES",
    content: `COURT RULES & SPECIFICATIONS:
- Court Dimensions: 20 feet wide by 44 feet long for both singles and doubles play.
- Non-Volley Zone (The Kitchen): Extends 7 feet on each side of the net. Volleying while touching the kitchen line is a fault.
- Net Height: 36 inches at sidelines and 34 inches at center court.
- Indoor Court Surface: CushionX 9-layer acrylic polyurethane for joint protection.`,
    metadata: { ruleId: "SPEC-COURT" },
    keywords: ["kitchen", "dimensions", "rules", "line", "net", "height", "fault", "cushionx"],
  },
];

// Helper to chunk text into 500-token segments with overlap
export function chunkDocument(text: string, chunkSize = 500, overlap = 50): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let i = 0;
  while (i < words.length) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    chunks.push(chunk);
    i += chunkSize - overlap;
  }
  return chunks;
}

// Semantic RAG search simulator (Cosine / Keyword Similarity)
export function searchKnowledgeBase(query: string, topK = 2): KnowledgeDocument[] {
  const qTerms = query.toLowerCase().split(/\s+/);

  const scored = knowledgeBase.map((doc) => {
    let score = 0;
    qTerms.forEach((term) => {
      if (term.length < 3) return;
      if (doc.keywords.some((k) => k.includes(term) || term.includes(k))) score += 3;
      if (doc.title.toLowerCase().includes(term)) score += 2;
      if (doc.content.toLowerCase().includes(term)) score += 1;
    });
    return { doc, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.doc);
}

// Ingestion Queue entry point
export function ingestDocument(
  title: string,
  category: KnowledgeDocument["category"],
  content: string,
  metadata: Record<string, any> = {}
): KnowledgeDocument {
  const chunks = chunkDocument(content);
  const newDoc: KnowledgeDocument = {
    id: `kb-${Date.now()}`,
    title,
    category,
    content: chunks[0] || content,
    metadata,
    keywords: title.toLowerCase().split(/\s+/),
  };
  knowledgeBase.unshift(newDoc);
  return newDoc;
}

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
    title: "Quy định #4: Chính sách hoàn tiền & đổi lịch khi trời mưa",
    category: "POLICY",
    content: `QUY ĐỊNH #4: HỦY SÂN & HOÀN TÍN DỤNG DO THỜI TIẾT XẤU.
Các sân ngoài trời (Sân 4, Sân 5 và Sân 6) áp dụng chính sách bảo vệ thời tiết như sau:
1. Nếu trời mưa hoặc dự báo xác suất mưa >75% trong vòng 2 giờ trước khung giờ đặt, người chơi được quyền hủy sân miễn phí.
2. Khách hàng nhận lại 100% số dư tín dụng CLB ngay lập tức để đặt lịch khác hoặc mua hàng tại Pro Shop.
3. Nếu còn sân trong nhà trống (Sân 1, 2 hoặc 3), lễ tân sẽ ưu tiên hỗ trợ chuyển sang sân trong nhà miễn phí.`,
    metadata: { ruleId: "POL-04", effectiveDate: "2026-01-01" },
    keywords: [
      "mưa", "thời tiết", "ngoài trời", "hoàn tiền", "tín dụng", "hủy", "đổi lịch",
      "rain", "weather", "outdoor", "refund", "credit", "cancel", "shower", "storm",
    ],
  },
  {
    id: "kb-2",
    title: "Quy định #9: Chương trình thuê vợt dùng thử (Demo) & Khấu trừ khi mua",
    category: "POLICY",
    content: `QUY ĐỊNH #9: CHƯƠNG TRÌNH THUÊ VỢT DÙNG THỬ (DEMO).
1. Người chơi được thuê tối đa 2 cây vợt dùng thử cao cấp mỗi lượt với mức phí cố định 40.000đ.
2. 100% phí thuê vợt (40.000đ) được khấu trừ trực tiếp khi mua bất kỳ vợt mới nào tại Cửa hàng dụng cụ trong vòng 14 ngày.
3. Vợt thuê trả về bị nứt, gãy hoặc mất viền bảo vệ sẽ chịu phí bồi thường 1.200.000đ nếu chưa tham gia gói bảo vệ hội viên.`,
    metadata: { ruleId: "POL-09", creditDays: 14 },
    keywords: [
      "thuê", "vợt", "dùng thử", "khấu trừ", "mua vợt", "40000", "40k", "10", "tín dụng", "bồi thường",
      "demo", "paddle", "rental", "fee", "credit", "purchase", "damage", "selkirk", "joola",
    ],
  },
  {
    id: "kb-3",
    title: "Thông số kỹ thuật vợt Joola Perseus 3S 16mm",
    category: "EQUIPMENT_SPEC",
    content: `THÔNG SỐ KỸ THUẬT: JOOLA PERSEUS 3S 16MM (Phiên bản Ben Johns - Giá 5.500.000đ).
- Lõi: Polymer tổ ong 16mm giúp kiểm soát bóng và giảm rung chấn tối đa.
- Mặt vợt: Carbon nhám tăng ma sát tạo xoáy topspin vượt trội.
- Trọng lượng: 7.8 - 8.2 oz (Cân bằng).
- Chu vi tay cầm: 4.25 inch (Feel-Tec Pure Grip).
- Chuẩn thi đấu USAPA: Đạt chuẩn thi đấu giải chính thức.
- Phù hợp cho: Người chơi trung cấp đến chuyên nghiệp cần kiểm soát và bảo vệ khuỷu tay (hạn chế đau tay tennis elbow).`,
    metadata: { sku: "PAD-JLA-PER-01", price: 5500000, level: "intermediate_pro" },
    keywords: [
      "joola", "perseus", "3s", "xoáy", "kiểm soát", "16mm", "đau khuỷu tay", "giảm chấn",
      "spin", "control", "tennis elbow", "ben johns", "carbon",
    ],
  },
  {
    id: "kb-4",
    title: "Thông số kỹ thuật vợt Selkirk Vanguard Power Air Invikta",
    category: "EQUIPMENT_SPEC",
    content: `THÔNG SỐ KỸ THUẬT: SELKIRK VANGUARD POWER AIR INVIKTA (Giá 4.900.000đ).
- Lõi: SuperCore Polymer 13mm tối ưu lực đánh bùng nổ và phản xạ nhanh trên lưới.
- Mặt vợt: Lai 4 lớp Carbon + Sợi thủy tinh QuadFlex.
- Viền: Thiết kế không viền Aero-DuraEdge giảm lực cản không khí, tăng tốc độ vung vợt.
- Trọng lượng: 7.7 - 8.1 oz.
- Phù hợp cho: Lối đánh tấn công mạnh mẽ từ cuối sân và xử lý tốc độ cao ở khu vực gần lưới.`,
    metadata: { sku: "PAD-SLK-AIR-02", price: 4900000, level: "power_attacker" },
    keywords: [
      "selkirk", "power air", "invikta", "lực đánh", "tấn công", "không viền", "tốc độ",
      "power", "edgeless", "speed", "fast",
    ],
  },
  {
    id: "kb-5",
    title: "Quy chuẩn kích thước sân Pickleball & Luật khu vực bếp (Kitchen)",
    category: "COURT_RULES",
    content: `QUY CHUẨN SÂN THI ĐẤU PICKLEBALL:
- Kích thước sân: Rộng 20 feet (6,10 m) x Dài 44 feet (13,41 m) cho cả đánh đơn và đánh đôi.
- Khu vực cấm vô-lê (Kitchen): Rộng 7 feet (2,13 m) tính từ lưới về mỗi bên. Đánh bóng trên không khi chạm vạch Kitchen là phạm lỗi.
- Chiều cao lưới: 36 inch ở hai cột bên và 34 inch ở chính giữa lưới.
- Mặt sân trong nhà: Lớp phủ CushionX 9 lớp bảo vệ khớp gối cho người chơi.`,
    metadata: { ruleId: "SPEC-COURT" },
    keywords: [
      "kích thước", "sân", "luật", "lưới", "chiều cao", "vạch", "lỗi", "bếp",
      "kitchen", "dimensions", "rules", "line", "net", "height", "fault", "cushionx",
    ],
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

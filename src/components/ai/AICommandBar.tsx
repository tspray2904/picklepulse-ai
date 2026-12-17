"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  AlertTriangle,
  RefreshCw,
  Layers,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { GapCategory } from "@/lib/feedback/feedbackStore";

interface ActionProposal {
  toolName: string;
  parameters: any;
  proposalText: string;
  actionButtonText: string;
}

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  actionProposal?: ActionProposal;
  isActionExecuted?: boolean;
  correspondingUserPrompt?: string;
}

const PARAM_LABELS_VIET: Record<string, string> = {
  sku: "Mã hàng",
  tenSanPham: "Tên sản phẩm",
  soLuongNhap: "Số lượng nhập",
  tongGiaVon: "Tổng giá vốn (VNĐ)",
  maToChuc: "Mã đơn vị CLB",
  maDatSan: "Mã đặt sân",
  nguoiChoi: "Người chơi",
  san: "Sân",
  khungGio: "Khung giờ",
  soTienHoan: "Số tiền hoàn",
};

function renderSimpleBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-bold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export function AICommandBar() {
  const { isAICopilotOpen, setAICopilotOpen, activeTab, activeRole } = useApp();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Step 21: Feedback state tracking
  const [feedbackMap, setFeedbackMap] = useState<
    Record<string, { rating: "THUMBS_UP" | "THUMBS_DOWN"; comment?: string }>
  >({});
  const [activeFeedbackModalMsgId, setActiveFeedbackModalMsgId] = useState<string | null>(null);
  const [selectedGapCategory, setSelectedGapCategory] = useState<GapCategory>("RAG_GAP");
  const [negativeComment, setNegativeComment] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m-1",
      sender: "ai",
      text: "Xin chào! Tôi là **Trợ lý AI PicklePulse**. Tôi nắm rõ nội quy sân, cảnh báo thời tiết và tình trạng tồn kho cửa hàng. Bạn cần hỗ trợ gì hôm nay?",
    },
  ]);

  const CONTEXT_VIET: Record<string, string> = {
    dashboard: "Tổng quan",
    courts: "Lịch sân",
    shop: "Cửa hàng dụng cụ",
    inventory: "Kho hàng",
    financials: "Phân tích tài chính",
    copilot: "Trợ lý AI",
  };

  const getContextChips = () => {
    switch (activeTab) {
      case "courts":
        return [
          "Kiểm tra dự báo mưa sân ngoài trời",
          "Hủy lịch sân của Lê Hải Yến và hoàn tiền",
          "Chính sách hoàn tiền khi trời mưa như thế nào?",
        ];
      case "inventory":
        return [
          "Nhập bổ sung tồn kho bóng sắp hết",
          "Vợt nào giúp giảm đau khuỷu tay tốt nhất?",
          "Chính sách khấu trừ 40.000đ thuê vợt dùng thử ra sao?",
        ];
      case "financials":
      case "dashboard":
      default:
        return [
          "Tóm tắt doanh thu và hiệu suất hôm nay",
          "Chính sách hoàn tiền khi trời mưa như thế nào?",
          "Kiểm tra hàng sắp hết & soạn đơn nhập kho",
        ];
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Step 21: Thumbs Up Feedback
  const handleThumbsUp = async (msg: Message) => {
    setFeedbackMap((prev) => ({
      ...prev,
      [msg.id]: { rating: "THUMBS_UP" },
    }));

    await fetch("/api/ai/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messageId: msg.id,
        prompt: msg.correspondingUserPrompt || "Hỏi đáp AI trực tiếp",
        responsePreview: msg.text,
        rating: "THUMBS_UP",
        userRole: activeRole,
      }),
    });
  };

  // Step 21: Thumbs Down Feedback Trigger
  const handleThumbsDownClick = (msgId: string) => {
    setActiveFeedbackModalMsgId(msgId);
    setSelectedGapCategory("RAG_GAP");
    setNegativeComment("");
  };

  const handleSubmitNegativeFeedback = async (msg: Message) => {
    setFeedbackMap((prev) => ({
      ...prev,
      [msg.id]: { rating: "THUMBS_DOWN", comment: negativeComment },
    }));
    setActiveFeedbackModalMsgId(null);

    await fetch("/api/ai/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messageId: msg.id,
        prompt: msg.correspondingUserPrompt || "Hỏi đáp AI trực tiếp",
        responsePreview: msg.text,
        rating: "THUMBS_DOWN",
        gapCategory: selectedGapCategory,
        userComments: negativeComment || undefined,
        userRole: activeRole,
      }),
    });
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          activeContext: activeTab,
        }),
      });

      const data = await res.json();

      if (data.type === "ACTION_PROPOSAL") {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: data.proposalText,
            correspondingUserPrompt: text,
            actionProposal: {
              toolName: data.toolName,
              parameters: data.parameters,
              proposalText: data.proposalText,
              actionButtonText: data.actionButtonText,
            },
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: data.text || "Tôi đã xử lý xong yêu cầu của bạn.",
            correspondingUserPrompt: text,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: "⚠️ Lỗi kết nối tới máy chủ AI.",
          correspondingUserPrompt: text,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Human-in-the-Loop Confirmation Executor
  const handleApproveAction = async (msgId: string, proposal: ActionProposal) => {
    setIsTyping(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          humanConfirmedAction: {
            toolName: proposal.toolName,
            parameters: proposal.parameters,
          },
        }),
      });

      const data = await res.json();

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, isActionExecuted: true } : m
        )
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-conf-${Date.now()}`,
          sender: "ai",
          text: data.text,
        },
      ]);
    } catch {
      alert("Lỗi khi thực thi thao tác đã phê duyệt");
    } finally {
      setIsTyping(false);
    }
  };

  if (!isAICopilotOpen) {
    return (
      <button
        onClick={() => setAICopilotOpen(true)}
        aria-label="Mở Trợ lý AI Copilot"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 px-4 py-3 text-zinc-950 font-bold text-sm shadow-2xl shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all duration-200"
      >
        <Sparkles className="h-5 w-5 text-zinc-950 animate-spin" />
        <span>Hỏi Trợ lý AI</span>
        <span className="flex h-2 w-2 rounded-full bg-emerald-950 animate-ping" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trợ lý AI PicklePulse"
      className="fixed bottom-6 right-6 z-50 flex h-[660px] w-[430px] flex-col rounded-3xl border border-zinc-800 bg-zinc-950/95 shadow-2xl backdrop-blur-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-200"
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-4 bg-zinc-900/40">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-lime-400 text-zinc-950 shadow-md shadow-emerald-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-sm text-white">
              <span>Trợ lý AI PicklePulse</span>
              <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.2 text-[9px] font-bold text-emerald-400 border border-emerald-500/30">
                Tra cứu nội quy & Phản hồi
              </span>
            </div>
            <div className="text-[10px] text-zinc-400">
              Ngữ cảnh hiện tại: <strong className="text-zinc-200">{CONTEXT_VIET[activeTab] || activeTab}</strong>
            </div>
          </div>
        </div>

        <button
          onClick={() => setAICopilotOpen(false)}
          className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => {
          const userFeedback = feedbackMap[m.id];
          const isNegativeActive = activeFeedbackModalMsgId === m.id;

          return (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
            >
              <div className="flex items-start gap-2 max-w-[92%]">
                {m.sender === "ai" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mt-0.5">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`group relative rounded-2xl p-3.5 text-xs leading-relaxed ${
                    m.sender === "user"
                      ? "bg-emerald-500 text-zinc-950 font-medium rounded-tr-none shadow-sm shadow-emerald-500/20"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-tl-none whitespace-pre-wrap"
                  }`}
                >
                  <div>{renderSimpleBold(m.text)}</div>

                  {/* Step 14: Human-in-the-Loop Confirmation Card */}
                  {m.actionProposal && !m.isActionExecuted && (
                    <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Cần xác nhận thực thi</span>
                      </div>

                      <div className="bg-zinc-950/80 rounded-lg p-2 text-[11px] text-zinc-300 space-y-1">
                        {Object.entries(m.actionProposal.parameters).map(([key, val]) => (
                          <div key={key} className="flex justify-between gap-2">
                            <span className="text-zinc-500">{PARAM_LABELS_VIET[key] || key}:</span>
                            <span className="text-emerald-400 font-semibold text-right">{String(val)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => handleApproveAction(m.id, m.actionProposal!)}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors shadow-md shadow-emerald-500/20"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Phê duyệt & Thực thi</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Executed Badge */}
                  {m.actionProposal && m.isActionExecuted && (
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Đã phê duyệt & Ghi vào nhật ký hệ thống</span>
                    </div>
                  )}

                  {/* Step 21: Thumbs Up / Down Rating Buttons */}
                  {m.sender === "ai" && (
                    <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
                      <div className="flex items-center gap-2">
                        {userFeedback?.rating === "THUMBS_UP" ? (
                          <span className="flex items-center gap-1 text-emerald-400 font-bold">
                            <ThumbsUp className="h-3.5 w-3.5 fill-emerald-500" />
                            <span>Hữu ích</span>
                          </span>
                        ) : userFeedback?.rating === "THUMBS_DOWN" ? (
                          <span className="flex items-center gap-1 text-amber-400 font-bold">
                            <ThumbsDown className="h-3.5 w-3.5 fill-amber-500" />
                            <span>Đã ghi nhận góp ý</span>
                          </span>
                        ) : (
                          <>
                            <span className="text-[10px] text-zinc-500">Câu trả lời có chính xác?</span>
                            <button
                              onClick={() => handleThumbsUp(m)}
                              title="Hữu ích"
                              className="p-1 hover:text-emerald-400 transition-colors rounded"
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleThumbsDownClick(m.id)}
                              title="Báo lỗi / Thiếu thông tin"
                              className="p-1 hover:text-rose-400 transition-colors rounded"
                            >
                              <ThumbsDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Step 16: Copy to Clipboard */}
                      <button
                        onClick={() => handleCopy(m.id, m.text)}
                        aria-label="Sao chép nội dung"
                        className="p-1 text-zinc-500 hover:text-white transition-colors"
                      >
                        {copiedId === m.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* Step 21: Negative Feedback Detail Drawer */}
                  {isNegativeActive && (
                    <div className="mt-2.5 rounded-xl border border-zinc-700 bg-zinc-950 p-2.5 space-y-2 animate-in fade-in duration-150">
                      <div className="text-[11px] font-bold text-zinc-300">
                        Nội dung còn thiếu hoặc chưa chính xác?
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                        {[
                          { key: "RAG_GAP", label: "Thiếu dữ liệu quy định" },
                          { key: "INACCURATE_FACT", label: "Sai số liệu" },
                          { key: "TOOL_FAILURE", label: "Sai công cụ thực thi" },
                          { key: "TONE_OR_FORMAT", label: "Diễn đạt chưa rõ" },
                        ].map((cat) => (
                          <button
                            key={cat.key}
                            type="button"
                            onClick={() => setSelectedGapCategory(cat.key as GapCategory)}
                            className={`rounded-lg p-1.5 text-left border ${
                              selectedGapCategory === cat.key
                                ? "border-amber-400 bg-amber-500/20 text-amber-300 font-bold"
                                : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700"
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={negativeComment}
                        onChange={(e) => setNegativeComment(e.target.value)}
                        placeholder="Chi tiết bổ sung (VD: Cần thêm quy định giải đấu)..."
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                      />

                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveFeedbackModalMsgId(null)}
                          className="px-2 py-1 text-[10px] text-zinc-400 hover:text-white"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitNegativeFeedback(m)}
                          className="rounded-lg bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-zinc-950 hover:bg-amber-400 transition-colors"
                        >
                          Gửi góp ý cải thiện
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {m.sender === "user" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-300 mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Bot className="h-3.5 w-3.5" />
            </div>
            <span className="animate-pulse">Đang tra cứu dữ liệu & tổng hợp câu trả lời...</span>
          </div>
        )}
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="border-t border-zinc-800/80 px-3 py-2 bg-zinc-950/60">
        <div className="mb-1 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
          Gợi ý cho {CONTEXT_VIET[activeTab] || activeTab}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {getContextChips().map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(chip)}
              className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2 py-1 text-[10px] text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400 transition-all text-left truncate max-w-[340px]"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="border-t border-zinc-800 p-3 bg-zinc-900/60">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi về quy định mưa, chọn vợt, hoặc nhập kho..."
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

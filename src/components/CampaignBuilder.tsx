import React, { useState, useEffect } from "react";
import type { AudienceList } from "../utils/api";
import {
  Send,
  Layout,
  Monitor,
  Smartphone,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Code,
} from "lucide-react";

interface Campaign {
  id: string;
  name?: string;
}

interface CampaignBuilderProps {
  lists: AudienceList[];
  onSendCampaign: (
    campaignId: string,
    html: string,
    subject: string,
    listId: string,
  ) => Promise<void>;
}

// Premium Email Templates
const TEMPLATES = [
  {
    id: "product_launch",
    name: "🚀 Product Launch Announce",
    subject: "Introducing the next generation of marketing analytics!",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background-color: #0f172a; color: #e2e8f0; margin: 0; padding: 24px; }
    .card { background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; padding: 32px; max-width: 550px; margin: 0 auto; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3); }
    .header { font-size: 24px; font-weight: 800; color: #818cf8; margin-bottom: 16px; letter-spacing: -0.5px; }
    .body { font-size: 15px; line-height: 1.6; color: #cbd5e1; margin-bottom: 24px; }
    .btn { display: inline-block; background: linear-gradient(90deg, #6366f1, #a855f7); color: #ffffff !important; font-weight: 600; text-decoration: none; padding: 12px 28px; border-radius: 10px; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3); }
    .footer { font-size: 11px; color: #64748b; margin-top: 32px; border-top: 1px solid #334155; padding-top: 16px; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">Platform v2.0 is Live! 🎉</div>
    <div class="body">
      We are thrilled to unveil our new analytics suite. Get ready to experience sub-second query speeds, automated Mailchimp synchronization, and real-time open velocity tracking charts.
      <br/><br/>
      Our custom pipelines sync millions of data points to optimize your target open rates instantly.
    </div>
    <div style="text-align: center;">
      <a href="https://example.com" class="btn">Explore the Dashboard</a>
    </div>
    <div class="footer">
      You are receiving this update because you subscribed to our developer newsletter.<br/>
      Unsubscribe from this list.
    </div>
  </div>
</body>
</html>`,
  },
  {
    id: "monthly_newsletter",
    name: "📰 Editorial Monthly Newsletter",
    subject: "May Tech Review: AI, Analytics & Pipelines",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #334155; margin: 0; padding: 30px; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .hero { background: #4f46e5; color: #ffffff; padding: 40px 30px; text-align: center; }
    .hero h1 { margin: 0; font-size: 28px; font-weight: 700; }
    .content { padding: 30px; }
    .section-title { font-size: 18px; font-weight: 700; color: #1e1b4b; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 0; margin-bottom: 12px; }
    .body { font-size: 14px; line-height: 1.5; color: #475569; margin-bottom: 20px; }
    .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="hero">
      <h1>The Analytics Digest</h1>
    </div>
    <div class="content">
      <h3 class="section-title">Industry Highlights</h3>
      <div class="body">
        This month we cover the massive shift towards server-sent analytics pipelines, the rise of modern dashboard components, and practical strategies to double your email click-through rates.
      </div>
      <h3 class="section-title">Case Study</h3>
      <div class="body">
        Learn how a small SaaS startup boosted their beta signup lists by 140% using segmented audience drip campaigns on our integrated NestJS architecture.
      </div>
    </div>
    <div class="footer">
      Sent with ❤️ by Analytics Inc. | 123 Dev Lane, Tech City<br/>
      Unsubscribe
    </div>
  </div>
</body>
</html>`,
  },
  {
    id: "blank_canvas",
    name: "📝 Blank Slate / Custom HTML",
    subject: "Write your email subject line here",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; background-color: #000000; color: #ffffff; padding: 20px; }
  </style>
</head>
<body>
  <h2>Custom Campaign</h2>
  <p>Start writing your custom HTML message here...</p>
</body>
</html>`,
  },
];

export const CampaignBuilder: React.FC<CampaignBuilderProps> = ({
  lists,
  onSendCampaign,
}) => {
  const [selectedListId, setSelectedListId] = useState<string>("");
  const [campaignId, setCampaignId] = useState<string>("");
  const [subject, setSubject] = useState<string>("");
  const [html, setHtml] = useState<string>("");

  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">(
    "desktop",
  );

  const [isSending, setIsSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Initialize template
  useEffect(() => {
    if (TEMPLATES.length > 0) {
      applyTemplate(TEMPLATES[0]);
    }
  }, []);

  // Default audience list
  useEffect(() => {
    if (lists.length > 0 && !selectedListId) {
      setSelectedListId(lists[0].id);
    }
  }, [lists]);

  // Default campaign selection

  const applyTemplate = (tpl: (typeof TEMPLATES)[0]) => {
    setSubject(tpl.subject);
    setHtml(tpl.html);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);
    setSuccess(false);

    const targetList = selectedListId || (lists.length > 0 ? lists[0].id : "");

    if (!targetList) {
      setError("Please select a target audience list.");
      return;
    }

    if (!subject.trim()) {
      setError("Subject line is required.");
      return;
    }

    setIsSending(true);

    try {
      await onSendCampaign(targetList, html, subject.trim(), targetList);

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to dispatch email campaign.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white tracking-wide flex items-center gap-2">
            <Layout className="w-5 h-5 text-indigo-400" />
            Campaign Builder & Sender
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            Design professional emails with live device-frame reviews and
            deliver them instantly
          </p>
        </div>

        {/* Templates */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
            Templates:
          </span>

          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="px-3 py-1.5 text-xs rounded-lg glass-panel hover:bg-slate-800 text-slate-200 border-slate-800/80 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <FileText className="w-3 h-3 text-indigo-400" />
              {tpl.name.split(" ").slice(1).join(" ")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT PANEL */}
        <div className="xl:col-span-7 space-y-4 flex flex-col">
          <div className="glass-panel p-6 rounded-2xl glow-indigo space-y-4">
            <form onSubmit={handleSend} className="space-y-4">
              {/* Row 1 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Audience List */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Target Audience List
                  </label>

                  <select
                    value={selectedListId}
                    onChange={(e) => setSelectedListId(e.target.value)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-slate-200 text-xs border-slate-800"
                    disabled={isSending || lists.length === 0}
                  >
                    {lists.map((list) => (
                      <option
                        key={list.id}
                        value={list.id}
                        className="bg-slate-950 text-slate-200"
                      >
                        {list.name} ({list.stats.member_count} subscribers)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Campaign IDs Dropdown */}
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Subject Line
                </label>

                <input
                  type="text"
                  placeholder="Enter email subject header..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full glass-input px-4 py-2 rounded-xl text-slate-200 text-sm border-slate-800"
                  disabled={isSending}
                />
              </div>

              {/* HTML Editor */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-indigo-400" />
                    HTML Email Template Content
                  </label>

                  <span className="text-[10px] text-slate-500 font-mono">
                    {html.length} chars
                  </span>
                </div>

                <textarea
                  value={html}
                  onChange={(e) => setHtml(e.target.value)}
                  className="w-full glass-input p-4 rounded-xl text-slate-300 text-xs font-mono border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 h-[280px] resize-none"
                  disabled={isSending}
                  placeholder="Enter HTML template here..."
                />
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs animate-pulse">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />

                  <div>
                    <span className="font-semibold block">
                      Campaign Dispatched!
                    </span>

                    <span className="text-[11px] text-emerald-400/90 block">
                      ID: <span className="font-mono">{campaignId}</span> has
                      been broadcasted to your list subscribers.
                    </span>
                  </div>
                </div>
              )}

              {/* Submit */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSending || lists.length === 0}
                  className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer hover:shadow-indigo-500/20"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Dispatching Email...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Email Campaign
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="xl:col-span-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              Live Preview Screen
            </span>

            {/* View Toggles */}
            <div className="flex items-center gap-1 bg-slate-900/80 p-1 border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewMode("desktop")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewMode === "desktop"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setPreviewMode("mobile")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewMode === "mobile"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="flex-1 flex items-center justify-center bg-slate-950/40 border border-slate-900 rounded-2xl p-4 min-h-[400px]">
            <div
              className={
                previewMode === "desktop"
                  ? "preview-desktop bg-slate-900 border border-slate-850/60 overflow-hidden"
                  : "preview-mobile bg-slate-900 overflow-hidden shadow-2xl"
              }
            >
              {/* Browser Header */}
              <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800/80 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                </div>

                <div className="bg-slate-950/80 text-[10px] text-slate-500 px-3 py-0.5 rounded-md mx-auto max-w-[200px] truncate text-center font-mono">
                  {subject || "No Subject"}
                </div>
              </div>

              {/* Iframe */}
              <iframe
                title="Email Preview Frame"
                srcDoc={
                  html ||
                  `<html>
                    <body style="color:#94a3b8;font-family:sans-serif;text-align:center;padding-top:40px;">
                      No preview available.
                    </body>
                  </html>`
                }
                className="w-full h-[calc(100%-36px)] bg-slate-900 border-none"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import { useState, useEffect } from "react";
import type { AudienceList } from "./utils/api";
import {
  api,
  getSettings,
  updateSettings,
  getSentCampaigns,
} from "./utils/api";
import { AudienceManager } from "./components/AudienceManager";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import {
  Users,
  Send,
  BarChart3,
  Settings,
  Layers,
  Network,
  AlertTriangle,
  RefreshCw,
  Menu,
  X,
  MailWarning,
} from "lucide-react";
import { CampaignBuilder } from "./components/CampaignBuilder";
import { CustomerList } from "./components/CampaignDetails";

type TabId = "audience" | "campaigns" | "customer";

interface Campaign {
  id: string;
  status: string;
  emails_sent: number;
  send_time: string;

  settings: {
    subject_line: string;
    from_name: string;
  };

  report_summary: {
    open_rate: number;
    opens: number;
    clicks: number;
  };
}

function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<TabId>("audience");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Global Data State
  const [lists, setLists] = useState<AudienceList[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");

  // Settings Panel State
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [backendUrl, setBackendUrl] = useState<string>("http://localhost:3000");

  // Load configuration settings from LocalStorage on mount
  useEffect(() => {
    const config = getSettings();
    setBackendUrl(config.backendUrl);
  }, []);

  // Fetch initial data
  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Fetch audience lists
      const listsData = await api.getLists();
      setLists(listsData);

      // 2. Fetch campaign history (stored on client-side)
      const campaignList = await api.getSentCampaigns(listsData[0]?.id || "");
      setCampaigns(campaignList);
    } catch (err: any) {
      setError(err.message || "Failed to retrieve data.");
      // Also sync campaign list on error so the dropdown isn't blank
      // setCampaigns(getSentCampaigns());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Listen to settings changed event
    const handleSettingsChange = () => {
      const config = getSettings();
      setBackendUrl(config.backendUrl);
      fetchData(); // Refetch
    };

    window.addEventListener("mailchimp_settings_changed", handleSettingsChange);
    return () => {
      window.removeEventListener(
        "mailchimp_settings_changed",
        handleSettingsChange,
      );
    };
  }, []);

  // Global Callbacks
  const handleAddSubscriber = async (listId: string, email: string) => {
    await api.addSubscriber(listId, email);
    // Refresh lists data to update member count in UI
    const updatedLists = await api.getLists();
    setLists(updatedLists);
  };

  const handleSendCampaign = async (
    listId: string,
    html: string,
    subject: string,
  ) => {
    await api.sendCampaign(listId, html, subject);
    // Refresh campaigns to populate in tracking dropdown
    const updatedCampaigns = await api.getSentCampaigns(listId);
    setCampaigns(updatedCampaigns);
  };

  const handleRefreshCampaigns = async () => {
    const campaignList = await api.getSentCampaigns(lists[0]?.id || "");
    setCampaigns(campaignList);
  };

  const saveBackendUrlSetting = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(backendUrl);
    setShowSettings(false);
  };

  const handleSelectedCampaignId = (campaignId: string) => {
    setSelectedCampaignId(campaignId);
    setActiveTab("customer");
  };

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased text-slate-800 selection:bg-brand-100 selection:text-brand-900">
      {/* Top Banner (Conditional Warning for live backend disconnection) */}
      {error && (
        <div className="bg-rose-50 border-b border-rose-100 text-rose-800 text-xs px-4 py-2.5 flex items-center justify-between gap-3 animate-shimmer">
          <div className="flex items-center gap-2">
            <MailWarning className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>Connection Error:</strong> Could not connect to NestJS
              backend at{" "}
              <code className="bg-white/80 px-1.5 py-0.5 rounded text-[10px] border border-rose-100 font-mono text-rose-700">
                {backendUrl}
              </code>
              . Please ensure your backend application is running.
            </span>
          </div>
          <button
            onClick={fetchData}
            className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold rounded-md transition-all cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Header */}
      <header className="glass-panel border-b border-slate-200/60 sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        {/* Logo / Mobile Hamburger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 flex items-center justify-center shadow-md shadow-brand-500/20">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-wide bg-gradient-to-r from-slate-900 to-brand-600 bg-clip-text text-transparent font-display">
                Mailchimp Hub
              </span>
              <span className="text-[10px] text-brand-600 font-mono font-semibold tracking-wider ml-1.5 px-1.5 py-0.5 rounded bg-brand-50 border border-brand-100">
                POC
              </span>
            </div>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] text-slate-600">
            <span
              className={`w-2 h-2 rounded-full ${error ? "bg-rose-500" : "bg-emerald-500"} animate-pulse`}
            />
            Host:{" "}
            <code className="text-brand-600 font-semibold font-mono">
              {backendUrl}
            </code>
          </span>

          {/* Refresh Button */}
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            title="Reload backend lists & reports"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin text-brand-500" : ""}`}
            />
          </button>

          {/* Settings Trigger */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2.5 border rounded-xl transition-all cursor-pointer ${
              showSettings
                ? "bg-brand-50 border-brand-200 text-brand-600"
                : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500 hover:text-slate-800"
            }`}
            title="API Connections Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex relative">
        {/* Sidebar Navigation */}
        <aside
          className={`glass-panel border-r border-slate-200/50 w-64 p-5 flex flex-col gap-6 absolute lg:sticky top-[69px] bottom-0 z-30 lg:h-[calc(100vh-69px)] transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0 bg-white/95" : "-translate-x-full"
          }`}
        >
          {/* Navigation links */}
          <div className="space-y-1.5 flex-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-3.5 block mb-3">
              Dashboard Sections
            </span>

            <button
              onClick={() => {
                setActiveTab("audience");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs.5 font-semibold transition-all cursor-pointer ${
                activeTab === "audience"
                  ? "bg-gradient-to-r from-brand-600 to-brand-500 border-l-4 border-brand-400 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
              }`}
            >
              <Users className="w-4 h-4" />
              Audience Manager
            </button>

            <button
              onClick={() => {
                setActiveTab("campaigns");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs.5 font-semibold transition-all cursor-pointer ${
                activeTab === "campaigns"
                  ? "bg-gradient-to-r from-brand-600 to-brand-500 border-l-4 border-brand-400 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
              }`}
            >
              <Send className="w-4 h-4" />
              Campaign Builder
            </button>

            {/* <button
              onClick={() => {
                setActiveTab('analytics');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs.5 font-semibold transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-gradient-to-r from-brand-600 to-brand-500 border-l-4 border-brand-400 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Tracking & Analytics
            </button> */}
          </div>

          {/* Connection Info Footer in Sidebar */}
          <div className="bg-slate-100/70 p-4 border border-slate-200/85 rounded-2xl space-y-1.5">
            <span className="text-[10px] font-mono text-slate-400 uppercase block tracking-wider">
              Connection Host
            </span>
            <span className="text-[11px] font-semibold text-brand-600 block truncate">
              {backendUrl}
            </span>
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-200/60">
              <span
                className={`w-1.5 h-1.5 rounded-full ${error ? "bg-rose-500" : "bg-emerald-500"}`}
              />
              <span className="text-[10px] text-slate-500">
                {error ? "Server Offline" : "Server Online"}
              </span>
            </div>
          </div>
        </aside>

        {/* Backdrop for mobile menu */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-20 lg:hidden"
          />
        )}

        {/* Dashboard Main Workspace */}
        <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {/* Settings Modal (Overlay panel when triggered) */}
          {showSettings && (
            <div className="glass-panel p-6 rounded-2xl border border-slate-200 max-w-md w-full mb-6 relative overflow-hidden bg-white shadow-xl glow-indigo">
              <button
                onClick={() => setShowSettings(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-bold text-base text-slate-900 font-display flex items-center gap-2">
                <Network className="w-4.5 h-4.5 text-brand-500" />
                NestJS Backend settings
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configure your API port parameters to connect with the NestJS
                application.
              </p>

              <form onSubmit={saveBackendUrlSetting} className="mt-5 space-y-4">
                {/* API Input */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="backendUrlSetting"
                    className="text-xs font-semibold text-slate-700 block"
                  >
                    NestJS API Base Host URL
                  </label>
                  <input
                    id="backendUrlSetting"
                    type="url"
                    value={backendUrl}
                    onChange={(e) => setBackendUrl(e.target.value)}
                    placeholder="e.g. http://localhost:3000"
                    className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs.5 text-slate-900 border-slate-200"
                  />
                </div>

                <div className="flex items-center gap-2.5 text-[11px] text-amber-800 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Endpoints expect standard headers and JSON payloads as
                    defined in the backend API specifications document.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md shadow-brand-500/15"
                  >
                    Save Host
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Render Active Section Component */}
          {activeTab === "audience" && (
            <AudienceManager
              lists={lists}
              isLoading={isLoading}
              campaigns={campaigns}
              onAddSubscriber={handleAddSubscriber}
              onCampaignSelect={handleSelectedCampaignId}
            />
          )}

          {activeTab === "campaigns" && (
            <CampaignBuilder
              lists={lists}
              onSendCampaign={handleSendCampaign}
            />
          )}

          {activeTab === "customer" && (
            <CustomerList campaignsId={selectedCampaignId} />
          )}
        </main>
      </div>

      {/* Screen Height Spacer */}
      <footer className="glass-panel border-t border-slate-200/50 py-4 px-6 text-center text-[10px] text-slate-400 font-mono tracking-wider">
        © 2026 Mailchimp Integration POC. Structured with Tailwind CSS & Lucide
        Icons.
      </footer>
    </div>
  );
}

export default App;

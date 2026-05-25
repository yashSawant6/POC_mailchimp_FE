import React, { useState, useEffect } from 'react';
import type { CampaignInfo, CampaignReport, AudienceList } from '../utils/api';
import { api } from '../utils/api';
import { BarChart3, Search, Eye, Zap, Users, ArrowUpRight, ChevronLeft, ChevronRight, X, Clock, Loader2, AlertCircle, Edit, List } from 'lucide-react';

interface AnalyticsDashboardProps {
  lists: AudienceList[];
  campaigns: CampaignInfo[];
  onRefreshCampaigns: () => Promise<void>;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  lists,
  campaigns,
  onRefreshCampaigns,
}) => {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('');
  const [report, setReport] = useState<CampaignReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Manual query states
  const [isManualMode, setIsManualMode] = useState<boolean>(false);
  const [manualIdInput, setManualIdInput] = useState<string>('');

  // Table sorting, pagination & search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Initialize selected campaign
  useEffect(() => {
    if (campaigns.length > 0 && !selectedCampaignId && !isManualMode) {
      setSelectedCampaignId(campaigns[0].id);
    }
  }, [campaigns, isManualMode]);

  // Load campaign report when selection changes
  useEffect(() => {
    if (selectedCampaignId) {
      loadReport(selectedCampaignId);
    } else {
      setReport(null);
    }
  }, [selectedCampaignId]);

  const loadReport = async (campId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getCampaignReport(campId);
      setReport(data);
      setCurrentPage(1); // Reset page on campaign change
    } catch (err: any) {
      setReport(null);
      setError(err.message || 'Failed to fetch campaign email activity report.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (selectedCampaignId) {
      await onRefreshCampaigns();
      await loadReport(selectedCampaignId);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualIdInput.trim()) {
      setSelectedCampaignId(manualIdInput.trim());
    }
  };

  // Find info about the current campaign
  const activeCampaign = campaigns.find((c) => c.id === selectedCampaignId);
  const targetList = activeCampaign ? lists.find((l) => l.id === activeCampaign.listId) : null;
  
  // Estimate list size: either from targetList (if known), or fallback to total opens count
  const listSize = targetList ? targetList.stats.member_count : (report ? Math.max(10, report.totalOpened * 3) : 1000);

  // --- STAT CALCULATIONS ---
  const totalOpens = report?.totalOpened || 0;
  
  // Calculate average open velocity (opens / duration)
  const calculateVelocity = () => {
    if (!report || report.users.length === 0) return '0.0 / hr';
    
    // Sort users by open timestamp to find total spread
    const times = report.users.map(u => new Date(u.lastOpen).getTime());
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    
    // Duration in hours
    const durationHours = Math.max(1, (maxTime - minTime) / (1000 * 60 * 60));
    
    // Total open actions
    const totalOpenActions = report.users.reduce((acc, u) => acc + u.opens, 0);
    const speed = (totalOpenActions / durationHours).toFixed(1);
    
    return `${speed} opens/hr`;
  };

  // Filter opened users by email
  const filteredUsers = report?.users.filter((user) =>
    user.email.toLowerCase().includes(searchQuery.toLowerCase().trim())
  ) || [];

  // Paginated calculations
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Date formatter helper
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white tracking-wide flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            Real-Time Tracking & Analytics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Analyze live campaign outreach metrics and subscriber activity reports directly from Mailchimp
          </p>
        </div>

        {/* Campaign Selection Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {isManualMode ? (
            /* Manual Text Input Mode */
            <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
              <label htmlFor="manualCampaignId" className="text-xs font-semibold text-slate-400 shrink-0">
                Campaign ID:
              </label>
              <input
                id="manualCampaignId"
                type="text"
                placeholder="e.g. camp_launch_902"
                value={manualIdInput}
                onChange={(e) => setManualIdInput(e.target.value)}
                className="glass-input px-3.5 py-2.5 rounded-xl text-xs.5 text-slate-205 border-slate-850 font-mono w-[200px] focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <button
                type="submit"
                className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-lg shadow-indigo-650/15"
              >
                Query API
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsManualMode(false);
                  if (campaigns.length > 0) {
                    setSelectedCampaignId(campaigns[0].id);
                  } else {
                    setSelectedCampaignId('');
                  }
                }}
                className="p-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                title="Switch back to sent dropdown lists"
              >
                <List className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Sent List</span>
              </button>
            </form>
          ) : (
            /* Sent dropdown selector mode */
            <div className="flex items-center gap-2">
              <label htmlFor="campaignReportSelect" className="text-xs font-semibold text-slate-400 shrink-0">
                Selected Campaign:
              </label>
              <select
                id="campaignReportSelect"
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(e.target.value)}
                className="glass-input px-3.5 py-2.5 rounded-xl text-slate-200 text-xs.5 border-slate-850 min-w-[240px] focus:ring-indigo-500 font-mono"
                disabled={campaigns.length === 0}
              >
                {campaigns.length === 0 && <option value="">No campaigns sent yet</option>}
                {campaigns.map((camp) => (
                  <option key={camp.id} value={camp.id} className="bg-slate-950 text-slate-200">
                    {camp.id} ({camp.subject.substring(0, 18)}...)
                  </option>
                ))}
              </select>

              <button
                onClick={handleRefresh}
                disabled={isLoading || !selectedCampaignId}
                className="p-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title="Refresh analytics data"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsManualMode(true);
                  setManualIdInput(selectedCampaignId);
                }}
                className="p-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                title="Type Campaign ID manually"
              >
                <Edit className="w-4 h-4 text-purple-400" />
                <span className="hidden sm:inline">Query ID</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {campaigns.length === 0 && !isManualMode ? (
        /* Empty State */
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 glow-indigo max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center justify-center mx-auto text-indigo-400">
            <BarChart3 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold font-display text-slate-100">No campaigns sent yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            You need to send an email campaign using the **Campaign Builder** first, or click below to manually enter a campaign ID to fetch from your backend.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setIsManualMode(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-600/20"
            >
              Enter Campaign ID Manually
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Campaign Status Label */}
          {selectedCampaignId && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-xs text-indigo-300">
              <span className="font-semibold font-mono">Query Target:</span>
              <span className="font-mono bg-slate-900/60 px-1.5 py-0.5 rounded text-[10px] text-slate-200">{selectedCampaignId}</span>
              {activeCampaign && (
                <>
                  <span className="text-slate-500">|</span>
                  <span>Subject: <strong className="text-slate-200">"{activeCampaign.subject}"</strong></span>
                </>
              )}
            </div>
          )}

          {/* Analytics Overview Cards (3 widgets) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. Total Unique Opens */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-4 bg-indigo-500/5 rounded-bl-3xl border-l border-b border-indigo-500/10 text-indigo-400">
                <Eye className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                  Total Unique Opens
                </span>
                <span className="text-3xl font-extrabold font-display text-white block pt-1">
                  {isLoading ? (
                    <span className="inline-block w-16 h-8 bg-slate-800 rounded animate-pulse"></span>
                  ) : (
                    totalOpens.toLocaleString()
                  )}
                </span>
              </div>
              <div className="pt-4 flex items-center gap-1.5 text-xs">
                {isLoading ? (
                  <span className="h-4 bg-slate-800 rounded w-24 animate-pulse"></span>
                ) : (
                  <>
                    <span className="text-emerald-400 font-semibold flex items-center">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      {((totalOpens / listSize) * 100).toFixed(1)}%
                    </span>
                    <span className="text-slate-500">campaign open rate</span>
                  </>
                )}
              </div>
            </div>

            {/* 2. Average Open Velocity */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-4 bg-amber-500/5 rounded-bl-3xl border-l border-b border-amber-500/10 text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                  Open Velocity
                </span>
                <span className="text-3xl font-extrabold font-display text-white block pt-1">
                  {isLoading ? (
                    <span className="inline-block w-28 h-8 bg-slate-800 rounded animate-pulse"></span>
                  ) : (
                    calculateVelocity()
                  )}
                </span>
              </div>
              <div className="pt-4 flex items-center gap-1.5 text-xs text-slate-500">
                {isLoading ? (
                  <span className="h-4 bg-slate-800 rounded w-24 animate-pulse"></span>
                ) : (
                  <>
                    <span className="text-indigo-400 font-medium">Activity Stream</span>
                    <span>based on real-time updates</span>
                  </>
                )}
              </div>
            </div>

            {/* 3. List Target Size */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-4 bg-purple-500/5 rounded-bl-3xl border-l border-b border-purple-500/10 text-purple-400">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                  Audience Target Size
                </span>
                <span className="text-3xl font-extrabold font-display text-white block pt-1">
                  {isLoading ? (
                    <span className="inline-block w-20 h-8 bg-slate-800 rounded animate-pulse"></span>
                  ) : (
                    listSize.toLocaleString()
                  )}
                </span>
              </div>
              <div className="pt-4 flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                {isLoading ? (
                  <span className="h-4 bg-slate-800 rounded w-24 animate-pulse"></span>
                ) : (
                  <>
                    <span>Target List: </span>
                    <span className="text-purple-300 font-semibold">{targetList ? targetList.name : 'Unknown Audience'}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Opened Users Grid/Table */}
          <div className="glass-panel rounded-2xl overflow-hidden glow-indigo">
            {/* Table Header Controls */}
            <div className="p-5 border-b border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="font-bold text-sm text-slate-100 font-display">
                  Opened Activity Logs
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Detailed timeline audits of user engagements
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative max-w-xs w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-slate-500" />
                </div>
                <input
                  type="text"
                  placeholder="Filter by email address..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset page when query changes
                  }}
                  className="w-full glass-input pl-9 pr-8 py-2 rounded-lg text-xs.5 text-slate-202 border-slate-800"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Error state */}
            {error && (
              <div className="p-8 text-center text-rose-300 space-y-2 flex flex-col items-center">
                <AlertCircle className="w-8 h-8 text-rose-400" />
                <span className="text-sm font-semibold">{error}</span>
                <button
                  onClick={() => loadReport(selectedCampaignId)}
                  className="mt-2 text-xs text-indigo-400 hover:underline cursor-pointer"
                >
                  Try loading again
                </button>
              </div>
            )}

            {/* Loading table rows */}
            {isLoading && !error && (
              <div className="p-16 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
                <span className="text-xs text-slate-400 block font-mono">Synchronizing Mailchimp logs...</span>
              </div>
            )}

            {/* Report Content */}
            {!isLoading && !error && report && (
              <div>
                {filteredUsers.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 space-y-1">
                    <Search className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm font-medium">No activity matches your query</p>
                    <p className="text-xs text-slate-450">Double check spelling or try a different filter</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900/40 text-[10px] uppercase font-mono tracking-wider border-b border-slate-900 text-slate-400">
                          <th className="py-3.5 px-5">Subscriber Email</th>
                          <th className="py-3.5 px-5 text-center">Total Opens</th>
                          <th className="py-3.5 px-5 text-right">Last Opened At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/50 text-xs.5 text-slate-300 font-sans">
                        {paginatedUsers.map((user, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/20 transition-colors">
                            <td className="py-3 px-5 font-medium text-slate-202">
                              {user.email}
                            </td>
                            <td className="py-3 px-5 text-center font-mono">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
                                {user.opens}
                              </span>
                            </td>
                            <td className="py-3 px-5 text-right font-mono text-slate-400">
                              {formatDate(user.lastOpen)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Pagination Footer */}
                    {totalPages > 1 && (
                      <div className="p-4 border-t border-slate-900 bg-slate-950/20 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-mono">
                          Showing <span className="font-semibold text-slate-400">{startIndex + 1}</span> to{' '}
                          <span className="font-semibold text-slate-400">{endIndex}</span> of{' '}
                          <span className="font-semibold text-slate-400">{totalItems}</span> subscribers
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-[10px] font-mono text-slate-400">
                            Page {currentPage} of {totalPages}
                          </span>
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

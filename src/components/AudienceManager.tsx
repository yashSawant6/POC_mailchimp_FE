import React, { useState } from "react";
import type { AudienceList } from "../utils/api";
import {
  Users,
  UserPlus,
  Mail,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  TrendingUp,
  Percent,
} from "lucide-react";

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
interface AudienceManagerProps {
  lists: AudienceList[];
  isLoading: boolean;
  onAddSubscriber: (listId: string, email: string) => Promise<void>;
  campaigns: Campaign[]; // Placeholder for future campaign data;
  onCampaignSelect: (campaignId: string) => void; // Callback to select a campaign for analytics view
}

export const AudienceManager: React.FC<AudienceManagerProps> = ({
  lists,
  isLoading,
  onAddSubscriber,
  campaigns,
  onCampaignSelect,
}) => {
  const [selectedListId, setSelectedListId] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Client side validation
  const validateEmail = (emailStr: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const targetList = selectedListId || (lists.length > 0 ? lists[0].id : "");

    if (!targetList) {
      setError("Please select an audience list.");
      return;
    }

    if (!email) {
      setError("Email address is required.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddSubscriber(targetList, email);
      setSuccess(true);
      setEmail("");
      // Clear success notification after 4 seconds
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to add subscriber. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Audience List Grid (Left 2 Columns on desktop) */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold font-display text-brand-600 tracking-wide flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-600" />
              Audience Manager
            </h2>
            <p className="text-xs text-brand-600 mt-1">
              Manage your channel audience and monitor subscriber growth metrics
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
            {lists.length} List{lists.length !== 1 ? "s" : ""}
          </span>
        </div>

        {isLoading ? (
          /* Skeleton Loader */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="glass-panel p-5 rounded-2xl animate-shimmer space-y-4"
              >
                <div className="h-5 bg-slate-800 rounded w-2/3"></div>
                <div className="h-8 bg-slate-800 rounded w-1/3"></div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="h-10 bg-slate-800 rounded"></div>
                  <div className="h-10 bg-slate-800 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : lists.length === 0 ? (
          <div className="glass-panel p-10 rounded-2xl text-center space-y-3">
            <Users className="w-12 h-12  mx-auto" />
            <h3 className="text-lg font-medium ">No lists available</h3>
            <p className="text-sm text-brand-600 max-w-sm mx-auto">
              Connect your backend API or enable Mock Mode to view and manage
              audience lists.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="glass-panel p-5 rounded-2xl"
                onClick={() => onCampaignSelect(campaign.id)}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold ">
                    {campaign.settings.subject_line}
                  </h3>

                  <span className="text-xs px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                    {campaign.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm ">
                  <p>Emails Sent: {campaign.emails_sent}</p>

                  <p>
                    Open Rate:{" "}
                    {(campaign.report_summary?.open_rate * 100).toFixed(1)}%
                  </p>

                  <p>Opens: {campaign.report_summary?.opens}</p>

                  <p>Clicks: {campaign.report_summary?.clicks}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Subscriber Addition (Right Column on desktop) */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold font-display  tracking-wide flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-400" />
            Add Subscriber
          </h2>
          <p className="text-xs text-brand-600 mt-1">
            Manually subscribe a new contact to a specific list
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden glow-purple">
          <div className="absolute top-0 right-0 p-3 bg-purple-500/10 rounded-bl-3xl border-l border-b border-purple-500/20">
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* List Selector */}
            <div className="space-y-2">
              <label
                htmlFor="listSelector"
                className="text-xs font-semibold  block"
              >
                Target Audience List
              </label>
              <select
                id="listSelector"
                value={selectedListId}
                onChange={(e) => setSelectedListId(e.target.value)}
                className="w-full glass-input px-3.5 py-2.5 rounded-xl text-slate-200 text-sm border-slate-800"
                disabled={isSubmitting || lists.length === 0}
              >
                {lists.length === 0 && (
                  <option value="">No lists available</option>
                )}
                {lists.map((list) => (
                  <option
                    key={list.id}
                    value={list.id}
                    className="bg-slate-950 text-slate-200"
                  >
                    {list.name} ({list.stats.member_count} members)
                  </option>
                ))}
              </select>
            </div>

            {/* Email Address */}
            <div className="space-y-2">
              <label
                htmlFor="subscriberEmail"
                className="text-xs font-semibold  block"
              >
                Subscriber Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="w-4 h-4 " />
                </div>
                <input
                  id="subscriberEmail"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl text-slate-200 text-sm border-slate-800"
                  disabled={isSubmitting}
                  autoComplete="off"
                />
              </div>
            </div>

            {/* Status alerts */}
            {error && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Contact subscribed successfully!</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || lists.length === 0}
              className="w-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-500 hover:from-indigo-500 hover:to-purple-400  font-medium text-sm py-3 px-4 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer hover:shadow-indigo-500/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding to list...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 transition-transform group-hover:scale-110" />
                  Add Subscriber
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

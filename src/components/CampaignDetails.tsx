import React, { useEffect, useState } from "react";
import {
  Mail,
  Users,
  MousePointerClick,
  Eye,
  Calendar,
  Send,
  AlertTriangle,
} from "lucide-react";
import { api } from "../utils/api";

export const CustomerList: React.FC<{ campaignsId: string }> = ({
  campaignsId,
}) => {
  const [customers, setCustomers] = useState<
    { email: string; opens: number }[]
  >([]);

  const [compaignsData, setCompaignsData] = useState<any>(null);

  useEffect(() => {
    const fetchCampaignReport = async () => {
      try {
        const [response, usersResponse] = await Promise.all([
          api.getCampaignReport(campaignsId),
          api.getCampaignUserReport(campaignsId),
        ]);

        setCustomers(usersResponse.users || []);
        setCompaignsData(response);
      } catch (error) {
        console.error("Error fetching campaign report:", error);
      }
    };

    fetchCampaignReport();
  }, [campaignsId]);

  return (
    <div className="space-y-6">
      {/* HEADER / STATS */}
      {compaignsData && (
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/40">
          {/* Top Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold ">
                {compaignsData.campaign_title}
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Campaign ID:{" "}
                <span className="font-mono text-indigo-400">
                  {compaignsData.campaignId}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 w-fit">
              <Send className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-emerald-300 font-medium">
                Sent Successfully
              </span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Emails Sent */}
            <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4 text-indigo-400" />
                <span className="text-xs text-slate-400">Emails Sent</span>
              </div>

              <div className="text-2xl font-bold ">
                {compaignsData.emails_sent}
              </div>
            </div>

            {/* Opens */}
            <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-400">Open Rate</span>
              </div>

              <div className="text-2xl font-bold ">
                {(compaignsData.opens?.open_rate * 100 || 0).toFixed(1)}%
              </div>

              <p className="text-[11px]  mt-1">
                {compaignsData.opens?.unique_opens} unique opens
              </p>
            </div>

            {/* Click Rate */}
            <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <MousePointerClick className="w-4 h-4 text-pink-400" />
                <span className="text-xs text-slate-400">Click Rate</span>
              </div>

              <div className="text-2xl font-bold ">
                {(compaignsData.clicks?.click_rate * 100 || 0).toFixed(1)}%
              </div>

              <p className="text-[11px]  mt-1">
                {compaignsData.clicks?.unique_clicks} clicks
              </p>
            </div>

            {/* Subscribers */}
            <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-slate-400">Audience</span>
              </div>

              <div className="text-2xl font-bold ">
                {compaignsData.list_name}
              </div>

              <p className="text-[11px]  mt-1">Active List</p>
            </div>
          </div>

          {/* Bottom Meta */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
            {/* Send Time */}
            <div className="flex items-center gap-3 bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <Calendar className="w-4 h-4 text-indigo-400" />

              <div>
                <p className="text-[11px] ">Sent Time</p>

                <p className="text-sm text-slate-200">
                  {new Date(compaignsData.send_time).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Bounce */}
            <div className="flex items-center gap-3 bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-rose-400" />

              <div>
                <p className="text-[11px] ">Hard Bounces</p>

                <p className="text-sm text-slate-200">
                  {compaignsData.bounces?.hard_bounces}
                </p>
              </div>
            </div>

            {/* Last Open */}
            <div className="flex items-center gap-3 bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <Eye className="w-4 h-4 text-cyan-400" />

              <div>
                <p className="text-[11px] ">Last Open</p>

                <p className="text-sm text-slate-200">
                  {compaignsData.opens?.last_open
                    ? new Date(compaignsData.opens.last_open).toLocaleString()
                    : "No opens yet"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER LIST */}
      <div>
        <h3 className="text-sm font-semibold  mb-4">
          Campaign Audience Activity
        </h3>

        <div className="flex flex-col gap-1 w-full">
          {customers.map((customer, index) => (
            <div
              key={index}
              className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-900/40"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium  truncate">
                  {customer.email}
                </h3>

                <div className="px-2 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[11px]">
                  {customer.opens} opens
                </div>
              </div>

              <p className="text-xs  mt-2">Subscriber engagement tracking</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

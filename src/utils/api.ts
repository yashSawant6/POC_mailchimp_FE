// API types matching backend specifications

export interface AudienceList {
  id: string;
  name: string;
  stats: {
    member_count: number;
    unsubscribe_count: number;
    open_rate: number;
    click_rate: number;
  };
}

export interface ActivityUser {
  email: string;
  opens: number;
  lastOpen: string;
}

export interface CampaignReport {
  success: boolean;
  totalOpened: number;
  users: ActivityUser[];
}

export interface CampaignInfo {
  id: string;
  name: string;
  listId: string;
  subject: string;
  sentAt: string;
}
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

const STORAGE_KEYS = {
  BACKEND_URL: "mailchimp_poc_backend_url",
  SENT_CAMPAIGNS: "mailchimp_poc_sent_campaigns_history",
};

// Initial backend URL
const DEFAULT_BACKEND_URL = "http://localhost:3000";

if (localStorage.getItem(STORAGE_KEYS.BACKEND_URL) === null) {
  localStorage.setItem(STORAGE_KEYS.BACKEND_URL, DEFAULT_BACKEND_URL);
}

// Get configurations
export const getSettings = () => {
  return {
    backendUrl:
      localStorage.getItem(STORAGE_KEYS.BACKEND_URL) || DEFAULT_BACKEND_URL,
  };
};

// Update configurations
export const updateSettings = (backendUrl: string) => {
  localStorage.setItem(STORAGE_KEYS.BACKEND_URL, backendUrl);
  window.dispatchEvent(new Event("mailchimp_settings_changed"));
};

// --- CLIENT-SIDE CAMPAIGN SEND HISTORY ---
// Since the NestJS backend specification doesn't define a get campaigns list endpoint,
// we track campaigns sent through this client in localStorage to populate the dropdown.
export const getSentCampaigns = (): CampaignInfo[] => {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEYS.SENT_CAMPAIGNS) || "[]",
    );
  } catch {
    return [];
  }
};

export const saveSentCampaign = (campaign: CampaignInfo) => {
  const history = getSentCampaigns();
  const index = history.findIndex((c) => c.id === campaign.id);
  if (index !== -1) {
    history[index] = campaign;
  } else {
    history.unshift(campaign);
  }
  localStorage.setItem(STORAGE_KEYS.SENT_CAMPAIGNS, JSON.stringify(history));
};

// --- LIVE API ACTIONS ---
export const api = {
  // 1. Get Audiences / Lists
  getLists: async (): Promise<AudienceList[]> => {
    const { backendUrl } = getSettings();
    const response = await fetch(`${backendUrl}/mail-chimp/lists`);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch audience lists (Status: ${response.status})`,
      );
    }
    const data = await response.json();
    if (data.success && Array.isArray(data.lists)) {
      return data.lists;
    }
    throw new Error(
      data.message || "Failed to retrieve audiences from backend.",
    );
  },

  getSentCampaigns: async (listId: string): Promise<Campaign[]> => {
    const { backendUrl } = getSettings();
    const response = await fetch(
      `${backendUrl}/mail-chimp/campaigns/${listId}`,
    );
    if (!response.ok) {
      throw new Error(
        `Failed to fetch audience lists (Status: ${response.status})`,
      );
    }
    const data = await response.json();
    if (data.success && Array.isArray(data.campaigns)) {
      return data.campaigns;
    }
    throw new Error(
      data.message || "Failed to retrieve audiences from backend.",
    );
  },

  // 2. Add Subscriber
  addSubscriber: async (listId: string, email: string): Promise<any> => {
    const { backendUrl } = getSettings();
    const response = await fetch(
      `${backendUrl}/mail-chimp/lists/add-subscriber`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listId, email }),
      },
    );
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(
        errData.message ||
          `Failed to add subscriber (Status: ${response.status})`,
      );
    }
    return response.json();
  },

  // 3. Send Email Campaign
  sendCampaign: async (
    listId: string,
    html: string,
    subject: string,
  ): Promise<{ success: boolean; campaignId: string; message: string }> => {
    const { backendUrl } = getSettings();
    const response = await fetch(`${backendUrl}/mail-chimp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listId, subject, html }),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(
        errData.message ||
          `Failed to send campaign (Status: ${response.status})`,
      );
    }
    const data = await response.json();

    // Save to client-side send history
    saveSentCampaign({
      id: data.campaignId,
      name: `Campaign: ${data.campaignId}`,
      listId,
      subject,
      sentAt: new Date().toISOString(),
    });

    return data;
  },

  // 4. Get Email Activity Report
  getCampaignUserReport: async (
    campaignId: string,
  ): Promise<CampaignReport> => {
    const { backendUrl } = getSettings();
    const response = await fetch(
      `${backendUrl}/mail-chimp/report/${campaignId}`,
    );
    if (!response.ok) {
      throw new Error(
        `Failed to load campaign report (Status: ${response.status})`,
      );
    }
    const data = await response.json();
    if (data.success) {
      return data;
    }
    throw new Error(data.message || "Failed to retrieve report data.");
  },

  getCampaignReport: async (campaignId: string): Promise<any> => {
    const { backendUrl } = getSettings();
    const response = await fetch(
      `${backendUrl}/mail-chimp/full-report/${campaignId}`,
    );
    if (!response.ok) {
      throw new Error(
        `Failed to load campaign report (Status: ${response.status})`,
      );
    }
    const data = await response.json();
    if (data.success) {
      return data;
    }
    throw new Error(data.message || "Failed to retrieve report data.");
  },
};

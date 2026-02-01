
export interface UserData {
  uid: string;
  name: string;
  email: string;
  credits: number;
  role?: 'admin' | 'user';
  createdAt: any;
}

export interface SEOPack {
  titles: string[];
  description: string;
  keywords: string[];
  thumbnails: string[];
  colors: {
    bg: string;
    text: string;
    accent: string;
  };
  hooks: string[];
  mindset: string;
  logic: string;
  score: number;
  socials: {
    youtube: string;
    reels: string;
    tiktok: string;
  };
  deepAnalysis?: {
    sentiment: string;
    heatmapFocalPoints: string[];
    growthRoadmap: string[];
  };
}

export interface GlobalConfig {
  advancedProtocolsEnabled: boolean;
  maintenanceMode: boolean;
}

export interface HistoryEntry extends SEOPack {
  id: string;
  objective: string;
  createdAt: any;
}

export interface PaymentRequest {
  id?: string;
  uid: string;
  email: string;
  amount: number;
  credits: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

export interface RechargeRequest extends PaymentRequest {
  transactionId?: string;
}

export interface Coupon {
  id: string;
  code: string;
  credits: number;
  maxUses: number;
  isActive: boolean;
  claimedBy: string[];
  createdAt: any;
}

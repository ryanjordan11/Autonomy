
export type ContentTheme = 'Motivational' | 'Educational' | 'Humorous' | 'Personal';
export type PostTone = 'Formal' | 'Informal' | 'Enthusiastic';
export type ImageStyle = 'Artistic' | 'Realistic' | 'Vintage';
export type ImageSize = '1K' | '2K' | '4K';
export type PostType = 'Standard' | 'ColoredBackground' | 'QuoteCard' | 'InsightCard';
export type StrategicObjective = 'Reach' | 'Sales' | 'Followers' | 'Money';

export interface Winner {
  id: string;
  copy: string;
  views: number;
  distributionScore: number;
  earnings: number;
  impressions: number;
}

export interface BrandTruthLayer {
  tone: string;
  style: string;
  voice: string;
  brandIdentity: string;
  dos: string[];
  donts: string[];
}

export interface FacebookPost {
  id: string;
  type: PostType;
  hook: string;
  body: string;
  callToAction: string;
  bgColor?: string;
  isWinner?: boolean;
  scheduledTime?: string;
}

export interface DayContent {
  dayNumber: number;
  date: string;
  posts: FacebookPost[];
  imageUrl?: string;
  status: 'pending' | 'generating' | 'completed';
}

export interface GenerationState {
  view: 'landing' | 'upload' | 'analysis' | 'dashboard' | 'planner';
  isActive: boolean;
  winners: {
    distribution: Winner[];
    impressions: Winner[];
    views: Winner[];
    revenue: Winner[];
  };
  truthLayer: BrandTruthLayer | null;
  scheduledContent: DayContent[];
  preferences: {
    objective: StrategicObjective;
    imageStyle: ImageStyle;
    imageSize: ImageSize;
    theme: ContentTheme;
    tone: PostTone;
  };
  schedule: {
    activeDays: string[];
    deploymentTime: string;
    batchIntervalDays: number;
  };
  facebookProfileLink: string | null;
}

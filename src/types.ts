export type UserRole = 'admin' | 'editor' | 'viewer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  createdAt: any;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  summary?: string;
  authorId: string;
  authorName: string;
  thumbnail?: string;
  status: 'draft' | 'published';
  createdAt: any;
  updatedAt: any;
  tags?: string[];
}

export interface SiteSettings {
  siteName: string;
  contactEmail?: string;
  footerText?: string;
  maintenanceMode: boolean;
  updatedAt: any;
}

export interface TechService {
  id: string;
  name: string;
  description: string;
  iconName: string;
  priceRange?: string;
  category: string;
  active: boolean;
  order: number;
  updatedAt: any;
}

export interface DigitalProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  downloadUrl?: string;
  thumbnail?: string;
  category: string;
  status: 'active' | 'archived';
  createdAt: any;
  updatedAt: any;
}

export interface PublicOpportunity {
  id: string;
  title: string;
  type: 'job' | 'scheme';
  description: string;
  link: string;
  deadline?: any;
  category: string;
  status: 'active' | 'expired';
  createdAt: any;
  updatedAt: any;
}

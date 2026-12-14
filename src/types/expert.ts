import React from 'react';
import {
  ExpertLocation,
  ExpertNextAvailable,
  ExpertQualification,
  ExpertSortOption,
} from './api/expertTypes';

export type ExpertType = 'welzaa' | 'marketplace';

export interface QualificationItem {
  degree: string;
  institute: string;
  year?: number;
}

export interface SpecialtyTag {
  label: string;
  icon?: string;
}

export interface ExpertData {
  id: string;
  name: string;
  title: string;
  professionalTitle?: string;
  profileImage?: string | null;
  categoryTag: string;
  mode: string;
  isAvailableToday?: boolean;
  isOnline?: boolean;
  offersOnline?: boolean;
  offersOffline?: boolean;
  experienceYears?: number;
  rating: number;
  reviewCount: number;
  totalReviews?: number;
  price: number;
  price15Min?: number;
  price30Min?: number;
  price45Min?: number;
  durations?: number[];
  gender?: string;
  numberOfSessions?: number;
  city?: string;
  type: ExpertType;
  AvatarSvg?: React.FC<any>;
  about?: string;
  aboutMe?: string;
  introduction?: string;
  categories?: any[];
  communicationChannels?: string[];
  durationOptions?: any[];
  availableToday?: boolean;
  specialties?: SpecialtyTag[];
  specialities?: string[];
  consultationModes?: string;
  languages?: string[];
  ageGroups?: string;
  qualifications?: (QualificationItem | ExpertQualification)[];
  locations?: ExpertLocation[];
  nextAvailable?: ExpertNextAvailable | null;
  nextSlot?: string;
  sessionDuration?: string;
}

export interface CategoryOption {
  id: string;
  name: string;
  label?: string;
  IconComp: React.FC<any>;
  bgColor: string;
  subCategories?: (string | { id?: string; label: string; name?: string })[];
}

export type FilterTab =
  | 'category'
  | 'subcategory'
  | 'specialization'
  | 'mode'
  | 'duration'
  | 'price'
  | 'timeOfDay'
  | 'rating'
  | 'language'
  | 'sort';

export interface FilterCriteria {
  category?: string;
  subCategory?: string;
  specializations: string[];
  mode: 'Online' | 'Offline' | 'Both';
  duration?: number;
  priceMin?: number;
  priceMax?: number | null;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'any';
  ratingMin: number;
  languages: string[];
  sort?: ExpertSortOption;
}

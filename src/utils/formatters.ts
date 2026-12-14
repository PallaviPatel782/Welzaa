import { cleanMobile } from './validators';
import { PHOTO_URL } from '../config/env';

export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString();
};

export const formatDisplayMobile = (mobile?: string | null): string => {
  if (!mobile) return '';
  const cleaned = cleanMobile(mobile);
  if (!cleaned) return '';
  return `+91 - ${cleaned}`;
};

export const formatCurrency = (amount: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const formatJournalDateTime = (dateOrIso?: string | Date) => {
  if (!dateOrIso) return { date: '', time: '' };
  try {
    const d = new Date(dateOrIso);
    if (isNaN(d.getTime())) return { date: '', time: '' };
    const date = d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const time = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return { date, time };
  } catch {
    return { date: '', time: '' };
  }
};

export const resolveRemoteImageUrl = (path?: string | null): string | null => {
  if (!path) return null;
  const trimmed = String(path).trim();
  if (
    !trimmed ||
    trimmed === 'null' ||
    trimmed === 'undefined' ||
    trimmed.includes('no-image-found')
  ) {
    return null;
  }
  if (
    trimmed.startsWith('file:') ||
    trimmed.startsWith('content:') ||
    trimmed.startsWith('asset:') ||
    trimmed.startsWith('ph:')
  ) {
    return null;
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const baseUrl = (PHOTO_URL || '').replace(/\/+$/, '');
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${baseUrl}${cleanPath}`;
};

export const getExpertInitials = (name?: string | null): string => {
  const cleaned = String(name || '')
    .replace(/^Dr\.?\s+/i, '')
    .trim();
  if (!cleaned) return 'E';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return cleaned.charAt(0).toUpperCase() || 'E';
};

export const resolveImageUrl = (path?: string | null): string | null => {
  if (!path) return null;
  const trimmed = String(path).trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('file:') ||
    trimmed.startsWith('content:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const baseUrl = (PHOTO_URL || '').replace(/\/+$/, '');
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${baseUrl}${cleanPath}`;
};

export const getWellnessCoverImageUri = (coverImage?: string | null): string | null => {
  if (!coverImage) return null;
  return resolveRemoteImageUrl(coverImage);
};


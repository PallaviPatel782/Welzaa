export type PublicPageType =
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'cancellation-refund-policy'
  | 'about-us';

export type PublicPageBlockType =
  | 'paragraph'
  | 'subheading'
  | 'bullets'
  | 'table';

export interface PublicPageParagraphBlock {
  type: 'paragraph';
  text: string;
}

export interface PublicPageSubheadingBlock {
  type: 'subheading';
  text: string;
}

export interface PublicPageBulletsBlock {
  type: 'bullets';
  items: string[];
}

export interface PublicPageTableBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

export type PublicPageBlock =
  | PublicPageParagraphBlock
  | PublicPageSubheadingBlock
  | PublicPageBulletsBlock
  | PublicPageTableBlock;

export interface PublicPageSection {
  heading?: string | null;
  blocks: PublicPageBlock[];
}

export interface PublicPageData {
  type: string;
  title: string;
  version?: string;
  effectiveDate?: string;
  updatedAt?: string;
  sections: PublicPageSection[];
}

export interface PublicPageResponse {
  success: boolean;
  message?: string;
  data: PublicPageData;
}

export interface PublicPageSummary {
  type: string;
  title: string;
  version?: string;
  effectiveDate?: string;
  updatedAt?: string;
}

export interface PublicPageListResponse {
  success: boolean;
  message?: string;
  data: PublicPageSummary[];
}

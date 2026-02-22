/** Normalized book metadata returned by the multi-source ISBN lookup */
export interface IsbnLookupResult {
  isbn10: string | null;
  isbn13: string | null;
  title: string;
  subtitle: string | null;
  authors: string;
  publisher: string | null;
  publicationDate: string | null;
  description: string | null;
  coverUrl: string | null;
  pageCount: number | null;
  language: string;
  category: string | null;
  source: "google" | "openlibrary" | "bnf" | "merged";
}

/** Raw result from a single source, before merging. All fields nullable. */
export interface PartialBookData {
  isbn10?: string | null;
  isbn13?: string | null;
  title?: string | null;
  subtitle?: string | null;
  authors?: string | null;
  publisher?: string | null;
  publicationDate?: string | null;
  description?: string | null;
  coverUrl?: string | null;
  pageCount?: number | null;
  language?: string | null;
  category?: string | null;
}

/** A single cover image candidate from cover search */
export interface CoverImageResult {
  url: string;
  thumbnailUrl: string;
  source: "google_books" | "openlibrary";
  title?: string;
}

/** Response from the cover search API */
export interface CoverSearchResponse {
  images: CoverImageResult[];
  query: string;
}

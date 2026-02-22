import { IsbnLookupResult, PartialBookData } from "@/types/isbn";

// ---- In-memory cache ----
const cache = new Map<string, { data: IsbnLookupResult; timestamp: number }>();
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

function getCached(isbn: string): IsbnLookupResult | null {
  const entry = cache.get(isbn);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL_MS) return entry.data;
  if (entry) cache.delete(isbn);
  return null;
}

function setCache(isbn: string, data: IsbnLookupResult): void {
  cache.set(isbn, { data, timestamp: Date.now() });
  if (cache.size > 200) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
}

// ---- Google Books Provider ----
async function fetchFromGoogleBooks(
  isbn: string
): Promise<PartialBookData | null> {
  try {
    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
    let url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`;
    if (apiKey) url += `&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    if (!data.items || data.items.length === 0) return null;

    const vol = data.items[0].volumeInfo;
    const identifiers = vol.industryIdentifiers || [];

    return {
      isbn10:
        identifiers.find((id: any) => id.type === "ISBN_10")?.identifier ||
        null,
      isbn13:
        identifiers.find((id: any) => id.type === "ISBN_13")?.identifier ||
        null,
      title: vol.title || null,
      subtitle: vol.subtitle || null,
      authors: vol.authors?.join(", ") || null,
      publisher: vol.publisher || null,
      publicationDate: vol.publishedDate || null,
      description: vol.description || null,
      coverUrl:
        vol.imageLinks?.thumbnail?.replace("http://", "https://") || null,
      pageCount: vol.pageCount || null,
      language: vol.language || null,
      category: vol.categories?.[0] || null,
    };
  } catch (error) {
    console.error("[GoogleBooks] Error:", error);
    return null;
  }
}

// ---- Open Library Provider (fixed endpoint with author names) ----
async function fetchFromOpenLibrary(
  isbn: string
): Promise<PartialBookData | null> {
  try {
    const response = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
    );
    if (!response.ok) return null;

    const data = await response.json();
    const bookKey = `ISBN:${isbn}`;
    const book = data[bookKey];
    if (!book) return null;

    return {
      isbn10: book.identifiers?.isbn_10?.[0] || null,
      isbn13: book.identifiers?.isbn_13?.[0] || null,
      title: book.title || null,
      subtitle: book.subtitle || null,
      authors: book.authors?.map((a: any) => a.name).join(", ") || null,
      publisher: book.publishers?.[0]?.name || null,
      publicationDate: book.publish_date || null,
      description:
        typeof book.excerpts?.[0]?.text === "string"
          ? book.excerpts[0].text
          : null,
      coverUrl: book.cover?.large || book.cover?.medium || null,
      pageCount: book.number_of_pages || null,
      language: book.languages?.[0]?.key?.split("/")?.pop() || null,
      category: book.subjects?.[0]?.name || null,
    };
  } catch (error) {
    console.error("[OpenLibrary] Error:", error);
    return null;
  }
}

// ---- BnF SRU Provider ----
async function fetchFromBnF(isbn: string): Promise<PartialBookData | null> {
  try {
    const { XMLParser } = await import("fast-xml-parser");

    const url = `https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&query=bib.isbn%20adj%20%22${isbn}%22&recordSchema=unimarcXchange`;
    const response = await fetch(url);
    if (!response.ok) return null;

    const xmlText = await response.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
    });
    const parsed = parser.parse(xmlText);

    const { parseBnfResponse } = await import("./bnf-parser");
    return parseBnfResponse(parsed);
  } catch (error) {
    console.error("[BnF] Error:", error);
    return null;
  }
}

// ---- Merge Strategy ----
function mergeResults(
  google: PartialBookData | null,
  openLib: PartialBookData | null
): IsbnLookupResult | null {
  if (!google && !openLib) return null;

  const pick = <T>(
    g: T | null | undefined,
    o: T | null | undefined
  ): T | null =>
    g !== null && g !== undefined && g !== ""
      ? (g as T)
      : o !== null && o !== undefined && o !== ""
        ? (o as T)
        : null;

  const title = pick(google?.title, openLib?.title);
  if (!title) return null;

  return {
    isbn10: pick(google?.isbn10, openLib?.isbn10),
    isbn13: pick(google?.isbn13, openLib?.isbn13),
    title,
    subtitle: pick(google?.subtitle, openLib?.subtitle),
    authors: pick(google?.authors, openLib?.authors) || "Inconnu",
    publisher: pick(google?.publisher, openLib?.publisher),
    publicationDate: pick(google?.publicationDate, openLib?.publicationDate),
    description: pick(google?.description, openLib?.description),
    coverUrl: pick(google?.coverUrl, openLib?.coverUrl),
    pageCount: pick(google?.pageCount, openLib?.pageCount),
    language: pick(google?.language, openLib?.language) || "fr",
    category: pick(google?.category, openLib?.category),
    source:
      google && openLib ? "merged" : google ? "google" : "openlibrary",
  };
}

// ---- Main Lookup Function ----
export async function lookupIsbn(
  isbn: string
): Promise<IsbnLookupResult | null> {
  // Check cache first
  const cached = getCached(isbn);
  if (cached) return cached;

  // Tier 1+2: Query Google Books and Open Library in parallel
  const [googleResult, openLibResult] = await Promise.allSettled([
    fetchFromGoogleBooks(isbn),
    fetchFromOpenLibrary(isbn),
  ]);

  const google =
    googleResult.status === "fulfilled" ? googleResult.value : null;
  const openLib =
    openLibResult.status === "fulfilled" ? openLibResult.value : null;

  let result = mergeResults(google, openLib);

  // Tier 3: If both failed, try BnF as fallback
  if (!result) {
    const bnfResult = await fetchFromBnF(isbn);
    if (bnfResult?.title) {
      result = {
        isbn10: bnfResult.isbn10 || null,
        isbn13: bnfResult.isbn13 || null,
        title: bnfResult.title,
        subtitle: bnfResult.subtitle || null,
        authors: bnfResult.authors || "Inconnu",
        publisher: bnfResult.publisher || null,
        publicationDate: bnfResult.publicationDate || null,
        description: bnfResult.description || null,
        coverUrl: null,
        pageCount: bnfResult.pageCount || null,
        language: bnfResult.language || "fr",
        category: bnfResult.category || null,
        source: "bnf",
      };
    }
  }

  if (result) setCache(isbn, result);

  return result;
}

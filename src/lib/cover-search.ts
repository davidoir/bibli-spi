import { CoverImageResult } from "@/types/isbn";

/**
 * Search Google Books by title+author and extract cover thumbnails.
 */
async function searchGoogleBooksCovers(
  query: string
): Promise<CoverImageResult[]> {
  try {
    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
    let url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=8&printType=books`;
    if (apiKey) url += `&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) return [];

    const data = await response.json();
    if (!data.items) return [];

    return data.items
      .filter((item: any) => item.volumeInfo?.imageLinks?.thumbnail)
      .map((item: any) => {
        const vol = item.volumeInfo;
        const thumb = vol.imageLinks.thumbnail.replace("http://", "https://");
        // Replace zoom=1 with zoom=0 for higher resolution
        const large = thumb
          .replace("&zoom=1", "&zoom=0")
          .replace("zoom=1", "zoom=0");

        return {
          url: large,
          thumbnailUrl: thumb,
          source: "google_books" as const,
          title: vol.title,
        };
      });
  } catch (error) {
    console.error("[CoverSearch:Google] Error:", error);
    return [];
  }
}

/**
 * Search Open Library by title and extract covers.
 */
async function searchOpenLibraryCovers(
  query: string
): Promise<CoverImageResult[]> {
  try {
    const response = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=key,title,cover_i,author_name`
    );
    if (!response.ok) return [];

    const data = await response.json();
    if (!data.docs) return [];

    return data.docs
      .filter((doc: any) => doc.cover_i)
      .map((doc: any) => ({
        url: `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`,
        thumbnailUrl: `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`,
        source: "openlibrary" as const,
        title: doc.title,
      }));
  } catch (error) {
    console.error("[CoverSearch:OpenLibrary] Error:", error);
    return [];
  }
}

/**
 * Search for cover images across multiple sources.
 * Queries Google Books + Open Library in parallel, returns combined results.
 */
export async function searchCovers(
  query: string
): Promise<CoverImageResult[]> {
  const [googleResults, openLibResults] = await Promise.allSettled([
    searchGoogleBooksCovers(query),
    searchOpenLibraryCovers(query),
  ]);

  const google =
    googleResults.status === "fulfilled" ? googleResults.value : [];
  const openLib =
    openLibResults.status === "fulfilled" ? openLibResults.value : [];

  return [...google, ...openLib];
}

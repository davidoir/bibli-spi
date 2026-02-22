import { PartialBookData } from "@/types/isbn";

/**
 * Parse the BnF SRU response (already parsed from XML to JS object by fast-xml-parser).
 *
 * UNIMARC field reference:
 * - 010 $a = ISBN
 * - 200 $a = title, $e = subtitle, $f = author statement
 * - 210 $c = publisher, $d = publication date
 * - 215 $a = physical description (contains page count)
 * - 101 $a = language code
 * - 606 $a = subject
 * - 330 $a = abstract/description
 */
export function parseBnfResponse(parsed: any): PartialBookData | null {
  try {
    const searchResponse =
      parsed?.["srw:searchRetrieveResponse"] ||
      parsed?.["searchRetrieveResponse"];
    if (!searchResponse) return null;

    const records =
      searchResponse["srw:records"]?.["srw:record"] ||
      searchResponse["records"]?.["record"];
    if (!records) return null;

    const record = Array.isArray(records) ? records[0] : records;
    const recordData =
      record?.["srw:recordData"] || record?.["recordData"];
    if (!recordData) return null;

    const collection =
      recordData["record"] ||
      recordData["marc:record"] ||
      recordData;

    const datafields =
      collection?.["datafield"] ||
      collection?.["marc:datafield"] ||
      [];
    const fieldArray = Array.isArray(datafields) ? datafields : [datafields];

    function getSubfield(field: any, code: string): string | null {
      if (!field) return null;
      const subfields =
        field["subfield"] || field["marc:subfield"];
      if (!subfields) return null;
      const arr = Array.isArray(subfields) ? subfields : [subfields];
      const found = arr.find(
        (sf: any) => sf?.["@_code"] === code
      );
      if (!found) return null;
      return found["#text"] || (typeof found === "string" ? found : null);
    }

    function findField(tag: string): any {
      return fieldArray.find((f: any) => f?.["@_tag"] === tag);
    }

    const f200 = findField("200");
    const f010 = findField("010");
    const f210 = findField("210");
    const f215 = findField("215");
    const f101 = findField("101");
    const f606 = findField("606");
    const f330 = findField("330");

    const title = getSubfield(f200, "a");
    if (!title) return null;

    // Extract page count from physical description like "245 p."
    const physDesc = getSubfield(f215, "a");
    const pageMatch = physDesc?.match(/(\d+)\s*p/);
    const pageCount = pageMatch ? parseInt(pageMatch[1]) : null;

    const isbnRaw = getSubfield(f010, "a")?.replace(/[^0-9Xx]/g, "");

    return {
      isbn10: isbnRaw && isbnRaw.length === 10 ? isbnRaw : null,
      isbn13: isbnRaw && isbnRaw.length === 13 ? isbnRaw : null,
      title,
      subtitle: getSubfield(f200, "e") || null,
      authors: getSubfield(f200, "f") || null,
      publisher: getSubfield(f210, "c") || null,
      publicationDate: getSubfield(f210, "d") || null,
      description: getSubfield(f330, "a") || null,
      coverUrl: null,
      pageCount,
      language: getSubfield(f101, "a") || null,
      category: getSubfield(f606, "a") || null,
    };
  } catch (error) {
    console.error("[BnF Parser] Error:", error);
    return null;
  }
}

export interface CollectionInfo {
  slug: string;
  title: string;
  nicknames: string[];
}

export const COLLECTIONS: CollectionInfo[] = [
  {
    slug: "hymns",
    title: "Hymns of The Church of Jesus Christ of Latter-day Saints",
    nicknames: [
      "hymns",
      "1985 hymnbook",
      "'85 hymnbook",
      "85 hymnbook",
      "old hymnbook",
    ],
  },
  {
    slug: "childrens-songbook",
    title: "Children's Songbook of The Church of Jesus Christ of Latter-day Saints",
    nicknames: ["children's songbook", "primary songbook", "primary book"],
  },
  {
    slug: "hymns-for-home-and-church",
    title: "Hymns—For Home and Church",
    // NOTE: As of April 2026, this collection is online-only with hymn numbers starting at 1000.
    // In mid-2027, a physical book will be published and hymn numbers will be renumbered.
    // The extract-song-service API may be updated to handle both numbering systems.
    // Monitor for API changes in mid-2027 and update this MCP server if needed.
    nicknames: [
      "the new hymnbook",
      "the 2027 hymnbook",
      "the 2026 hymnbook",
      "new hymnbook",
    ],
  },
];

export function resolveCollection(input: string): string {
  const lower = input.toLowerCase();
  for (const c of COLLECTIONS) {
    if (c.slug === lower) return c.slug;
    if (c.nicknames.some((n) => n.toLowerCase() === lower)) return c.slug;
  }
  return input;
}

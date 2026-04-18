// MCP Server for LDS Song Info (extract-song-service wrapper)
//
// FUTURE CHANGE NOTICE (mid-2027):
// The "Hymns—For Home and Church" collection is currently online-only with hymn numbers
// starting at 1000. In mid-2027, a physical book will be published and hymn numbers will
// be renumbered. The extract-song-service API may be updated to support both numbering
// systems. Monitor for changes and update this server if the API contract changes.

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  TextContent,
} from "@modelcontextprotocol/sdk/types.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { SongData } from "./types.js";
import { searchSongs, getSongData } from "./api.js";
import { COLLECTIONS, resolveCollection } from "./collections.js";
import { downloadFile, saveSongData } from "./downloader.js";

const server = new Server(
  {
    name: "lds-song-info",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_hymn_info",
      description:
        "Get detailed information about a hymn by its number, including title, tune name, meter, tempo range, verses, and credits",
      inputSchema: {
        type: "object",
        properties: {
          hymn_number: {
            type: "string",
            description: "The hymn number (e.g., '201', '85')",
          },
          collection: {
            type: "string",
            description:
              "Collection name or slug (e.g., 'hymns', 'Primary songbook', '85 hymnbook'). Defaults to 'hymns'",
          },
        },
        required: ["hymn_number"],
      },
    },
    {
      name: "search_hymns",
      description: "Search for hymns by title across collections",
      inputSchema: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Title substring to search for (case-insensitive)",
          },
          collection: {
            type: "string",
            description:
              "Collection name or slug to limit search. If omitted, searches all collections",
          },
        },
        required: ["title"],
      },
    },
    {
      name: "list_collections",
      description:
        "List all available hymn collections and their known nicknames",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "download_midi",
      description: "Download and save the MIDI audio file for a hymn to disk. Saves as {hymn_number}.midi in DOWNLOAD_DIR. Use this to get the audio file for a specific hymn.",
      inputSchema: {
        type: "object",
        properties: {
          hymn_number: {
            type: "string",
            description: "The hymn number (e.g., '100', '201')",
          },
          collection: {
            type: "string",
            description:
              "Collection name or slug (e.g., '85 hymnbook', 'Primary songbook'). Defaults to 'hymns' if omitted",
          },
        },
        required: ["hymn_number"],
      },
    },
    {
      name: "download_song_data",
      description:
        "Download and save the complete song data (JSON response) for a hymn to disk. Saves as {hymn_number}.song in DOWNLOAD_DIR. Contains title, tune name, meter, tempo, lyrics, credits, and all metadata.",
      inputSchema: {
        type: "object",
        properties: {
          hymn_number: {
            type: "string",
            description: "The hymn number (e.g., '1003', '25')",
          },
          collection: {
            type: "string",
            description:
              "Collection name or slug. Defaults to 'hymns' if omitted",
          },
        },
        required: ["hymn_number"],
      },
    },
  ],
}));

function formatSongData(data: SongData): string {
  const lines: string[] = [
    `Title: ${data.title}`,
    `Number: ${data.number}`,
    `Hymnal: ${data.hymnal}`,
    `Tune Name: ${data.tuneName}`,
    `Time Signature: ${data.meter.timeSignature.beats}/${data.meter.timeSignature.beatType}`,
    `Lyricist: ${data.lyricist}`,
    `Composer: ${data.composer}`,
    `Meter: ${data.meter.meterName} (${data.meter.meterPattern})`,
    `Tempo Range: ${data.tempoRange}`,
    `Verses: ${data.verses}`,
  ];
  return lines.join("\n");
}

function formatSongList(
  songs: Array<{ number: string; title: string; hymnal: string; slug: string }>
): string {
  if (songs.length === 0) return "No hymns found";
  return songs
    .map((s) => `#${s.number} - ${s.title} (${s.hymnal})`)
    .join("\n");
}

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  try {
    if (name === "get_hymn_info") {
      const hymn_number = String(args.hymn_number);
      const collection = resolveCollection(
        String(args.collection ?? "hymns")
      );

      const songs = await searchSongs({ number: hymn_number, collection });
      if (!songs.length) {
        return {
          content: [
            {
              type: "text" as const,
              text: `No hymn #${hymn_number} found in collection '${collection}'`,
            },
          ],
        };
      }

      const data = await getSongData(songs[0].slug);
      if (!data) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Could not fetch song data for slug '${songs[0].slug}'`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text" as const,
            text: formatSongData(data),
          },
        ],
      };
    } else if (name === "search_hymns") {
      const title = String(args.title);
      const collection = args.collection
        ? resolveCollection(String(args.collection))
        : undefined;

      const songs = await searchSongs({ title, collection });
      return {
        content: [
          {
            type: "text" as const,
            text: formatSongList(songs),
          },
        ],
      };
    } else if (name === "list_collections") {
      const lines = COLLECTIONS.map((c) => {
        const nicknameStr = c.nicknames.join(", ");
        return `${c.title}\n  Slug: ${c.slug}\n  Nicknames: ${nicknameStr}`;
      });
      return {
        content: [
          {
            type: "text" as const,
            text: lines.join("\n\n"),
          },
        ],
      };
    } else if (name === "download_midi") {
      const hymn_number = String(args.hymn_number);
      const collection = resolveCollection(
        String(args.collection ?? "hymns")
      );

      const songs = await searchSongs({ number: hymn_number, collection });
      if (!songs.length) {
        return {
          content: [
            {
              type: "text" as const,
              text: `No hymn #${hymn_number} found in collection '${collection}'`,
            },
          ],
        };
      }

      const data = await getSongData(songs[0].slug);
      if (!data) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Could not fetch song data for slug '${songs[0].slug}'`,
            },
          ],
        };
      }

      const filepath = await downloadFile(data.midiUrl, `${hymn_number}.midi`);
      return {
        content: [
          {
            type: "text" as const,
            text: `MIDI file downloaded successfully: ${filepath}`,
          },
        ],
      };
    } else if (name === "download_song_data") {
      const hymn_number = String(args.hymn_number);
      const collection = resolveCollection(
        String(args.collection ?? "hymns")
      );

      const songs = await searchSongs({ number: hymn_number, collection });
      if (!songs.length) {
        return {
          content: [
            {
              type: "text" as const,
              text: `No hymn #${hymn_number} found in collection '${collection}'`,
            },
          ],
        };
      }

      const data = await getSongData(songs[0].slug);
      if (!data) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Could not fetch song data for slug '${songs[0].slug}'`,
            },
          ],
        };
      }

      const filepath = await saveSongData(data, `${hymn_number}.song`);
      return {
        content: [
          {
            type: "text" as const,
            text: `Song data downloaded successfully: ${filepath}`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text" as const,
          text: `Unknown tool: ${name}`,
        },
      ],
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text" as const,
          text: `Error: ${message}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});

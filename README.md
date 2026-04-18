# LDS Song Info MCP Server

An MCP (Model Context Protocol) server that connects Claude to the LDS Song Extraction Service, enabling Claude to answer questions about hymns and download hymn data.

## Features

- **Get hymn information** — Query hymn details by number (title, tune name, meter, tempo range, verses, credits)
- **Search hymns** — Find hymns by title substring across collections
- **List collections** — View available hymn collections and their nicknames
- **Download MIDI files** — Save hymn audio files to disk
- **Download song data** — Save complete hymn metadata as JSON files
- **Collection aliases** — Use nicknames like "85 hymnbook", "Primary songbook", "the new hymnbook"

## Prerequisites

- Node.js 20+ with [fnm](https://github.com/Schniz/fnm) (Fast Node Manager) or another Node version manager
- Extract Song Service running on `http://localhost:3000` (by default)
- Claude Desktop or Claude Code

## Installation

1. Clone or download this repository:
   ```bash
   git clone <repo-url> lds-song-info-mcp
   cd lds-song-info-mcp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the TypeScript:
   ```bash
   npm run build
   ```

## Configuration

### Claude Desktop

Edit `%APPDATA%\Claude\claude_desktop_config.json` (Windows) or `~/Library/Application Support/Claude/claude_desktop_config.json` (Mac):

```json
{
  "mcpServers": {
    "lds-song-info": {
      "command": "fnm",
      "args": ["exec", "--using", "24.12.0", "node", "C:\\Users\\<YourUsername>\\source\\repos\\lds-song-info-mcp\\dist\\index.js"]
    }
  }
}
```

**Note:** Replace the path with your actual installation path. Adjust the Node version (24.12.0) if needed.

### Claude Code

Edit `~/.claude/.mcp.json`:

```json
{
  "mcpServers": {
    "lds-song-info": {
      "command": "node",
      "args": ["/absolute/path/to/lds-song-info-mcp/dist/index.js"],
      "env": {
        "SONG_SERVICE_URL": "http://localhost:3000",
        "DOWNLOAD_DIR": "/path/to/downloads"
      }
    }
  }
}
```

## Environment Variables

- `SONG_SERVICE_URL` — Base URL of the Extract Song Service (default: `http://localhost:3000`)
- `DOWNLOAD_DIR` — Directory where MIDI and .song files are saved (default: current working directory)

## Available Tools

### `get_hymn_info`
Get detailed information about a hymn by number.

**Parameters:**
- `hymn_number` (required) — The hymn number (e.g., "201", "85")
- `collection` (optional) — Collection name or slug (e.g., "hymns", "85 hymnbook", "Primary songbook"). Defaults to "hymns"

**Example:**
```
What is the time signature and tempo of hymn 7 in the old hymnbook?
```

**Response includes:**
- Title, number, hymnal
- Tune name
- Time signature (beats/beatType)
- Lyricist, composer, credits
- Poetic meter and meter pattern
- Tempo range (BPM)
- Number of verses

### `search_hymns`
Search for hymns by title substring.

**Parameters:**
- `title` (required) — Title substring to search for (case-insensitive)
- `collection` (optional) — Limit search to a specific collection

**Example:**
```
Search for hymns with "families" in the title
```

### `list_collections`
List all available hymn collections and their known nicknames.

**Example:**
```
What collections are available?
```

**Returns:**
- Collection titles, slugs, and all known nicknames

### `download_midi`
Download and save the MIDI audio file for a hymn.

**Parameters:**
- `hymn_number` (required) — The hymn number
- `collection` (optional) — Collection name or slug. Defaults to "hymns"

**Saves as:** `{hymn_number}.midi` in `DOWNLOAD_DIR`

**Example:**
```
Download the MIDI file for hymn 100
```

### `download_song_data`
Download and save the complete song data (JSON) for a hymn.

**Parameters:**
- `hymn_number` (required) — The hymn number
- `collection` (optional) — Collection name or slug. Defaults to "hymns"

**Saves as:** `{hymn_number}.song` in `DOWNLOAD_DIR`

**File contains:**
- All hymn metadata (title, tune name, credits, etc.)
- Meter and time signature information
- Tempo range
- Lyrical meter analysis
- Introduction segment markers
- Lyrics (if available)
- MIDI URL

**Example:**
```
Download the song data for hymn 1003
```

## Collection Nicknames

### Hymns (1985 Hymnbook) — slug: `hymns`
- "hymns", "1985 hymnbook", "'85 hymnbook", "85 hymnbook", "old hymnbook"

### Children's Songbook — slug: `childrens-songbook`
- "children's songbook", "primary songbook", "primary book"

### Hymns—For Home and Church — slug: `hymns-for-home-and-church`
- "the new hymnbook", "the 2027 hymnbook", "the 2026 hymnbook", "new hymnbook"

## Examples

**Get hymn information:**
```
What is the meter of hymn 201?
What is the tempo range of hymn 196?
What is the tune name of hymn 3 in the Primary songbook?
```

**Download files:**
```
Download the MIDI file and song data for hymn 65 in the 85 hymnbook
```

**Search:**
```
Find all hymns with "families" in the title
```

## Future Changes (Mid-2027)

The "Hymns—For Home and Church" collection is currently online-only with hymn numbers starting at 1000. In mid-2027, a physical book will be published and hymn numbers will be renumbered. The extract-song-service API may be updated to support both numbering systems. Monitor for updates and adjust this server's configuration if the API changes.

## Development

Build the server:
```bash
npm run build
```

Run in development mode:
```bash
npm run dev
```

## Project Structure

```
src/
  index.ts          — MCP server entry point and tool definitions
  types.ts          — TypeScript interfaces for API responses
  api.ts            — HTTP client for the Extract Song Service
  collections.ts    — Collection slugs and nickname mappings
  downloader.ts     — File download utilities
```

## Troubleshooting

**Server won't start:**
- Ensure Node.js is installed and accessible via `fnm` or in your PATH
- Check that the Extract Song Service is running on localhost:3000
- Review the Claude Desktop logs for detailed error messages

**Tools not appearing in Claude:**
- Restart Claude Desktop after updating the configuration
- Verify the path to the built server (`dist/index.js`) is correct

**Downloads failing:**
- Ensure `DOWNLOAD_DIR` exists and is writable
- Verify the hymn number and collection name are correct

## License

This project is licensed under the MIT License. See [LICENSE.md](LICENSE.md) for details.

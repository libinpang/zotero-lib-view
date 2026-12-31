> Note: This plugin is vibe coded.

# Zotero Lib View

This project is a major enhancement of the original [bibnotes](https://github.com/stefanopagliari/bibnotes) project by Stefano Pagliari, and is maintained at [libinpang/zotero-lib-view](https://github.com/libinpang/zotero-lib-view).

Zotero Lib View is a comprehensive tool for importing, updating, and browsing your Zotero library directly inside Obsidian. It retains the powerful note-generation and annotation-formatting workflow of the original project while adding a structured, in-app Library View designed for managing reference-to-note connections seamlessly.

## What This Fork Adds

This version introduces a **library-first workflow** and several quality-of-life improvements:

- **Integrated Library View (`Zotero Library`)**: A dedicated table view that connects directly to your Zotero library via **Zotero SQLite (`zotero.sqlite`)**, **Zotero 7+ Local API**, or a **Better BibTeX JSON** file. No more switching apps just to find a reference.
- **Direct Zotero Database & Local API Support**: Read `zotero.sqlite` directly (using safe temporary snapshot copies with WAL support, even when Zotero is closed) or connect live to Zotero 7+'s built-in Local API—no Better BibTeX export required on desktop. Native Zotero PDF annotations are also extracted automatically.
- **Multi-Dimensional Filtering & Resizable Columns**: Filter references by Collection, Tag, Type, Publication, Year range, Date Added, Author (including co-authors), and status flags (`Obsidian Note`, `PDF`, `Zotero Notes`, `DOI`) with removable filter chips, drag-to-resize columns, and selectable table text.
- **PDF-to-Vault Copy & Consistency Sync**: Copy Zotero PDFs into your vault with pre-copy existence checks (including renamed duplicate detection), two-sided **SHA-256** consistency comparison, multi-select batch import, and full support for **linked files** (`attachments:`, `prefs.js` auto-detection, symlinks / already-in-vault detection, Zotero Local API `/file` fallback) and **linked PDF URLs**.
- **Note-Aware Entries & Editable Templates**: Clicking a citation key opens or creates its literature note. Choose from built-in presets—including **Plain**, **Admonition**, and **Properties (YAML Frontmatter)**—and customize them directly in the always-visible template editor.
- **Sidebar or Tab**: Open the library view as a normal tab or pin it to the right sidebar.
- **Custom Obsidian URI Support**: Use links like `obsidian://zotero-library?vault=YourVault&view=tab` to jump straight into your library.
- **Automatic Sync**: Watches for changes in your exported Better BibTeX JSON or local `zotero.sqlite` / `zotero.sqlite-wal` and refreshes the view automatically.
- **Configurable Columns & Reorganized Settings**: Customize which metadata fields are visible and organize all plugin options across 6 top-level groups and 9 native Obsidian 1.13+ sub-pages.
- **Note-Page Integration**: Adds a header button to your literature notes to quickly jump back to the library entry.
- **Markdown Library Table Export**: Export the Library View (matching your configured columns, sort order, and note wikilinks) into a single Markdown table note for AI agents or offline reference, with optional auto-sync.
- **Companion MCP Server (stdio / Node CLI)**: Connect external AI agents (Claude Desktop, Cursor, Antigravity, Claude Code) directly to your Zotero library (SQLite, Local API, or Better BibTeX JSON) and Obsidian literature notes without opening Obsidian.

## Recommended Workflow

1. **Choose a Data Source**: Open **Settings → Zotero Lib View → Data Source & Sync → Data Source** and pick one of:
   - **Zotero SQLite database (direct, desktop)**: Reads `zotero.sqlite` directly—works offline with zero Zotero plugins required.
   - **Zotero Local API (Zotero 7+, desktop)**: Connects live to Zotero's built-in local HTTP API (`http://127.0.0.1:23119`).
   - **Better BibTeX JSON (vault file)**: Classic workflow using an exported JSON inside your vault (works on both desktop and mobile).
2. **Test & Configure**: Click **Test Connection** to verify your data source, configure your PDF folder under **Attachments → PDF Attachments**, and pick or customize a template under **Literature Notes & Templates**.
3. **Browse, Sync PDFs & Create Notes**: Open **Zotero Library** to explore and filter your references. Click any cite key to generate or open its literature note, or click **Sync PDFs** / **Sync PDF** to verify and copy PDF attachments into your vault.
4. **Read & Annotate**: Enjoy a seamless transition from browsing your library to reading local PDFs and editing research notes.

![](images/library-with-note.png)

## Installation

### Upgrading from bibnotes / Zotero Library View
This plugin was previously known as **bibnotes** and later **Zotero Library View**. The plugin ID is now `zotero-lib-view`. If you are upgrading from an older version, move (or copy) your existing `data.json` into `.obsidian/plugins/zotero-lib-view/` to preserve your settings.

### Manual Installation
1. Download the latest release from GitHub.
2. Unzip or clone the release into your vault's `.obsidian/plugins/zotero-lib-view/` directory.
3. Enable "Zotero Lib View" in the Community plugins settings.

### Via BRAT
If you have the [BRAT plugin](https://github.com/TfTHacker/obsidian42-brat/) installed:
1. Use `libinpang/zotero-lib-view` to add it as a Beta plugin.
2. Enable it in the Community plugins tab.

---

## Library View (`Zotero Library`)

The Library View (displayed as **Zotero Library** in your workspace) is the core enhancement of this fork. It allows you to interact with your bibliography as a structured database within Obsidian.

- **Configurable & Resizable Columns**: Choose from `Obsidian Notes`, `Year`, `Type`, `Title`, `Authors`, `Publication`, `Tags`, `Collections`, `Parent Collections`, `Added`, or any custom field discovered from your Zotero data source. Drag column borders to resize (double-click to reset).
- **Live Search & Multi-Dimensional Filters**: Search across the *full* library record (including abstract and tags), or click **Filter** to narrow by Collection, Tag, Type, Publication, Year range, Date Added, Author (including co-authors), and status (`Obsidian Note`, `PDF`, `Zotero Notes`, `DOI`), with removable active filter chips.
- **Sorting & Selectable Text**: Click any sortable header to reorder your library, and freely select/copy text inside table cells without accidentally triggering link clicks.
- **Note-Aware & Per-Row Actions**: Clicking the cite key opens or creates the note; `Actions` buttons let you open the **PDF** (preferring your vault copy when present), **Sync PDF** into your vault, open the **Web** URL, or jump to **Zotero**.
- **Toolbar Actions**: Click **Sync PDFs** to check and batch-copy PDFs for the current view (respecting active search/filters), **Refresh** to reload live data on demand, or **Export Table** to generate a Markdown library table.

![](images/library-view-overview.png)

---

## PDF Attachments & Vault Sync

Copy PDF attachments from Zotero into your Obsidian vault with automatic existence checks, two-sided consistency verification, and support for linked attachments.

### Pre-Copy Existence Check & SHA-256 Consistency Verification

Before writing any file, the sync scanner inspects both Zotero and your vault:

- **Vault existence detection**: Checks the planned target path, matching filenames anywhere in your vault, and **size-indexed SHA-256 content hashes** so renamed duplicates already stored elsewhere in your vault are detected automatically.
- **Two-sided SHA-256 comparison**: Compares Zotero's PDF against the existing vault PDF and reports size, modification time, short SHA-256 hash, and which side is newer:
  - **Ready to Copy**: Not yet in the vault.
  - **Consistent**: Already at the target path with an identical SHA-256 hash (skipped).
  - **In Vault (Other Path)**: Identical PDF already exists elsewhere in the vault (skipped by default to avoid duplicates).
  - **Linked in Vault**: Zotero's linked attachment (or symlink) already points directly to a PDF inside your vault (skipped to avoid duplicating or overwriting itself).
  - **Inconsistent / Name Conflict (Differs)**: Vault contains a PDF with different content—choose **Skip (Keep Vault)**, **Overwrite Vault**, or **Keep Both** (saves with a `-zotero` suffix).
  - **Unresolved**: Attachment could not be resolved or downloaded, with an actionable hint.

### Handling Linked Attachments (File Links & URL Links)

- **Linked Local Files (`linked_file`)**: Supports absolute paths, `file://` URIs, symlinks (resolved via `realpath`), and Zotero relative paths (`attachments:...`). For `attachments:...`, the plugin resolves paths in order:
  1. Your configured **Zotero Linked Attachment Base Directory** setting.
  2. Automatic detection from Zotero's `prefs.js` (`extensions.zotero.baseAttachmentPath`).
  3. Relative to your Obsidian vault root.
  4. Fallback binary download via **Zotero 7+ Local API** (`/api/users/0/items/<key>/file`).
- **Linked URLs (`linked_url`)**: When **Download Linked URL PDFs** is enabled, downloads PDFs from HTTP(S) links (including automatic arXiv `/abs/` → `/pdf/...pdf` normalization), validates the `%PDF-` header (rejecting login or paywall HTML pages cleanly), and runs the same SHA-256 consistency and duplicate checks before saving.

### Multi-Select Sync Modal & Entry Points

- **Multi-select interface**: Check or uncheck individual PDFs, use **Shift + Click** for range selection, or use the quick toolbar (**Select All / Select Visible**, **Missing Only**, **Clear Selection**) together with status tabs and search.
- **Where to run**:
  - **Settings → Zotero Lib View → Attachments → PDF Attachments → Check & Sync PDFs**
  - **Zotero Library** toolbar (**Sync PDFs**) or row **Actions** (**Sync PDF**)
  - Command Palette: **Check & Copy PDF Attachments to Vault** / **Check & Copy PDF for Current Literature Note**
  - Optional automatic sync on note creation/update (**Copy PDF When Creating/Updating Notes**).

---

## AI Agent Integration

Zotero Lib View provides two built-in ways to let AI agents read your Zotero library and answer questions grounded in your references and notes. Both can be configured under **Settings → Zotero Lib View → Library View & AI Integration → AI Agent Integration & MCP**.

### 1. Markdown Library Table Export (Direct & Universal)

Export your entire library into a single Markdown note whose columns, custom fields, and sort order match your current **Library View**:

- **How to export**: Click **Export Table** in the Library View header, or run the command **Zotero Lib View: Export Library Table**.
- **Settings**:
  - **Library Table File**: Relative vault path for the generated Markdown table (defaults to `Zotero Library Table.md`; leave blank to save inside your configured Export Path).
  - **Auto Export Library Table**: Automatically keep the table up to date whenever your Better BibTeX JSON, Zotero SQLite database, literature notes, or Library View sort order changes.
- **What's included**: YAML frontmatter with library stats, note wikilinks (`[[...]]`) in the `Obsidian Notes` column so agents can follow links into individual literature notes, and Markdown links for PDF/Web/Zotero actions.

### 2. Companion MCP Server (stdio / Node CLI)

For external AI clients that support the **Model Context Protocol (MCP)**—such as **Claude Desktop**, **Cursor**, **Antigravity**, and **Claude Code**—this repository ships with a standalone, zero-extra-dependency stdio MCP server (`mcp-server.cjs`).

- **Auto-discovery & hot reload**: When located inside `<Vault>/.obsidian/plugins/zotero-lib-view/`, `mcp-server.cjs` automatically detects your vault root and reads `data.json` (`dataSource`, `bibPath`, `zoteroDataDir`, `zoteroLocalApiUrl`, `exportPath`, `exportTitle`). It hot-reloads automatically across all three data sources without restarting your AI client:
  - `bib-json`: watches JSON `mtime` and file size.
  - `zotero-sqlite`: tracks `zotero.sqlite` and `zotero.sqlite-wal` timestamps/sizes and reads safely via a temporary snapshot copy.
  - `zotero-local-api`: checks Zotero's `Last-Modified-Version` header before re-fetching the library.
- **One-click setup in Settings**: Open **Settings → Zotero Lib View → Library View & AI Integration → AI Agent Integration & MCP** to view the pre-filled JSON snippet for your vault and click **Copy MCP JSON** or **Copy Claude Code CLI**.
- **Example MCP client configuration**:

```json
{
  "mcpServers": {
    "zotero-lib-view": {
      "command": "node",
      "args": [
        "/path/to/your/vault/.obsidian/plugins/zotero-lib-view/mcp-server.cjs"
      ]
    }
  }
}
```

- **Exposed MCP Tools**:
  - `get_library_overview`: Library statistics, year range, item types, and top collections/tags.
  - `list_collections_and_tags`: Complete collection hierarchy and tag counts.
  - `search_references`: Filter and search by keyword, tag, collection, author, item type, year range, or note availability.
  - `get_reference_detail`: Full metadata, abstract, attachments/PDF paths, Zotero links, and Zotero annotations/notes converted to Markdown.
  - `get_literature_note`: Read the associated Obsidian Markdown literature note (supports `offset` and `maxChars` pagination).
  - `search_literature_notes`: Full-text search across exported Obsidian literature notes with context snippets.
- **Exposed MCP Resources**: `zotero://library/overview`, `zotero://library/collections`, `zotero://library/tags`.
- **Optional CLI flags & environment variables**:
  - `--source <bib-json|zotero-sqlite|zotero-local-api>` (`ZOTERO_LIB_SOURCE`)
  - `--vault <path>` (`ZOTERO_LIB_VAULT`)
  - `--bib <path>` (`ZOTERO_LIB_BIB`)
  - `--zotero-dir <path>` (`ZOTERO_LIB_ZOTERO_DIR`)
  - `--local-api-url <url>` (`ZOTERO_LIB_LOCAL_API_URL`)
  - `--export-path <path>` (`ZOTERO_LIB_EXPORT_PATH`)
  - `--export-title <template>` (`ZOTERO_LIB_EXPORT_TITLE`)
  - `--config <path>` (`ZOTERO_LIB_CONFIG`)
- **Rebuilding from source**: Run `npm run build:mcp` to rebuild `mcp-server.cjs`.

---

## Connecting Your Zotero Library to Obsidian

Under **Settings → Zotero Lib View → Data Source & Sync**, select one of three data sources and click **Test Connection** to verify it:

| Data Source | Platform | Zotero Running? | Better BibTeX Required? | Auto-Refresh |
| :--- | :--- | :--- | :--- | :--- |
| **Zotero SQLite database** | Desktop | No (works offline) | No | Watches `zotero.sqlite` / `-wal` |
| **Zotero Local API** | Desktop | Yes (Zotero 7+) | No | Manual **Refresh** button / live on load |
| **Better BibTeX JSON** | Desktop & Mobile | Only for export | Yes | Watches vault JSON file |

### Option 1: Direct Zotero SQLite Database (`zotero-sqlite`)

Read your local Zotero database directly without exporting JSON or running Zotero:

- Set **Data Source** to **Zotero SQLite database (direct, desktop)**.
- Set **Zotero Data Directory or SQLite Path** to your Zotero data folder (e.g., `~/Zotero`) or directly to `zotero.sqlite`. Leave it blank to auto-detect `~/Zotero`.
- **Safe read-only access**: Before querying, the plugin copies `zotero.sqlite` (along with `-wal` and `-shm` sidecars when present) into a temporary directory and opens the snapshot read-only (`PRAGMA query_only = ON`), then removes the temporary copy immediately. Your live Zotero database is never locked or modified.
- **Citation keys**: Resolved in order from Zotero's native `citationKey` field → `Citation Key:` in `Extra` → `better-bibtex.sqlite` (if present in the same folder) → Zotero `itemKey`.
- **Native PDF annotations**: Un-exported PDF highlights, comments, and image annotations from `itemAnnotations` are automatically included alongside your Zotero notes without duplicating annotations already added to a Zotero note.

### Option 2: Zotero 7+ Local API (`zotero-local-api`)

Connect live to Zotero 7+'s built-in read-only local HTTP API without touching SQLite files:

- In Zotero, open **Settings → Advanced** and enable **"Allow other applications on this computer to communicate with Zotero"**.
- In Obsidian, set **Data Source** to **Zotero Local API (Zotero 7+, desktop)**.
- Set **Zotero Local API URL** to `http://127.0.0.1:23119` (default; `http://localhost:23119` is also supported).
- **Citation keys & native annotations**: Automatically reads native `citationKey` (falling back to `Extra` → `itemKey`), local attachment paths from enclosure links, child notes, and un-exported native PDF annotations.

### Option 3: Better BibTeX JSON (`bib-json`, Desktop & Mobile)

Export your library as a Better BibTeX JSON file and save it inside your vault (recommended if you also sync and browse on Obsidian Mobile):

- install within Zotero the plugin ["Better BibTex for Zotero"](https://retorque.re/zotero-better-bibtex/installation/).
- in the main menu of Zotero go to `File > Export Library` (or right-click a collection/folder and select `Export Collection/Items`).
- select the export format "**BetterBibTex Json**".
- select **"Export Notes"** if you would like to import annotations into Obsidian.
- *(Optional)* select **"Keep updated"** to automatically update the exported library once an entry is changed.
- save the BetterBibTex JSON file in a folder **within** your Obsidian Vault.
- in the plugin settings within Obsidian, set **Data Source** to **Better BibTeX JSON (vault file)**, add the **relative path** to the JSON file, and configure the folder where you would like literature notes to be stored.

![](images/Export_Zotero.jpg)

---

## Commands

The plugin introduces several commands to streamline your research:

- **Create/Update Literature Note**: Prompts you to choose a reference from your library. If it hasn't been imported yet, a new note is generated. If it exists, its content is updated based on your "Save Manual Edits" settings. You can also select "Entire Library" to batch process everything.
- **Sync / Update All Literature Notes**: Batch-updates existing literature notes (and optionally creates missing ones, controlled by **Update Existing/All Notes**) for references modified in Zotero since the last sync.
- **Refresh Library View**: Reloads your Zotero data source and refreshes open **Zotero Library** views without creating or modifying any literature notes.
- **Open Library in Tab** / **Open Library in Sidebar**: Opens the structured **Zotero Library** interface.
- **Update Current Literature Note**: Refreshes the metadata and annotations for the note currently active in your editor.
- **Check & Copy PDF Attachments to Vault**: Opens the multi-select PDF consistency check and batch copy modal for your library.
- **Check & Copy PDF for Current Literature Note**: Checks and syncs the Zotero PDF attachment(s) for the active literature note.
- **Export Library Table**: Generates or updates the Markdown library table matching the current Library View columns and sort order.

![](images/SelectCommandExample.png)

---

## Create Literature Notes

By default, the plugin exports both metadata and Zotero annotations.

### Templates
Under **Settings → Zotero Lib View → Literature Notes & Templates**, choose a built-in preset—**Plain**, **Admonition**, or **Properties (YAML Frontmatter)** (pure YAML frontmatter ready for Obsidian Properties & Bases)—or edit the always-visible **Template Content** editor directly. Picking any preset loads its content into the editor, and editing it automatically saves your changes as a **Custom Template**.

### Placeholders
You can use placeholders in your templates to insert metadata from Better BibTeX and Zotero. In general, any field present in the exported Better BibTeX JSON can be used directly in the template with the form `{{fieldName}}`.

Common metadata placeholders include:

- `{{citeKey}}` / `{{citekey}}`: the Better BibTeX citation key.
- `{{title}}`: the item title.
- `{{itemType}}`: the Zotero item type.
- `{{author}}` / `{{authors}}`: formatted author surname key.
- `{{authorInitials}}` / `{{authorsInitials}}`: formatted author key using initials.
- `{{authorFullName}}` / `{{authorsFullName}}`: formatted author key using full names.
- `{{editor}}`: editor names.
- `{{translator}}`: translator names.
- `{{publisher}}`: publisher.
- `{{place}}`: place of publication.
- `{{series}}`: series title.
- `{{seriesNumber}}`: series number.
- `{{publicationTitle}}`: journal, conference, or publication title.
- `{{volume}}`: volume number.
- `{{issue}}`: issue number.
- `{{pages}}`: page range.
- `{{year}}` / `{{date}}`: publication year.
- `{{DOI}}`, `{{ISBN}}`, `{{ISSN}}`: identifier fields.
- `{{abstractNote}}`: abstract text.
- `{{url}}`, `{{uri}}`, `{{eprint}}`: URL-style metadata fields.

Placeholders for links and files:

- `{{localLibraryLink}}`: link target for the Zotero library entry.
- `{{localLibrary}}`: Zotero library URI for the item.
- `{{zoteroReaderLink}}`: Markdown links to open attachments in the Zotero reader (for the note body).
- `{{zoteroReaderLinkYamlList}}`: a YAML list of plain Zotero reader URIs (for Properties/frontmatter).
- `{{file}}`: file information exported by Better BibTeX; falls back to attachment links when absent.
- `{{localFile}}`: local attachment links labeled with attachment titles.
- `{{localFilePathLink}}`: local attachment links labeled with file paths.
- `{{filePath}}`: legacy links that select attachments in Zotero.

Local file links require attachment `path` values in the JSON export. Absolute paths are recommended; relative paths remain relative to the generated note. Attachments without a local path are skipped.

Placeholders for people and citations:

- `{{creator}}`: all creators combined according to the configured name format.
- `{{citationInLine}}`: inline citation string based on authors and year.
- `{{citationInLineInitials}}`: inline citation string using author initials.
- `{{citationInLineFullName}}`: inline citation string using full author names.
- `{{citationShort}}`: shortened citation form.
- `{{citationFull}}`: fuller citation form.

Placeholders for tags and collections:

- `{{keywordsZotero}}`: tags coming from Zotero metadata.
- `{{keywordsPDF}}`: tags extracted from the PDF annotation workflow.
- `{{keywords}}` / `{{keywordsAll}}`: combined keyword list.
- `{{collections}}`: collections/folders where the entry is located.
- `{{collectionsParent}}`: collections/folders where the entry is located, plus their parent folders.

Placeholders for notes and annotations:

- `{{UserNotes}}`: Zotero notes attached to the item.
- `{{PDFNotes}}`: all highlights, comments, tags, and images extracted from the PDF.
- `{{Images}}`: all images extracted via the Zotero PDF Reader.
- `{{Yellow}}`, `{{Red}}`, `{{Green}}`, `{{Blue}}`, `{{Purple}}`, `{{Black}}`, `{{White}}`, `{{Gray}}`, `{{Orange}}`, `{{Cyan}}`, `{{Magenta}}`, `{{CustomHex}}`: annotations filtered by highlight color.

For repeated values such as creators, keywords, and collections, you can also wrap placeholders in formatting markers:

- `[[{{keywords}}]]` or `[[{{collections}}]]`: export as wikilinks.
- `"{{keywords}}"`: export as quoted values.
- `#{{keywords}}`: export as tags.

This fork also adds YAML-friendly wikilink list placeholders for Obsidian Properties/frontmatter:

- `{{keywordsYamlWikiList}}`: exports keywords as:
  ```yaml
  - "[[Keyword A]]"
  - "[[Keyword B]]"
  ```
- `{{collectionsYamlWikiList}}`: exports collections as:
  ```yaml
  - "[[Collection A]]"
  - "[[Collection B]]"
  ```

For multiple Zotero attachments in a list property, put `{{zoteroReaderLinkYamlList}}` on its own **unindented** line below the property name. Do not wrap it in quotes or prepend a list marker:

```markdown
---
readerLinks:
{{zoteroReaderLinkYamlList}}
---
```

Example output:

```yaml
---
readerLinks:
  - "zotero://open-pdf/library/items/ABCD1234"
  - "zotero://open-pdf/groups/12345/items/EFGH5678"
---
```

The list contains plain URIs because Properties do not render Markdown links. Values are YAML-safe; attachment titles are not included. Missing or invalid attachment addresses are skipped, duplicates are removed, and an item without valid addresses produces an empty list (`readerLinks: []`). Existing missing-field settings do not remove this empty list. Use `{{zoteroReaderLink}}` in the note body when you want links with attachment titles.

### Note Title
Specify the format of the note title (e.g., `{{citeKey}}`, `{{title}}`, `{{author}}`).

![](images/ExampleNote.jpg)

---

## Formatting Annotations

In the plugin settings, you can select the formatting of the extracted highlights and comments:

- **Double Space**, **Italic**, **Bold**, **Quotation Marks**, **Highlight**, **Bullet Points**, **Blockquote**.
- **Custom text** before or after all highlights/comments.

---

## Advanced Highlight Formatting

You can perform additional transformations by adding a "keyword" at the beginning of a Zotero comment:

- **Heading**: Turn highlighted text into a heading (Level 1 to 6).
  ![](images/exampleHeading.png)

- **MergeAbove**: Append highlight to the previous one (to merge paragraphs across pages).
  ![](images/exampleMergeAbove.jpg)

- **Preprend Comment**: Place the comment text at the beginning of the highlight.
  ![](images/exampleCommentPrepend.jpg)

- **Keyword**: Add the text to the `{{keywords}}` list in the template.
  ![](images/exampleKeyword.png)

- **Todo**: Transform the highlight into a task (`- [ ]`).
  ![](images/exampleToDo.png)

### Highlight Colour
Transformations can also be applied based on the highlight color from Zotero (yellow, red, green, blue, purple) or Zotfile (black, white, gray, etc.).

---

## Updating Existing Notes

When updating an existing note, you can decide whether to:
- **Overwrite Entire Note**: Completely replace content.
- **Save Entire Note**: Preserve manual edits and only add new, non-overlapping annotations.
- **Select Section**: Preserve manual changes in a specific section while overwriting the rest (e.g., preserving manually added notes but updating metadata).

---

## Credits

- This plugin is a fork of [bibnotes](https://github.com/stefanopagliari/bibnotes) by Stefano Pagliari.
- Maintained and enhanced by [libinpang/zotero-lib-view](https://github.com/libinpang/zotero-lib-view).

---

### Settings compatibility

This build requires Obsidian 1.13.0 or newer. Settings use Obsidian's native declarative settings interface—organized into 6 top-level categories (**Data Source & Sync**, **Attachments**, **Literature Notes & Templates**, **PDF Annotations & Formatting**, **Library View & AI Integration**, and **Advanced**) with 9 navigable sub-pages, live value summaries, native file/folder suggesters, and full global Settings Search support. Existing saved settings are retained.

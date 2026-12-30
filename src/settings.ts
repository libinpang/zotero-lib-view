import type ZoteroLibraryPlugin from "./main";
import { App, Notice, PluginSettingTab, SettingDefinitionItem, SettingDefinitionList } from "obsidian";
import { DEFAULT_SETTINGS } from "./constants";
import type { ZoteroLibrarySettings } from "./types";

const TRANSFORMATION_KEYS = [
    "keyH1", "keyH2", "keyH3", "keyH4", "keyH5", "keyH6",
    "keyMergeAbove", "keyCommentPrepend", "keyTask", "keyKeyword",
] as const;

export class SettingTab extends PluginSettingTab {
    plugin: ZoteroLibraryPlugin;

    constructor(app: App, plugin: ZoteroLibraryPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    // Native controls persist existing keys; changing the source also refreshes field discovery and watchers.
    async setControlValue(key: string, value: unknown): Promise<void> {
        await super.setControlValue(key, value);
        if (key === "bibPath" || key === "dataSource" || key === "zoteroDataDir" || key === "zoteroLocalApiUrl") {
            if (typeof this.plugin.syncExternalSourceWatcher === "function") {
                await this.plugin.syncExternalSourceWatcher();
            }
            await this.plugin.refreshDiscoveredLibraryFields(true);
            await this.plugin.refreshLibraryViews();
        }
    }

    private validateTransformation(key: string, value: string): string | undefined {
        if (value && TRANSFORMATION_KEYS.some(other => other !== key && this.plugin.settings[other] === value)) {
            return "This value is already assigned to another transformation. Choose a different value.";
        }
    }

    private resolveMcpServerScriptPath(): string {
        const adapter: unknown = this.app?.vault?.adapter;
        let basePath = "";
        if (adapter !== null && typeof adapter === "object" && "getBasePath" in adapter) {
            const getBasePath = (adapter as { getBasePath?: unknown }).getBasePath;
            if (typeof getBasePath === "function") {
                const resolved: unknown = (getBasePath as () => unknown).call(adapter);
                if (typeof resolved === "string") {
                    basePath = resolved.replace(/[\\/]+$/, "");
                }
            }
        }
        const configDir = this.app?.vault?.configDir || "";
        const pluginId = this.plugin?.manifest?.id || "zotero-lib-view";
        const relativePath = configDir
            ? `${configDir}/plugins/${pluginId}/mcp-server.cjs`
            : `<ConfigDir>/plugins/${pluginId}/mcp-server.cjs`;
        return basePath ? `${basePath}/${relativePath}` : `<Vault>/${relativePath}`;
    }

    private async copyTextToClipboard(text: string, successMessage: string): Promise<void> {
        try {
            await navigator.clipboard.writeText(text);
            new Notice(successMessage);
        } catch {
            new Notice("Failed to copy to clipboard. You can copy the snippet directly from the settings box.");
        }
    }

    getSettingDefinitions(): SettingDefinitionItem<keyof ZoteroLibrarySettings>[] {
        return [
            {
                type: "group",
                heading: "Import Library",
                items: [
                    {
                        name: "Data Source",
                        desc: "Choose how Zotero Lib View reads your library: Better BibTeX JSON file in your vault (works on desktop & mobile), direct Zotero SQLite database (desktop, works offline without Zotero running), or Zotero 7+ built-in Local API (desktop, live HTTP without SQLite locking).",
                        control: {
                            type: "dropdown",
                            key: "dataSource",
                            options: {
                                "bib-json": "Better BibTeX JSON (vault file)",
                                "zotero-sqlite": "Zotero SQLite database (direct, desktop)",
                                "zotero-local-api": "Zotero Local API (Zotero 7+, desktop)",
                            },
                        },
                    },
                    {
                        name: "Better BibTeX JSON File",
                        desc: "Relative path from your vault root to the Better BibTeX JSON file (for example, library.json or zotero/library.json).",
                        visible: () => ((this.plugin.settings.dataSource || "bib-json") === "bib-json"),
                        control: {
                            type: "file",
                            key: "bibPath",
                            placeholder: "zotero/library.json",
                            filter: file => file.extension.toLowerCase() === "json",
                        },
                    },
                    {
                        name: "Zotero Data Directory or SQLite Path",
                        desc: "Desktop only. Path to your Zotero data directory (e.g. ~/Zotero) or directly to zotero.sqlite. Leave blank to auto-detect ~/Zotero. The plugin copies zotero.sqlite (and WAL sidecars) to a temporary location before reading so Zotero is never locked or modified.",
                        visible: () => (this.plugin.settings.dataSource === "zotero-sqlite"),
                        control: {
                            type: "text",
                            key: "zoteroDataDir",
                            placeholder: "~/Zotero (leave blank to auto-detect)",
                        },
                    },
                    {
                        name: "Zotero Local API URL",
                        desc: "Desktop only. Base URL for Zotero 7+ Local API (default: http://127.0.0.1:23119). Requires Zotero to be running with Settings -> Advanced -> 'Allow other applications on this computer to communicate with Zotero' enabled.",
                        visible: () => (this.plugin.settings.dataSource === "zotero-local-api"),
                        control: {
                            type: "text",
                            key: "zoteroLocalApiUrl",
                            placeholder: "http://127.0.0.1:23119",
                        },
                    },
                    {
                        name: "Auto Import on Library Change",
                        desc: "Automatically update related notes when the Better BibTeX JSON file or Zotero SQLite database changes.",
                        control: {
                            type: "toggle",
                            key: "autoImportOnBibChange",
                        },
                    },
                    {
                        name: "Verify Data Source",
                        desc: "Test reading your library from the currently selected data source and refresh the Library View.",
                        render: setting => {
                            setting.addButton(button => button
                                .setButtonText("Test Connection")
                                .setCta()
                                .onClick(() => {
                                    this.plugin.runTask(this.plugin.testCurrentDataSource());
                                }));
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "AI Agent Integration",
                items: [
                    {
                        name: "Library Table File",
                        desc: "Relative path inside your vault for the exported Markdown library table (matches the current Library View columns and sort order, ready for AI agents to read). Leave blank to save as 'Zotero Library Table.md' inside your Export Path.",
                        control: {
                            type: "text",
                            key: "libraryTablePath",
                            placeholder: "Zotero Library Table.md",
                        },
                    },
                    {
                        name: "Auto Export Library Table",
                        desc: "Automatically regenerate the Markdown library table whenever your Better BibTeX JSON, literature notes, or Library View sort order changes.",
                        control: {
                            type: "toggle",
                            key: "autoExportLibraryTable",
                        },
                    },
                    {
                        name: "MCP Server (stdio / Node CLI)",
                        desc: "Connect external AI agents (Claude Desktop, Cursor, Antigravity, Claude Code) directly to your Zotero library and Obsidian literature notes using your configured Data Source.",
                        render: setting => {
                            const serverPath = this.resolveMcpServerScriptPath();
                            const mcpConfigJson = JSON.stringify(
                                {
                                    mcpServers: {
                                        "zotero-lib-view": {
                                            command: "node",
                                            args: [serverPath],
                                        },
                                    },
                                },
                                null,
                                2,
                            );
                            const claudeCliCommand = `claude mcp add zotero-lib-view -- node "${serverPath}"`;

                            setting.settingEl.addClass("zotero-mcp-setting-item");
                            setting.addButton(button => button
                                .setButtonText("Copy MCP JSON")
                                .setCta()
                                .onClick(() => {
                                    void this.copyTextToClipboard(mcpConfigJson, "Copied MCP server JSON configuration to clipboard.");
                                }));

                            setting.addButton(button => button
                                .setButtonText("Copy Claude Code CLI")
                                .onClick(() => {
                                    void this.copyTextToClipboard(claudeCliCommand, "Copied Claude Code CLI command to clipboard.");
                                }));

                            const previewEl = setting.settingEl.createEl("pre", { cls: "zotero-mcp-config-preview" });
                            previewEl.createEl("code", { text: mcpConfigJson });

                            const metaEl = setting.settingEl.createDiv({ cls: "zotero-mcp-meta" });
                            metaEl.createSpan({ cls: "zotero-mcp-meta-label", text: "Tools: " });
                            metaEl.createSpan({
                                text: "get_library_overview, list_collections_and_tags, search_references, get_reference_detail, get_literature_note, search_literature_notes",
                            });
                            metaEl.createEl("br");
                            metaEl.createSpan({ cls: "zotero-mcp-meta-label", text: "Optional CLI flags: " });
                            metaEl.createSpan({
                                text: "--vault, --source, --bib, --zotero-dir, --local-api-url, --export-path, --export-title",
                            });
                        },
                    },
                ],
            },
            this.libraryColumnsDefinition(),
            {
                type: "group",
                heading: "Export Notes",
                cls: "zotero-settings-export",
                items: [
                    {
                        name: "Export Path",
                        desc: "Relative path to the folder inside your vault where notes will be exported.",
                        control: {
                            type: "folder",
                            key: "exportPath",
                            placeholder: "Example: folder1/folder2",
                            includeRoot: true,
                        },
                    },
                    {
                        name: "Note Title",
                        desc: "Format for exported note titles. Supported placeholders: {{citeKey}}, {{title}}, {{author}}, {{authorInitials}}, {{authorFullName}}, {{year}}.",
                        control: {
                            type: "text",
                            key: "exportTitle",
                            placeholder: "{{citeKey}}",
                        },
                    },
                    {
                        name: "Select Template",
                        desc: "Select one of the default templates or provide a custom one.",
                        control: {
                            type: "dropdown",
                            key: "templateType",
                            options: {"Plain": "Plain", "Admonition": "Admonition", "Custom": "Custom Template"},
                        },
                    },
                    {
                        name: "Custom Template",
                        visible: () => (this.plugin.settings.templateType === "Custom"),
                        control: {
                            type: "textarea",
                            key: "templateContent",
                            rows: 10,
                        },
                    },
                    {
                        name: "Missing Fields",
                        desc: "Choose how template placeholders are handled when a field is missing from an entry.",
                        control: {
                            type: "dropdown",
                            key: "missingfield",
                            options: {"Leave placeholder": "Leave placeholder", "Remove (entire row)": "Remove (entire row)", "Replace with custom text": "Replace with custom text"},
                        },
                    },
                    {
                        name: "Missing Field Replacement",
                        visible: () => (this.plugin.settings.missingfield === "Replace with custom text"),
                        control: {
                            type: "text",
                            key: "missingfieldreplacement",
                            placeholder: "NA",
                        },
                    },
                    {
                        name: "Multiple Entries Divider",
                        desc: "Character or expression separating multiple values in the same field (e.g. authors, editors, tags, collections).",
                        control: {
                            type: "text",
                            key: "multipleFieldsDivider",
                            placeholder: ";",
                        },
                    },
                    {
                        name: "Format Names",
                        desc: "Format for exported author and editor names. Supported placeholders: {{firstName}}, {{lastName}}, {{firstNameInitials}}.",
                        control: {
                            type: "text",
                            key: "nameFormat",
                            placeholder: "{{lastName}}, {{firstName}}",
                        },
                    },
                    {
                        name: "Save Manual Edits",
                        desc: "Choose whether updating an existing note preserves the entire note, preserves only a selected section, or overwrites the entire note.",
                        control: {
                            type: "dropdown",
                            key: "saveManualEdits",
                            options: {"Save Entire Note": "Save Entire Note", "Select Section": "Select Section", "Overwrite Entire Note": "Overwrite Entire Note"},
                        },
                    },
                    {
                        name: "Start - Save Manual Edits",
                        desc: "Marker string (e.g. '## Notes') where the preserved section starts. Leave blank to start at the beginning of the note.",
                        visible: () => (this.plugin.settings.saveManualEdits == "Select Section"),
                        control: {
                            type: "text",
                            key: "saveManualEditsStart",
                        },
                    },
                    {
                        name: "End - Save Manual Edits",
                        desc: "Marker string (e.g. '## Notes') where the preserved section ends. Leave blank to continue until the end of the note.",
                        visible: () => (this.plugin.settings.saveManualEdits == "Select Section"),
                        control: {
                            type: "text",
                            key: "saveManualEditsEnd",
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Update Library",
                items: [
                    {
                        name: "Update Existing/All Notes",
                        desc: "Choose whether to create new notes that exist in Zotero but are missing from Obsidian when running the Update Library command.",
                        control: {
                            type: "dropdown",
                            key: "updateLibrary",
                            options: {"Only update existing notes": "Only existing notes", "Create new notes when missing": "Create new notes when missing"},
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "In-text Citations",
                cls: "zotero-settings-compact-textareas",
                items: [
                    {
                        name: "End of Highlight Citation Format",
                        desc: "Style of the reference added next to highlights and figures extracted from the PDF (Zotero sources only).",
                        control: {
                            type: "dropdown",
                            key: "highlightCitationsFormat",
                            options: {"Author, year, page number": "Author, year, page number", "Only page number": "Only page number", "Pandoc": "Pandoc", "Empty": "Empty"},
                        },
                    },
                    {
                        name: "Create Link to the Highlight Page in the PDF",
                        desc: "Add a link at the end of extracted highlights or figures pointing back to the PDF page in the Zotero reader.",
                        control: {
                            type: "toggle",
                            key: "highlightCitationsLink",
                        },
                    },
                    {
                        name: "Highlight, Comment, and Tag Format",
                        desc: "Placeholders include {{highlight}}, {{comment}}, and {{tag}}.",
                        control: {
                            type: "textarea",
                            key: "highlightExportTemplate",
                            rows: 2,
                            placeholder: "{{highlight}} {{comment}} {{tag}}",
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Highlights",
                cls: "zotero-settings-compact-textareas",
                items: [
                    {
                        name: "Double Spaced",
                        desc: "Add an empty line between extracted highlights.",
                        control: {
                            type: "toggle",
                            key: "isDoubleSpaced",
                        },
                    },
                    {
                        name: "Quotation Marks",
                        control: {
                            type: "toggle",
                            key: "isHighlightQuote",
                        },
                    },
                    {
                        name: "Bold",
                        control: {
                            type: "toggle",
                            key: "isHighlightBold",
                        },
                    },
                    {
                        name: "Italic",
                        control: {
                            type: "toggle",
                            key: "isHighlightItalic",
                        },
                    },
                    {
                        name: "Highlighted (Markdown)",
                        control: {
                            type: "toggle",
                            key: "isHighlightHighlighted",
                        },
                    },
                    {
                        name: "Highlighted (Original Color)",
                        control: {
                            type: "toggle",
                            key: "isHighlightColoured",
                        },
                    },
                    {
                        name: "Bullet Points",
                        control: {
                            type: "toggle",
                            key: "isHighlightBullet",
                        },
                    },
                    {
                        name: "Blockquote",
                        control: {
                            type: "toggle",
                            key: "isHighlightBlockquote",
                        },
                    },
                    {
                        name: "Custom Text Before Highlights",
                        control: {
                            type: "textarea",
                            key: "highlightCustomTextBefore",
                            rows: 2,
                            placeholder: "Optional prefix",
                        },
                    },
                    {
                        name: "Custom Text After Highlights",
                        control: {
                            type: "textarea",
                            key: "highlightCustomTextAfter",
                            rows: 2,
                            placeholder: "Optional suffix",
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Comments",
                cls: "zotero-settings-compact-textareas",
                items: [
                    {
                        name: "Quotation Marks",
                        control: {
                            type: "toggle",
                            key: "isCommentQuote",
                        },
                    },
                    {
                        name: "Bold",
                        control: {
                            type: "toggle",
                            key: "isCommentBold",
                        },
                    },
                    {
                        name: "Italic",
                        control: {
                            type: "toggle",
                            key: "isCommentItalic",
                        },
                    },
                    {
                        name: "Highlighted (Markdown)",
                        control: {
                            type: "toggle",
                            key: "isCommentHighlighted",
                        },
                    },
                    {
                        name: "Highlighted (Original Color)",
                        control: {
                            type: "toggle",
                            key: "isCommentColoured",
                        },
                    },
                    {
                        name: "Bullet Points",
                        control: {
                            type: "toggle",
                            key: "isCommentBullet",
                        },
                    },
                    {
                        name: "Blockquote",
                        control: {
                            type: "toggle",
                            key: "isCommentBlockquote",
                        },
                    },
                    {
                        name: "Custom Text Before Comments",
                        control: {
                            type: "textarea",
                            key: "commentCustomTextBefore",
                            rows: 2,
                            placeholder: "Optional prefix",
                        },
                    },
                    {
                        name: "Custom Text After Comments",
                        control: {
                            type: "textarea",
                            key: "commentCustomTextAfter",
                            rows: 2,
                            placeholder: "Optional suffix",
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Tags",
                cls: "zotero-settings-compact-textareas",
                items: [
                    {
                        name: "Hash Sign (#)",
                        control: {
                            type: "toggle",
                            key: "isTagHash",
                        },
                    },
                    {
                        name: "Quotation Marks",
                        control: {
                            type: "toggle",
                            key: "isTagQuote",
                        },
                    },
                    {
                        name: "Bold",
                        control: {
                            type: "toggle",
                            key: "isTagBold",
                        },
                    },
                    {
                        name: "Italic",
                        control: {
                            type: "toggle",
                            key: "isTagItalic",
                        },
                    },
                    {
                        name: "Highlighted (Markdown)",
                        control: {
                            type: "toggle",
                            key: "isTagHighlighted",
                        },
                    },
                    {
                        name: "Highlighted (Original Color)",
                        control: {
                            type: "toggle",
                            key: "isTagColoured",
                        },
                    },
                    {
                        name: "Bullet Points",
                        control: {
                            type: "toggle",
                            key: "isTagBullet",
                        },
                    },
                    {
                        name: "Blockquote",
                        control: {
                            type: "toggle",
                            key: "isTagBlockquote",
                        },
                    },
                    {
                        name: "Custom Text Before Each Tag",
                        control: {
                            type: "textarea",
                            key: "tagCustomTextBefore",
                            rows: 2,
                            placeholder: "#",
                        },
                    },
                    {
                        name: "Custom Text After Each Tag",
                        control: {
                            type: "textarea",
                            key: "tagCustomTextAfter",
                            rows: 2,
                            placeholder: "Optional suffix",
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Additional Transformations",
                cls: "zotero-settings-group-intro",
                items: [
                    { name: "Transformation triggers", desc: "Enter a character or word to recognize at the beginning of a comment. Matching comments or highlights receive the selected transformation." },
                    {
                        name: "Heading Level 1",
                        control: {
                            type: "text",
                            key: "keyH1",
                            placeholder: "#",
                            validate: value => this.validateTransformation("keyH1", value),
                        },
                    },
                    {
                        name: "Heading Level 2",
                        control: {
                            type: "text",
                            key: "keyH2",
                            placeholder: "##",
                            validate: value => this.validateTransformation("keyH2", value),
                        },
                    },
                    {
                        name: "Heading Level 3",
                        control: {
                            type: "text",
                            key: "keyH3",
                            placeholder: "###",
                            validate: value => this.validateTransformation("keyH3", value),
                        },
                    },
                    {
                        name: "Heading Level 4",
                        control: {
                            type: "text",
                            key: "keyH4",
                            placeholder: "####",
                            validate: value => this.validateTransformation("keyH4", value),
                        },
                    },
                    {
                        name: "Heading Level 5",
                        control: {
                            type: "text",
                            key: "keyH5",
                            placeholder: "#####",
                            validate: value => this.validateTransformation("keyH5", value),
                        },
                    },
                    {
                        name: "Heading Level 6",
                        control: {
                            type: "text",
                            key: "keyH6",
                            placeholder: "######",
                            validate: value => this.validateTransformation("keyH6", value),
                        },
                    },
                    {
                        name: "Append to Previous Highlight",
                        control: {
                            type: "text",
                            key: "keyMergeAbove",
                            placeholder: "+",
                            validate: value => this.validateTransformation("keyMergeAbove", value),
                        },
                    },
                    {
                        name: "Place Comment Before Highlight",
                        control: {
                            type: "text",
                            key: "keyCommentPrepend",
                            placeholder: "%",
                            validate: value => this.validateTransformation("keyCommentPrepend", value),
                        },
                    },
                    {
                        name: "Always Place Comments Before Highlights",
                        desc: "Always place the comment for a highlight before the highlighted text.",
                        control: {
                            type: "toggle",
                            key: "commentPrependDefault",
                        },
                    },
                    {
                        name: "Convert to Task",
                        control: {
                            type: "text",
                            key: "keyTask",
                            placeholder: "todo",
                            validate: value => this.validateTransformation("keyTask", value),
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Highlight Color",
                cls: "zotero-settings-group-intro",
                items: [
                    { name: "Color transformations", desc: "Use {{highlight}} with custom text, H1–H6 for headings, AddToAbove to append, Keyword to collect keywords, or Todo to create a task." },
                    {
                        name: "Yellow",
                        control: {
                            type: "text",
                            key: "colourYellowText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Red",
                        control: {
                            type: "text",
                            key: "colourRedText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Green",
                        control: {
                            type: "text",
                            key: "colourGreenText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Blue",
                        control: {
                            type: "text",
                            key: "colourBlueText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Purple",
                        control: {
                            type: "text",
                            key: "colourPurpleText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Black",
                        control: {
                            type: "text",
                            key: "colourBlackText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "White",
                        control: {
                            type: "text",
                            key: "colourWhiteText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Gray",
                        control: {
                            type: "text",
                            key: "colourGrayText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Orange",
                        control: {
                            type: "text",
                            key: "colourOrangeText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Cyan",
                        control: {
                            type: "text",
                            key: "colourCyanText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Magenta",
                        control: {
                            type: "text",
                            key: "colourMagentaText",
                            placeholder: "{{highlight}}",
                        },
                    },
                    {
                        name: "Custom Hex Value",
                        control: {
                            type: "text",
                            key: "colourCustomHexValue",
                            placeholder: "#999999",
                        },
                    },
                    {
                        name: "Custom Hex Transformation",
                        control: {
                            type: "text",
                            key: "colourCustomHexText",
                            placeholder: "{{highlight}}",
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Import Images",
                items: [
                    {
                        name: "Import Images",
                        desc: "Available only for notes extracted using the native Zotero PDF reader.",
                        control: {
                            type: "toggle",
                            key: "imagesImport",
                        },
                    },
                    {
                        name: "Zotero Local Folder",
                        desc: "Path to Zotero's storage folder (e.g. \"/Users/yourusername/Zotero/storage\"). Required only when it differs from your PDF folder. Find the data directory location under Zotero → Preferences → Advanced → Files and Folders and append \"/storage\".",
                        control: {
                            type: "text",
                            key: "zoteroStoragePathManual",
                            placeholder: "~/Zotero/storage",
                        },
                    },
                    {
                        name: "Copy Images into Vault",
                        desc: "When enabled, images extracted through the Zotero reader are copied into the vault; otherwise notes link directly to files in Zotero/storage.",
                        visible: () => (this.plugin.settings.imagesImport),
                        control: {
                            type: "toggle",
                            key: "imagesCopy",
                        },
                    },
                    {
                        name: "Image Import Path",
                        desc: "Relative path to the folder inside your vault where images will be copied.",
                        visible: () => (this.plugin.settings.imagesImport) && (this.plugin.settings.imagesCopy),
                        control: {
                            type: "folder",
                            key: "imagesPath",
                            placeholder: "Example: folder1/folder2",
                            includeRoot: true,
                        },
                    },
                    {
                        name: "Image Comment Position",
                        visible: () => (this.plugin.settings.imagesImport),
                        control: {
                            type: "dropdown",
                            key: "imagesCommentPosition",
                            options: {"Above the image": "Above the image", "Below the image": "Below the image"},
                        },
                    },
                ],
            },
            {
                type: "group",
                heading: "Debugging",
                items: [
                    {
                        name: "Activate Debug Mode",
                        desc: "Write console logs for each exported entry to a text file to facilitate debugging.",
                        control: {
                            type: "toggle",
                            key: "debugMode",
                        },
                    },
                ],
            },
        ];
    }

    private async saveColumns(columns: string[], rebuild = true): Promise<void> {
        this.plugin.settings.libraryViewColumns = this.plugin.parseLibraryViewColumns(columns.join(","));
        await this.plugin.saveSettings();
        await this.plugin.refreshLibraryViews();
        if (rebuild) this.update();
    }

    private libraryColumnsDefinition(): SettingDefinitionList<keyof ZoteroLibrarySettings> {
        const plugin = this.plugin;
        const normalizeColumnKey = (column: string): string =>
            typeof plugin.normalizeLibraryColumn === "function" ? plugin.normalizeLibraryColumn(column) : column;
        return {
            type: "list",
            heading: "Library View Columns",
            cls: "zotero-library-columns-list",
            items: plugin.getLibraryViewColumns().map((column, index) => ({
                name: `Column ${index + 1}`,
                render: setting => {
                    setting.settingEl.addClass("zotero-library-column-row");
                    const parts = column.split("|");
                    const field = plugin.resolveLibraryColumnField(column);
                    const savePart = async (part: number, value: string, rebuild: boolean) => {
                        // Read live state so edits to another column are never overwritten.
                        const columns = plugin.getLibraryViewColumns().slice();
                        const previousKey = normalizeColumnKey(columns[index]);
                        const current = columns[index].split("|");
                        current[1] = current[1] || plugin.resolveLibraryColumnField(columns[index]);
                        current[part] = value;
                        if (part === 1) current[2] = "";
                        const nextColumn = [current[0], current[1], current[2] || ""].join("|");
                        const nextKey = normalizeColumnKey(nextColumn);
                        columns[index] = nextColumn;
                        const widths = plugin.settings.libraryViewColumnWidths;
                        if (widths && previousKey !== nextKey && Object.prototype.hasOwnProperty.call(widths, previousKey)) {
                            if (!Object.prototype.hasOwnProperty.call(widths, nextKey)) {
                                widths[nextKey] = widths[previousKey];
                            }
                            if (!columns.some(col => normalizeColumnKey(col) === previousKey)) {
                                delete widths[previousKey];
                            }
                        }
                        await this.saveColumns(columns, rebuild);
                    };
                    setting.addText(text => {
                        text.inputEl.addClass("zotero-library-column-label");
                        text.inputEl.setAttribute("aria-label", `Column ${index + 1} header label`);
                        text.inputEl.setAttribute("title", "Column header label");
                        text
                            .setPlaceholder("Header label")
                            .setValue(parts[0])
                            .onChange(value => { void savePart(0, value, false).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings")); });
                    });
                    setting.addDropdown(dropdown => {
                        dropdown.selectEl.addClass("zotero-library-column-field");
                        dropdown.selectEl.setAttribute("aria-label", `Column ${index + 1} source field`);
                        dropdown.selectEl.setAttribute("title", "Source field");
                        const populate = () => {
                            const selected = dropdown.getValue() || field;
                            dropdown.selectEl.empty();
                            const fields = new Set([...plugin.getAvailableLibrarySourceFields(), selected]);
                            fields.forEach(value => { dropdown.addOption(value, value); });
                            dropdown.setValue(selected);
                        };
                        populate();
                        // Refresh choices after a JSON path change without rebuilding the focused input.
                        dropdown.selectEl.addEventListener("focus", populate);
                        dropdown.setValue(field).onChange(value => { void savePart(1, value, true).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings")); });
                    });
                    setting.addDropdown(dropdown => {
                        dropdown.selectEl.addClass("zotero-library-column-subfield");
                        dropdown.selectEl.setAttribute("aria-label", `Column ${index + 1} sub-property`);
                        dropdown.selectEl.setAttribute("title", "Sub-property");
                        const populate = () => {
                            const selected = dropdown.getValue();
                            dropdown.selectEl.empty();
                            dropdown.addOption("", "- none -");
                            const fields = new Set([...(plugin.discoveredSubFields[field] || []), selected]);
                            fields.forEach(value => { if (value) dropdown.addOption(value, value); });
                            dropdown.setValue(selected);
                        };
                        populate();
                        dropdown.selectEl.addEventListener("focus", populate);
                        dropdown.setValue(parts[2] || "").onChange(value => { void savePart(2, value, false).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings")); });
                    });
                },
            })),
            addItem: {
                name: "Add column",
                action: () => { void this.saveColumns([...plugin.getLibraryViewColumns(), "New Column"]).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings")); },
            },
            onDelete: index => {
                const columns = plugin.getLibraryViewColumns().slice();
                if (columns.length <= 1) return;
                const [removed] = columns.splice(index, 1);
                const removedKey = normalizeColumnKey(removed);
                const widths = plugin.settings.libraryViewColumnWidths;
                if (widths && !columns.some(col => normalizeColumnKey(col) === removedKey)) {
                    delete widths[removedKey];
                }
                void this.saveColumns(columns).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings"));
            },
            onReorder: (from, to) => {
                const columns = plugin.getLibraryViewColumns().slice();
                const [column] = columns.splice(from, 1);
                columns.splice(to, 0, column);
                void this.saveColumns(columns).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings"));
            },
            extraButtons: [button => button
                .setIcon("reset")
                .setTooltip("Reset default columns")
                .onClick(() => {
                    plugin.settings.libraryViewColumnWidths = {};
                    void this.saveColumns(DEFAULT_SETTINGS.libraryViewColumns.slice()).catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Failed to save settings"));
                })],
        };
    }
}

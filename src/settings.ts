import type ZoteroLibraryPlugin from "./main";
import {
    App,
    Notice,
    PluginSettingTab,
    SettingDefinitionItem,
    SettingDefinitionList,
    SettingDefinitionPage,
} from "obsidian";
import { DEFAULT_SETTINGS, getBuiltInTemplateContent } from "./constants";
import type { ZoteroLibrarySettings } from "./types";

const TRANSFORMATION_KEYS = [
    "keyH1", "keyH2", "keyH3", "keyH4", "keyH5", "keyH6",
    "keyMergeAbove", "keyCommentPrepend", "keyTask", "keyKeyword",
] as const;

const COLOR_RULE_KEYS = [
    "colourYellowText", "colourRedText", "colourGreenText", "colourBlueText",
    "colourPurpleText", "colourOrangeText", "colourCyanText", "colourMagentaText",
    "colourGrayText", "colourBlackText", "colourWhiteText", "colourCustomHexText",
] as const;

const HIGHLIGHT_STYLE_KEYS = [
    "isHighlightQuote", "isHighlightBold", "isHighlightItalic",
    "isHighlightHighlighted", "isHighlightColoured", "isHighlightBullet", "isHighlightBlockquote",
] as const;

const COMMENT_STYLE_KEYS = [
    "isCommentQuote", "isCommentBold", "isCommentItalic",
    "isCommentHighlighted", "isCommentColoured", "isCommentBullet", "isCommentBlockquote",
] as const;

const TAG_STYLE_KEYS = [
    "isTagHash", "isTagQuote", "isTagBold", "isTagItalic",
    "isTagHighlighted", "isTagColoured", "isTagBullet", "isTagBlockquote",
] as const;

const MCP_TOOL_NAMES = [
    "get_library_overview",
    "list_collections_and_tags",
    "search_references",
    "get_reference_detail",
    "get_literature_note",
    "search_literature_notes",
] as const;

export class SettingTab extends PluginSettingTab {
    plugin: ZoteroLibraryPlugin;

    constructor(app: App, plugin: ZoteroLibraryPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    getControlValue(key: string): unknown {
        if (key === "templateContent") {
            const builtIn = getBuiltInTemplateContent(this.plugin.settings.templateType);
            if (builtIn !== null) return builtIn;
        }
        return super.getControlValue(key);
    }

    // Native controls persist existing keys; changing the source also refreshes field discovery and watchers.
    async setControlValue(key: string, value: unknown): Promise<void> {
        if (key === "templateType" && typeof value === "string") {
            const builtIn = getBuiltInTemplateContent(value);
            if (builtIn !== null) {
                this.plugin.settings.templateContent = builtIn;
            }
            await super.setControlValue(key, value);
            this.update();
            return;
        }
        if (key === "templateContent" && typeof value === "string") {
            const builtIn = getBuiltInTemplateContent(this.plugin.settings.templateType);
            if (builtIn !== null && value !== builtIn) {
                this.plugin.settings.templateType = "Custom";
            }
            await super.setControlValue(key, value);
            return;
        }
        await super.setControlValue(key, value);
        if (
            key === "bibPath" ||
            key === "dataSource" ||
            key === "zoteroDataDir" ||
            key === "zoteroLocalApiUrl" ||
            key === "zoteroLinkedAttachmentBaseDir"
        ) {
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

    private countActiveFlags(keys: readonly (keyof ZoteroLibrarySettings)[]): number {
        return keys.reduce((count, key) => count + (this.plugin.settings[key] ? 1 : 0), 0);
    }

    getSettingDefinitions(): SettingDefinitionItem<keyof ZoteroLibrarySettings>[] {
        return [
            {
                type: "group",
                heading: "Data Source & Sync",
                cls: "zotero-settings-section",
                items: [
                    {
                        name: "Data Source",
                        desc: "Choose how Zotero Lib View reads your library: Better BibTeX JSON file (desktop & mobile), direct Zotero SQLite database (desktop, offline), or Zotero 7+ Local API (desktop, live HTTP).",
                        aliases: ["import library", "sqlite", "local api", "better bibtex", "json"],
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
                        desc: "Desktop only. Path to your Zotero data directory (e.g. ~/Zotero) or directly to zotero.sqlite. Leave blank to auto-detect ~/Zotero. Reads from a temporary snapshot so Zotero is never locked.",
                        visible: () => (this.plugin.settings.dataSource === "zotero-sqlite"),
                        control: {
                            type: "text",
                            key: "zoteroDataDir",
                            placeholder: "~/Zotero (leave blank to auto-detect)",
                        },
                    },
                    {
                        name: "Zotero Local API URL",
                        desc: "Desktop only. Base URL for Zotero 7+ Local API (default: http://127.0.0.1:23119). Requires Zotero running with Settings → Advanced → 'Allow other applications on this computer to communicate with Zotero'.",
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
                        name: "Update Existing/All Notes",
                        desc: "Choose whether 'Sync / Update All Literature Notes' only updates existing Obsidian notes or also creates new notes for references missing from the vault.",
                        aliases: ["update library", "sync notes", "sync all literature notes"],
                        control: {
                            type: "dropdown",
                            key: "updateLibrary",
                            options: {
                                "Only update existing notes": "Only existing notes",
                                "Create new notes when missing": "Create new notes when missing",
                            },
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
                heading: "Attachments",
                cls: "zotero-settings-section",
                items: [
                    this.pdfAttachmentsPage(),
                    this.extractedImagesPage(),
                ],
            },
            {
                type: "group",
                heading: "Literature Notes & Templates",
                cls: "zotero-settings-section zotero-settings-export",
                items: [
                    {
                        name: "Export Path",
                        desc: "Relative path to the folder inside your vault where literature notes will be exported.",
                        control: {
                            type: "folder",
                            key: "exportPath",
                            placeholder: "Example: References",
                            includeRoot: true,
                        },
                    },
                    {
                        name: "Note Title",
                        desc: "Filename format for exported notes. Supported placeholders: {{citeKey}}, {{title}}, {{author}}, {{authorInitials}}, {{authorFullName}}, {{year}}.",
                        control: {
                            type: "text",
                            key: "exportTitle",
                            placeholder: "{{citeKey}}",
                        },
                    },
                    {
                        name: "Select Template",
                        desc: "Choose a built-in template preset to load into the editor below, or customize it directly.",
                        control: {
                            type: "dropdown",
                            key: "templateType",
                            options: {
                                "Plain": "Plain",
                                "Admonition": "Admonition",
                                "Properties": "Properties (YAML Frontmatter)",
                                "Custom": "Custom Template",
                            },
                        },
                    },
                    {
                        name: "Template Content",
                        desc: "Editable Markdown template used when creating or updating literature notes. Editing a built-in preset automatically saves it as a Custom Template.",
                        aliases: ["custom template", "note template"],
                        control: {
                            type: "textarea",
                            key: "templateContent",
                            rows: 10,
                        },
                    },
                    this.noteFormattingPage(),
                ],
            },
            {
                type: "group",
                heading: "PDF Annotations & Formatting",
                cls: "zotero-settings-section",
                items: [
                    this.citationsLayoutPage(),
                    this.annotationStylesPage(),
                    this.commentTransformationsPage(),
                    this.highlightColorsPage(),
                ],
            },
            {
                type: "group",
                heading: "Library View & AI Integration",
                cls: "zotero-settings-section",
                items: [
                    this.libraryColumnsPage(),
                    this.aiIntegrationPage(),
                ],
            },
            {
                type: "group",
                heading: "Advanced",
                cls: "zotero-settings-section",
                items: [
                    {
                        name: "Activate Debug Mode",
                        desc: "Write detailed export logs for each reference to a downloadable text file to help diagnose template or annotation issues.",
                        aliases: ["debugging", "logs"],
                        control: {
                            type: "toggle",
                            key: "debugMode",
                        },
                    },
                ],
            },
        ];
    }

    private noteFormattingPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Field Formatting & Manual Edits",
            desc: "Configure missing-field fallbacks, author name formatting, field dividers, and how manual edits are preserved on update.",
            displayValue: () => this.plugin.settings.saveManualEdits || "Save Entire Note",
            items: [
                {
                    type: "group",
                    heading: "Metadata & Field Formatting",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "Missing Fields",
                            desc: "Choose how template placeholders are handled when a field is missing from an entry.",
                            control: {
                                type: "dropdown",
                                key: "missingfield",
                                options: {
                                    "Leave placeholder": "Leave placeholder",
                                    "Remove (entire row)": "Remove (entire row)",
                                    "Replace with custom text": "Replace with custom text",
                                },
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
                    ],
                },
                {
                    type: "group",
                    heading: "Preserve Manual Edits",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "Save Manual Edits",
                            desc: "Choose whether updating an existing note preserves the entire note, preserves only a marked section, or overwrites the entire note.",
                            control: {
                                type: "dropdown",
                                key: "saveManualEdits",
                                options: {
                                    "Save Entire Note": "Save Entire Note",
                                    "Select Section": "Select Section",
                                    "Overwrite Entire Note": "Overwrite Entire Note",
                                },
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
            ],
        };
    }

    private pdfAttachmentsPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "PDF Attachments",
            desc: "Copy Zotero PDFs into your vault with existence checks, SHA-256 consistency verification, and linked file/URL resolution.",
            displayValue: () => {
                const folder = (this.plugin.settings.pdfCopyFolder || "").trim() || "Vault root";
                return this.plugin.settings.pdfCopyOnNoteCreate ? `${folder} · Auto` : folder;
            },
            items: [
                {
                    type: "group",
                    heading: "Consistency Check & Batch Copy",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "Check & Sync PDF Attachments",
                            desc: "Scan Zotero PDF attachments, check whether each PDF already exists in your vault and matches (SHA-256), and multi-select PDFs to copy or update.",
                            render: setting => {
                                setting.addButton(button => button
                                    .setButtonText("Check & Sync PDFs")
                                    .setCta()
                                    .onClick(() => {
                                        this.plugin.openPdfSyncModal();
                                    }));
                            },
                        },
                    ],
                },
                {
                    type: "group",
                    heading: "Vault Destination & Sync",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "PDF Copy Folder",
                            desc: "Relative folder inside your vault where Zotero PDF attachments will be copied. Leave blank to save at the vault root.",
                            control: {
                                type: "folder",
                                key: "pdfCopyFolder",
                                placeholder: "Example: References/PDFs",
                                includeRoot: true,
                            },
                        },
                        {
                            name: "PDF Filename Format",
                            desc: "Filename format for copied PDFs (without .pdf). Supported placeholders: {{citeKey}}, {{fileName}}, {{title}}, {{author}}, {{year}}.",
                            control: {
                                type: "text",
                                key: "pdfFileNameFormat",
                                placeholder: "{{citeKey}}",
                            },
                        },
                        {
                            name: "Copy PDF When Creating/Updating Notes",
                            desc: "Automatically check vault existence & SHA-256 consistency and copy missing PDF attachments when creating or updating a literature note.",
                            control: {
                                type: "toggle",
                                key: "pdfCopyOnNoteCreate",
                            },
                        },
                        {
                            name: "Inconsistent PDF Conflict Policy",
                            desc: "Default action when a PDF already exists in your vault but differs (SHA-256 mismatch) from the Zotero attachment.",
                            control: {
                                type: "dropdown",
                                key: "pdfConflictPolicy",
                                options: {
                                    "ask": "Ask in preview (skip during auto-copy)",
                                    "skip": "Skip (keep existing vault PDF)",
                                    "overwrite": "Overwrite vault PDF with Zotero",
                                    "keep-both": "Keep both (save with suffix)",
                                },
                            },
                        },
                    ],
                },
                {
                    type: "group",
                    heading: "Linked Attachments (File & URL)",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "Download Linked URL PDFs",
                            desc: "Allow downloading PDFs attached in Zotero via 'Attach Link to URI' (linked_url, e.g. arXiv or direct PDF links). Non-PDF responses (such as login pages) are rejected automatically.",
                            control: {
                                type: "toggle",
                                key: "pdfDownloadLinkedUrls",
                            },
                        },
                        {
                            name: "Zotero Linked Attachment Base Directory",
                            desc: "Desktop only. Base folder for resolving Zotero relative linked attachments ('attachments:...'). Leave blank to auto-detect from Zotero prefs.js (extensions.zotero.baseAttachmentPath).",
                            control: {
                                type: "text",
                                key: "zoteroLinkedAttachmentBaseDir",
                                placeholder: "Auto-detect from Zotero prefs.js",
                            },
                        },
                    ],
                },
            ],
        };
    }

    private extractedImagesPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Extracted Images",
            desc: "Control how area/figure screenshots from the native Zotero PDF reader are linked or copied into your vault.",
            displayValue: () => {
                if (!this.plugin.settings.imagesImport) return "Disabled";
                return this.plugin.settings.imagesCopy ? "Copy to vault" : "Link from Zotero";
            },
            items: [
                {
                    type: "group",
                    heading: "Import Images",
                    cls: "zotero-settings-section",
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
                                placeholder: "Example: References/Images",
                                includeRoot: true,
                            },
                        },
                        {
                            name: "Image Comment Position",
                            visible: () => (this.plugin.settings.imagesImport),
                            control: {
                                type: "dropdown",
                                key: "imagesCommentPosition",
                                options: {
                                    "Above the image": "Above the image",
                                    "Below the image": "Below the image",
                                },
                            },
                        },
                    ],
                },
                {
                    type: "group",
                    heading: "Zotero Storage Path Override",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "Zotero Local Folder",
                            desc: "Path to Zotero's storage folder (e.g. \"/Users/yourusername/Zotero/storage\"). Required only when it differs from your PDF folder. Find it under Zotero → Preferences → Advanced → Files and Folders and append \"/storage\".",
                            control: {
                                type: "text",
                                key: "zoteroStoragePathManual",
                                placeholder: "~/Zotero/storage",
                            },
                        },
                    ],
                },
            ],
        };
    }

    private citationsLayoutPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Citations & Layout",
            desc: "Configure in-text citation format, PDF page backlinks, annotation assembly template, and line spacing.",
            displayValue: () => this.plugin.settings.highlightCitationsFormat || "Default",
            items: [
                {
                    type: "group",
                    heading: "In-text Citations & Spacing",
                    cls: "zotero-settings-section zotero-settings-compact-textareas",
                    items: [
                        {
                            name: "End of Highlight Citation Format",
                            desc: "Style of the reference added next to highlights and figures extracted from the PDF (Zotero sources only).",
                            control: {
                                type: "dropdown",
                                key: "highlightCitationsFormat",
                                options: {
                                    "Author, year, page number": "Author, year, page number",
                                    "Only page number": "Only page number",
                                    "Pandoc": "Pandoc",
                                    "Empty": "Empty",
                                },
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
                            desc: "Assembly template for each annotation entry. Placeholders: {{highlight}}, {{comment}}, {{tag}}.",
                            control: {
                                type: "textarea",
                                key: "highlightExportTemplate",
                                rows: 2,
                                placeholder: "{{highlight}} {{comment}} {{tag}}",
                            },
                        },
                        {
                            name: "Double Spaced",
                            desc: "Add an empty line between extracted highlights.",
                            control: {
                                type: "toggle",
                                key: "isDoubleSpaced",
                            },
                        },
                    ],
                },
            ],
        };
    }

    private annotationStylesPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Highlights, Comments & Tags Style",
            desc: "Customize Markdown formatting (quotes, bold, italic, colors, bullets, blockquotes, and prefix/suffix text) for extracted annotations.",
            displayValue: () => {
                const h = this.countActiveFlags(HIGHLIGHT_STYLE_KEYS);
                const c = this.countActiveFlags(COMMENT_STYLE_KEYS);
                const t = this.countActiveFlags(TAG_STYLE_KEYS);
                return `${h} highlight · ${c} comment · ${t} tag`;
            },
            items: [
                {
                    type: "group",
                    heading: "Highlights",
                    cls: "zotero-settings-section zotero-settings-toggle-grid zotero-settings-compact-textareas",
                    items: [
                        { name: "Quotation Marks", control: { type: "toggle", key: "isHighlightQuote" } },
                        { name: "Bold", control: { type: "toggle", key: "isHighlightBold" } },
                        { name: "Italic", control: { type: "toggle", key: "isHighlightItalic" } },
                        { name: "Highlighted (Markdown)", control: { type: "toggle", key: "isHighlightHighlighted" } },
                        { name: "Highlighted (Original Color)", control: { type: "toggle", key: "isHighlightColoured" } },
                        { name: "Bullet Points", control: { type: "toggle", key: "isHighlightBullet" } },
                        { name: "Blockquote", control: { type: "toggle", key: "isHighlightBlockquote" } },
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
                    cls: "zotero-settings-section zotero-settings-toggle-grid zotero-settings-compact-textareas",
                    items: [
                        { name: "Quotation Marks", control: { type: "toggle", key: "isCommentQuote" } },
                        { name: "Bold", control: { type: "toggle", key: "isCommentBold" } },
                        { name: "Italic", control: { type: "toggle", key: "isCommentItalic" } },
                        { name: "Highlighted (Markdown)", control: { type: "toggle", key: "isCommentHighlighted" } },
                        { name: "Highlighted (Original Color)", control: { type: "toggle", key: "isCommentColoured" } },
                        { name: "Bullet Points", control: { type: "toggle", key: "isCommentBullet" } },
                        { name: "Blockquote", control: { type: "toggle", key: "isCommentBlockquote" } },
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
                    cls: "zotero-settings-section zotero-settings-toggle-grid zotero-settings-compact-textareas",
                    items: [
                        { name: "Hash Sign (#)", control: { type: "toggle", key: "isTagHash" } },
                        { name: "Quotation Marks", control: { type: "toggle", key: "isTagQuote" } },
                        { name: "Bold", control: { type: "toggle", key: "isTagBold" } },
                        { name: "Italic", control: { type: "toggle", key: "isTagItalic" } },
                        { name: "Highlighted (Markdown)", control: { type: "toggle", key: "isTagHighlighted" } },
                        { name: "Highlighted (Original Color)", control: { type: "toggle", key: "isTagColoured" } },
                        { name: "Bullet Points", control: { type: "toggle", key: "isTagBullet" } },
                        { name: "Blockquote", control: { type: "toggle", key: "isTagBlockquote" } },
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
            ],
        };
    }

    private commentTransformationsPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Comment Transformations",
            desc: "Define comment prefix triggers that turn annotations into headings (H1–H6), merged highlights, prepended comments, or tasks.",
            displayValue: () => {
                const merge = this.plugin.settings.keyMergeAbove || "+";
                const prepend = this.plugin.settings.keyCommentPrepend || "%";
                const task = this.plugin.settings.keyTask || "todo";
                return `H1–H6 · ${merge} · ${prepend} · ${task}`;
            },
            items: [
                {
                    type: "group",
                    heading: "Heading Triggers",
                    cls: "zotero-settings-section zotero-settings-group-intro zotero-settings-compact-inputs",
                    items: [
                        {
                            name: "Transformation triggers",
                            desc: "Enter a unique character or word at the beginning of a PDF comment to convert that highlight or comment into a Markdown heading or structural element.",
                        },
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
                    ],
                },
                {
                    type: "group",
                    heading: "Structural & Task Triggers",
                    cls: "zotero-settings-section zotero-settings-compact-inputs",
                    items: [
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
            ],
        };
    }

    private highlightColorsPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Highlight Colors",
            desc: "Map each Zotero highlight color to custom text templates, headings (H1–H6), keywords, or tasks.",
            displayValue: () => {
                const customized = COLOR_RULE_KEYS.filter(key => {
                    const value = (this.plugin.settings[key] || "").trim();
                    return value !== "" && value !== "{{highlight}}";
                }).length;
                return customized > 0 ? `${customized} custom ${customized === 1 ? "rule" : "rules"}` : "Default";
            },
            items: [
                {
                    type: "group",
                    heading: "Standard Colors",
                    cls: "zotero-settings-section zotero-settings-group-intro zotero-settings-colors zotero-settings-compact-inputs",
                    items: [
                        {
                            name: "Color transformations",
                            desc: "Use {{highlight}} with custom text, H1–H6 for headings, AddToAbove to append, Keyword to collect keywords, or Todo to create a task.",
                        },
                        { name: "Yellow", control: { type: "text", key: "colourYellowText", placeholder: "{{highlight}}" } },
                        { name: "Red", control: { type: "text", key: "colourRedText", placeholder: "{{highlight}}" } },
                        { name: "Green", control: { type: "text", key: "colourGreenText", placeholder: "{{highlight}}" } },
                        { name: "Blue", control: { type: "text", key: "colourBlueText", placeholder: "{{highlight}}" } },
                        { name: "Purple", control: { type: "text", key: "colourPurpleText", placeholder: "{{highlight}}" } },
                        { name: "Orange", control: { type: "text", key: "colourOrangeText", placeholder: "{{highlight}}" } },
                        { name: "Cyan", control: { type: "text", key: "colourCyanText", placeholder: "{{highlight}}" } },
                        { name: "Magenta", control: { type: "text", key: "colourMagentaText", placeholder: "{{highlight}}" } },
                        { name: "Gray", control: { type: "text", key: "colourGrayText", placeholder: "{{highlight}}" } },
                        { name: "Black", control: { type: "text", key: "colourBlackText", placeholder: "{{highlight}}" } },
                        { name: "White", control: { type: "text", key: "colourWhiteText", placeholder: "{{highlight}}" } },
                    ],
                },
                {
                    type: "group",
                    heading: "Custom Hex Color",
                    cls: "zotero-settings-section zotero-settings-compact-inputs",
                    items: [
                        {
                            name: "Custom Hex Value",
                            desc: "Hex color code to match (for example, #999999).",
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
            ],
        };
    }

    private libraryColumnsPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "Library View Columns",
            desc: "Add, rename, reorder, remove, or map Zotero fields and sub-properties displayed in the Library View table.",
            displayValue: () => {
                const count = this.plugin.getLibraryViewColumns().length;
                return `${count} ${count === 1 ? "column" : "columns"}`;
            },
            items: [
                this.libraryColumnsDefinition(),
            ],
        };
    }

    private aiIntegrationPage(): SettingDefinitionPage<keyof ZoteroLibrarySettings> {
        return {
            type: "page",
            name: "AI Agent Integration & MCP",
            desc: "Export a Markdown library table for AI agents and copy ready-to-use MCP Server configuration for Claude, Cursor, or Antigravity.",
            displayValue: () => (this.plugin.settings.autoExportLibraryTable ? "Auto-export · MCP" : "MCP ready"),
            items: [
                {
                    type: "group",
                    heading: "Markdown Library Table",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "Library Table File",
                            desc: "Relative path inside your vault for the exported Markdown library table (matches Library View columns and sort order). Leave blank to save as 'Zotero Library Table.md' inside your Export Path.",
                            control: {
                                type: "text",
                                key: "libraryTablePath",
                                placeholder: "Zotero Library Table.md",
                            },
                        },
                        {
                            name: "Auto Export Library Table",
                            desc: "Automatically regenerate the Markdown library table whenever your library, literature notes, or Library View sort order changes.",
                            control: {
                                type: "toggle",
                                key: "autoExportLibraryTable",
                            },
                        },
                    ],
                },
                {
                    type: "group",
                    heading: "MCP Server (stdio / Node CLI)",
                    cls: "zotero-settings-section",
                    items: [
                        {
                            name: "MCP Server Configuration",
                            desc: "Connect external AI agents (Claude Desktop, Cursor, Antigravity, Claude Code) directly to your Zotero library and Obsidian literature notes using your configured Data Source.",
                            aliases: ["mcp server", "claude", "cursor", "antigravity"],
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
                                const toolsRow = metaEl.createDiv({ cls: "zotero-mcp-meta-row" });
                                toolsRow.createSpan({ cls: "zotero-mcp-meta-label", text: "Tools" });
                                const pillsWrap = toolsRow.createDiv({ cls: "zotero-mcp-tool-pills" });
                                for (const toolName of MCP_TOOL_NAMES) {
                                    pillsWrap.createSpan({ cls: "zotero-mcp-tool-pill", text: toolName });
                                }

                                const flagsRow = metaEl.createDiv({ cls: "zotero-mcp-meta-row" });
                                flagsRow.createSpan({ cls: "zotero-mcp-meta-label", text: "CLI Flags" });
                                flagsRow.createEl("code", {
                                    cls: "zotero-mcp-flags",
                                    text: "--vault  --source  --bib  --zotero-dir  --local-api-url  --export-path  --export-title",
                                });
                            },
                        },
                    ],
                },
            ],
        };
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

import { ZoteroLibrarySettings } from "./types";

export const templatePlain = "# {{title}}\n" +
	"\n" +
	"## Metadata\n" +
	"- **CiteKey**: {{citekey}}\n " +
	"- **Type**: {{itemType}}\n " +
	"- **Title**: {{title}}, \n " +
	"- **Author**: {{author}};  \n" +
	"- **Editor**: {{editor}};  \n" +
	"- **Translator**: {{translator}}\n" +
	"- **Publisher**: {{publisher}},\n" +
	"- **Location**: {{place}},\n" +
	"- **Series**: {{series}}\n" +
	"- **Series Number**: {{seriesNumber}}\n" +
	"- **Journal**: {{publicationTitle}}, \n" +
	"- **Volume**: {{volume}},\n" +
	"- **Issue**: {{issue}}\n" +
	"- **Pages**: {{pages}}\n" +
	"- **Year**: {{year}} \n" +
	"- **DOI**: {{DOI}}\n" +
	"- **ISSN**: {{ISSN}}\n" +
	"- **ISBN**: {{ISBN}}\n" +
	"\n" +
	"## Abstract\n" +
	"{{abstractNote}}" +
	"\n" +
	"## Files and Links\n" +
	"- **Url**: {{url}}\n" +
	"- **Uri**: {{uri}}\n" +
	"- **Eprint**: {{eprint}}\n" +
	"- **File**: {{file}}\n" +
	"- **Local Library**: [Zotero]({{localLibraryLink}})\n" +
	"\n" +
	"## Tags and Collections\n" +
	"- **Keywords**: {{keywordsAll}}\n" +
	"- **Collections**: {{collectionsParent}}\n" +
	"\n" +
	"\n" +
	"----" +
	"\n" +
	"\n" +
	"## Comments\n" +
	"{{UserNotes}}\n" +
	"\n" +
	"\n" +
	"----" +
	"\n" +
	"\n" +
	"## Extracted Annotations\n" +
	"{{PDFNotes}}"

export const templateAdmonition = "# {{title}}\n" +
	"\n" +
	"``` ad-info\n" +
	"title: Metadata\n" +
	"- **CiteKey**: {{citekey}}\n" +
	"- **Type**: {{itemType}}\n" +
	"- **Author**: {{author}}\n" +
	"- **Editor**: {{editor}}\n" +
	"- **Translator**: {{translator}}\n" +
	"- **Publisher**: {{publisher}}\n" +
	"- **Location**: {{place}}\n" +
	"- **Series**: {{series}}\n" +
	"- **Series Number**: {{seriesNumber}}\n" +
	"- **Journal**: {{publicationTitle}}\n" +
	"- **Volume**: {{volume}}\n" +
	"- **Issue**: {{issue}}\n" +
	"- **Pages**: {{pages}}\n" +
	"- **Year**: {{year}} \n" +
	"- **DOI**: {{DOI}}\n" +
	"- **ISSN**: {{ISSN}}\n" +
	"- **ISBN**: {{ISBN}}\n" +
	"```\n" +
	"```ad-quote\n" +
	"title: Abstract\n" +
	"{{abstractNote}}\n" +
	"```\n" +
	"```ad-abstract\n" +
	"title: Files and Links\n" +
	"- **Url**: {{url}}\n" +
	"- **Uri**: {{uri}}\n" +
	"- **Eprint**: {{eprint}}\n" +
	"- **File**: {{file}}\n" +
	"- **Local Library**: [Zotero]({{localLibraryLink}})\n" +
	"```\n" +
	"```ad-note\n" +
	"title: Tags and Collections\n" +
	"- **Keywords**: {{keywordsAll}}\n" +
	"- **Collections**: {{collectionsParent}}\n" +
	"```\n" +
	"\n" +
	"----" +
	"\n" +
	"\n" +
	"## Comments\n" +
	"{{UserNotes}}\n" +
	"\n" +
	"\n" +
	"----" +
	"\n" +
	"\n" +
	"## Extracted Annotations\n" +
	"{{PDFNotes}}"

export const templateProperties = "---\n" +
	"Category: Zotero Library\n" +
	"Year: {{year}}\n" +
	"Item Type: {{itemType}}\n" +
	"Title: \"{{title}}\"\n" +
	"Authors: [{{author}}]\n" +
	"Collections:\n" +
	"{{collectionsYamlWikiList}}\n" +
	"Zotero URI: {{uri}}\n" +
	"URL: {{url}}\n" +
	"Citation Key: {{citeKey}}\n" +
	"Publication: \"{{publicationTitle}}\"\n" +
	"DOI: {{DOI}}\n" +
	"Added Time: {{dateAdded}}\n" +
	"---\n"

export function getBuiltInTemplateContent(templateType: string): string | null {
	if (templateType === "Plain") return templatePlain;
	if (templateType === "Admonition") return templateAdmonition;
	if (templateType === "Properties") return templateProperties;
	return null;
}


export const ZOTERO_LIBRARY_VIEW_TYPE = "zotero-lib-view";
export const ZOTERO_LIBRARY_HEADER_BUTTON_ID = "zotero-library-header-button";
export const BUILT_IN_LIBRARY_COLUMNS = ["Obsidian Notes", "Year", "Type", "Title", "Authors", "Publication", "Tags", "Collections", "Parent Collections", "Added", "Actions"];
export const DEFAULT_LIBRARY_VIEW_COLUMNS = ["Obsidian Notes", "Year", "Title", "Publication", "Tags", "Added", "Action|Actions"];
export const EXCLUDED_DYNAMIC_LIBRARY_FIELDS = new Set(["citationKey", "date", "itemType", "title", "creators", "publicationTitle", "tags", "dateAdded", "url", "select", "uri"]);

export const DEFAULT_ZOTERO_LOCAL_API_URL = "http://127.0.0.1:23119";

export const DEFAULT_SETTINGS: ZoteroLibrarySettings = {
	dataSource: "bib-json",
	bibPath: "",
	zoteroDataDir: "",
	zoteroLocalApiUrl: DEFAULT_ZOTERO_LOCAL_API_URL,
	zoteroLinkedAttachmentBaseDir: "",
	autoImportOnBibChange: false,
	libraryTablePath: "Zotero Library Table.md",
	autoExportLibraryTable: false,
	libraryViewColumns: DEFAULT_LIBRARY_VIEW_COLUMNS.slice(),
	libraryViewColumnWidths: {},
	libraryViewSortColumn: "Added",
	libraryViewSortDirection: "desc",
	templateContent: templateAdmonition,
	templatePath: "",
	templateType: "Admonition",
	lastUpdateDate: new Date('1995-12-17T03:24:00'),
	updateLibrary: "Only update existing notes",
	exportPath: "",
	exportTitle: "{{citeKey}}",
	pdfCopyFolder: "",
	pdfFileNameFormat: "{{citeKey}}",
	pdfCopyOnNoteCreate: false,
	pdfConflictPolicy: "ask",
	pdfDownloadLinkedUrls: true,
	missingfield: "Leave placeholder",
	saveManualEdits: "Save Entire Note",
	saveManualEditsStart: "",
	saveManualEditsEnd: "",
	imagesImport: true,
	imagesCopy: false,
	imagesPath: "",
	imagesCommentPosition: "Above the image",
	keyMergeAbove: "+",
	keyCommentPrepend: "%",
	commentPrependDefault: false,
	TagBeginningConfig: "Tag: ",
	TagEndConfig: "",
	TagDividerConfig: "; ",
	keyH1: "#",
	keyH2: "##",
	keyH3: "###",
	keyH4: "####",
	keyH5: "#####",
	keyH6: "######",
	keyKeyword: "=",
	keyTask: "todo",
	isHighlightItalic: true,
	isHighlightBold: false,
	isHighlightHighlighted: false,
	isHighlightColoured: false,
	isHighlightBullet: true,
	isHighlightBlockquote: false,
	isHighlightQuote: true,
	highlightCustomTextBefore: "",
	highlightCustomTextAfter: "",
	isCommentItalic: false,
	isCommentBold: true,
	isCommentHighlighted: false,
	isCommentColoured: false,
	isCommentBullet: false,
	isCommentBlockquote: true,
	isCommentQuote: false,
	commentCustomTextBefore: "",
	commentCustomTextAfter: "",
	isTagItalic: false,
	isTagBold: false,
	isTagHighlighted: false,
	isTagColoured: false,
	isTagBullet: false,
	isTagBlockquote: false,
	isTagQuote: false,
	isTagHash: true,
	tagCustomTextBefore: "#",
	tagCustomTextAfter: "",
	tagCustomTextBeforeFirst: "",
	tagCustomTextAfterLast: "",
	isDoubleSpaced: true,
	highlightExportTemplate: "{{highlight}} {{comment}} {{tag}}",
	colourYellowText: "{{highlight}}",
	colourPurpleText: "{{highlight}}",
	colourRedText: "{{highlight}}",
	colourGreenText: "{{highlight}}",
	colourBlueText: "{{highlight}}",
	colourBlackText: "{{highlight}}",
	colourWhiteText: "{{highlight}}",
	colourGrayText: "{{highlight}}",
	colourOrangeText: "{{highlight}}",
	colourCyanText: "{{highlight}}",
	colourMagentaText: "{{highlight}}",
	colourCustomHexValue: "#999999",
	colourCustomHexText: "{{highlight}}",
	multipleFieldsDivider: ";",
	nameFormat: "{{lastName}}, {{firstName}}",
	highlightCitationsFormat: "Author, year, page number",
	highlightCitationsLink: true,
	debugMode: false,
	zoteroStoragePathManual: "",
	missingfieldreplacement: "NA",
};

export enum HeaderLevels {
	"typeH1" = 1,
	"typeH2" = 2,
	"typeH3" = 3,
	"typeH4" = 4,
	"typeH5" = 5,
	"typeH6" = 6,
}

export const TEMPLATE_REG = /\{\{[^}]+\}\}/g;
export const TEMPLATE_BRACKET_REG = /\[\[\{\{[^}]+\}\}\]\]/g;

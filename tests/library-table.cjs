const assert = require("node:assert/strict");
const vm = require("node:vm");
const esbuild = require("esbuild");

function bundle(entry) {
	const result = esbuild.buildSync({
		entryPoints: [entry],
		bundle: true,
		platform: "node",
		format: "cjs",
		external: ["obsidian"],
		write: false,
	});
	const context = { exports: {}, module: { exports: {} }, require };
	vm.runInNewContext(result.outputFiles[0].text, context);
	return context.module.exports;
}

const {
	renderLibraryTableMarkdown,
	resolveLibraryTableOutputPath,
	escapeMarkdownTableCell,
	MIN_LIBRARY_COLUMN_WIDTH,
	MAX_LIBRARY_COLUMN_WIDTH,
	DEFAULT_LIBRARY_COLUMN_WIDTH,
	clampLibraryColumnWidth,
	estimateTextPixelWidth,
	estimateLibraryColumnWidths,
	sanitizeLibraryColumnWidths,
	resizeLibraryColumnWidths,
	resolveLibraryColumnWidths,
} = bundle("src/library-table.ts");

assert.equal(escapeMarkdownTableCell("A | B\nC"), "A \\| B C");
assert.equal(resolveLibraryTableOutputPath("", "References"), "References/Zotero Library Table.md");
assert.equal(resolveLibraryTableOutputPath("", ""), "Zotero Library Table.md");
assert.equal(resolveLibraryTableOutputPath("AI/Library", "References"), "AI/Library.md");
assert.equal(resolveLibraryTableOutputPath("/AI/Library.md", "References"), "AI/Library.md");

const entries = [
	{
		citeKey: "beta2024",
		year: "2024",
		itemType: "Journal Article",
		title: "Bioactive Glass | Part 1\nOverview",
		authors: "Alice Smith",
		publication: "Biomaterials",
		tags: "bioactive glass, bone",
		tagsArray: ["bioactive glass", "bone"],
		collections: "Glass",
		parentCollections: "Materials",
		dateAdded: "2026-01-01T00:00:00Z",
		dateAddedShort: "2026-01-01",
		url: "https://example.org/beta",
		zoteroLink: "zotero://select/library/items/B1",
		pdfLink: "zotero://open-pdf/library/items/BPDF",
		pdfName: "beta2024.pdf",
		rawEntry: {},
		rawData: { items: [], collections: {} },
		notePathShort: "References/@beta2024.md",
		noteFile: { basename: "@beta2024", path: "References/@beta2024.md" },
		customFieldValues: { DOI: "10.1000/beta" },
		searchText: "beta2024",
	},
	{
		citeKey: "alpha2026",
		year: "2026",
		itemType: "Journal Article",
		title: "Magnesium Alloy Immunity",
		authors: "Bob Lee",
		publication: "Nature Materials",
		tags: "magnesium",
		tagsArray: ["magnesium"],
		collections: "Mg",
		parentCollections: "",
		dateAdded: "2026-02-01T00:00:00Z",
		dateAddedShort: "2026-02-01",
		url: "",
		zoteroLink: "zotero://select/library/items/A1",
		pdfLink: "",
		pdfName: "",
		rawEntry: {},
		rawData: { items: [], collections: {} },
		notePathShort: "References/@alpha2026.md",
		noteFile: null,
		customFieldValues: { DOI: "10.1000/alpha" },
		searchText: "alpha2026",
	},
];

const markdown = renderLibraryTableMarkdown({
	entries,
	columns: ["Obsidian Notes", "Year", "Title", "Publication", "Tags", "Added", "DOI|DOI|", "Action|Actions|"],
	normalizeColumn: col => col,
	resolveColumnField: col => col.split("|")[1] || col.split("|")[0],
	compareEntries: (a, b, _col, dir) => {
		const factor = dir === "desc" ? -1 : 1;
		return a.dateAdded.localeCompare(b.dateAdded) * factor;
	},
	sortColumn: "Added",
	sortDirection: "desc",
	bibPath: "Obsidian plugins/References/My Library.json",
	generatedAt: new Date("2026-12-02T03:00:00.000Z"),
});

assert.match(markdown, /references: 2/);
assert.match(markdown, /years: "2024-2026"/);
assert.match(markdown, /\| Obsidian Notes \| Year \| Title \| Publication \| Tags \| Added \| DOI \| Action \|/);

const rows = markdown.split("\n").filter(line => line.startsWith("| "));
assert.equal(rows.length, 4); // header + separator + 2 data rows
// Sorted by Added desc: alpha2026 comes first, beta2024 second
assert.match(rows[2], /\[\[References\/@alpha2026\]\].*Magnesium Alloy Immunity.*10\.1000\/alpha/);
assert.match(rows[3], /\[\[References\/@beta2024\]\].*Bioactive Glass \\\| Part 1 Overview.*\[PDF\]\(zotero:\/\/open-pdf\/library\/items\/BPDF\).*\[Web\]\(https:\/\/example\.org\/beta\).*\[\[References\/@beta2024\\\|Note\]\]/);

assert.equal(clampLibraryColumnWidth(10), MIN_LIBRARY_COLUMN_WIDTH);
assert.equal(clampLibraryColumnWidth(9999), MAX_LIBRARY_COLUMN_WIDTH);
assert.equal(clampLibraryColumnWidth(245.6), 246);
assert.equal(clampLibraryColumnWidth(Number.NaN), DEFAULT_LIBRARY_COLUMN_WIDTH);
assert.equal(estimateTextPixelWidth(""), 0);
assert.ok(estimateTextPixelWidth("中文标题测试") > estimateTextPixelWidth("Title"));

const estimatedWidths = estimateLibraryColumnWidths(
	entries,
	["Year", "Title", "Custom|DOI|", "Empty|Missing|", "Action|Actions|"],
	col => col,
	col => col.split("|")[1] || col.split("|")[0],
);
assert.equal(estimatedWidths.length, 5);
assert.ok(estimatedWidths[1] > estimatedWidths[0], "Longer titles should estimate wider than short years");
assert.ok(estimatedWidths[2] > estimatedWidths[3], "Populated custom column should estimate wider than empty column");
assert.ok(estimatedWidths[4] > estimatedWidths[0], "Actions column with buttons should estimate wider than year");

const sanitizedWidths = sanitizeLibraryColumnWidths(
	{
		"title|Title": 410.4,
		"Year": 20,
		"Tags": 5000,
		"Bad": "wide",
		"Zero": 0,
		"Neg": -50,
		"__proto__": 300,
	},
	col => (col === "title|Title" ? "Title" : col),
);
assert.deepEqual({...sanitizedWidths}, {
	Title: 410,
	Year: MIN_LIBRARY_COLUMN_WIDTH,
	Tags: MAX_LIBRARY_COLUMN_WIDTH,
});
assert.deepEqual({...sanitizeLibraryColumnWidths(null)}, {});
assert.deepEqual({...sanitizeLibraryColumnWidths([100, 200])}, {});

const autoResolvedNarrow = resolveLibraryColumnWidths(
	["Year", "Title", "Custom|DOI|"],
	{},
	col => col,
	[76, 620, 220],
	500,
);
assert.equal(autoResolvedNarrow.hasCustomWidths, false);
assert.ok(autoResolvedNarrow.widths.every(width => width >= MIN_LIBRARY_COLUMN_WIDTH));
assert.equal(autoResolvedNarrow.totalWidth, 500);

const autoResolvedWide = resolveLibraryColumnWidths(
	["Year", "Title", "Custom|DOI|"],
	{},
	col => col,
	[76, 620, 220],
	900,
);
assert.equal(autoResolvedWide.hasCustomWidths, false);
assert.deepEqual([...autoResolvedWide.widths], [76, 604, 220]);
assert.equal(autoResolvedWide.totalWidth, 900);

const customResolved = resolveLibraryColumnWidths(
	["Year", "Title", "Custom|DOI|"],
	{ Title: 280 },
	col => col,
	[76, 620, 220],
	900,
);
assert.equal(customResolved.hasCustomWidths, true);
assert.equal(customResolved.widths[1], 280, "Explicitly resized column keeps its saved width while remaining columns fill container");
assert.equal(customResolved.totalWidth, 900, "Table must fill full container width with zero trailing gap");

const allCustomShort = resolveLibraryColumnWidths(
	["Year", "Title", "Custom|DOI|"],
	{ Year: 80, Title: 200, "Custom|DOI|": 120 },
	col => col,
	[76, 300, 150],
	800,
);
assert.equal(allCustomShort.hasCustomWidths, true);
assert.deepEqual([...allCustomShort.widths], [80, 200, 520]);
const single = resolveLibraryColumnWidths(["Title"], { Title: 900 }, col => col, [420], 300);
assert.equal(single.hasCustomWidths, false);
assert.deepEqual([...single.widths], [300]);
assert.equal(allCustomShort.totalWidth, 800, "Even when all columns are custom and short, table fills full container width");

const autoShortFill = resolveLibraryColumnWidths(
	["Year", "Added"],
	{},
	col => col,
	[76, 108],
	600,
);
assert.equal(autoShortFill.hasCustomWidths, false);
assert.equal(autoShortFill.totalWidth, 600, "Short auto columns fill full container width with zero right gap");
assert.deepEqual([...autoShortFill.widths], [76, 524]);

const draggedNarrower = [...resizeLibraryColumnWidths([180, 80, 460, 220, 200], 2, 360, 1140)];
assert.equal(draggedNarrower[0], 180, "Columns left of dragged handle stay locked");
assert.equal(draggedNarrower[1], 80, "Columns left of dragged handle stay locked");
assert.equal(draggedNarrower[2], 360, "Dragged column adopts exact target width");
assert.equal(draggedNarrower.reduce((a, b) => a + b, 0), 1140, "Shrinking a column keeps table filling full container width");

const draggedWider = [...resizeLibraryColumnWidths([180, 80, 460, 220, 200], 2, 560, 1140)];
assert.deepEqual(draggedWider, [180, 80, 560, 220, 100]);
assert.deepEqual(draggedNarrower, [180, 80, 360, 220, 300]);
assert.deepEqual([...resizeLibraryColumnWidths([100, 200], 1, 120, 300)], [100, 200]);
assert.deepEqual([...resizeLibraryColumnWidths([100, 100, 100], 0, 800, 300)], [300 - 2 * MIN_LIBRARY_COLUMN_WIDTH, MIN_LIBRARY_COLUMN_WIDTH, MIN_LIBRARY_COLUMN_WIDTH]);
const tiny = resolveLibraryColumnWidths(["Year", "Title"], { Year: 200 }, col => col, [80, 300], 90);
assert.deepEqual([...tiny.widths], [MIN_LIBRARY_COLUMN_WIDTH, MIN_LIBRARY_COLUMN_WIDTH]);

console.log("Passed: library table Markdown rendering, sorting, escaping, path resolution, and full-width content-based column resizing.");

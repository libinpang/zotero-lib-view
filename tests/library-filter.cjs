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
	const moduleObj = { exports: {} };
	const fn = vm.runInThisContext(`(function(exports, require, module) {${result.outputFiles[0].text}\n})`);
	fn(moduleObj.exports, require, moduleObj);
	return moduleObj.exports;
}

const {
	FILTER_NONE_VALUE,
	createDefaultLibraryFilterState,
	buildLibraryFilterOptions,
	filterLibraryEntries,
	getActiveLibraryFilterChips,
	countActiveLibraryFilters,
	clearLibraryFilterChip,
} = bundle("src/library-filter.ts");

const nowMs = Date.parse("2026-12-30T12:00:00Z");

const entries = [
	{
		citeKey: "alpha2025",
		year: "2025",
		itemType: "Article",
		title: "Bioglass Scaffolds",
		authors: "Alice Smith et al.",
		publication: "Nature Materials",
		tags: "review; glass",
		tagsArray: ["review", "glass"],
		collections: "Materials, Bone",
		collectionsArray: ["Materials, Bone", "Favorites"],
		parentCollections: "Materials",
		dateAdded: "2026-12-27T10:00:00Z",
		dateAddedShort: "2026-12-27",
		url: "https://example.org/alpha",
		zoteroLink: "zotero://select/library/items/A1",
		pdfLink: "zotero://open-pdf/library/items/APDF",
		pdfPath: "",
		pdfName: "alpha.pdf",
		rawEntry: {
			DOI: "10.1000/alpha",
			notes: [{ note: "Important highlight" }],
			creators: [
				{ creatorType: "author", firstName: "Alice", lastName: "Smith" },
				{ creatorType: "author", firstName: "Bob", lastName: "Chen" },
				{ creatorType: "author", firstName: "Carol", lastName: "Zhang" },
			],
		},
		rawData: { items: [], collections: {} },
		notePathShort: "References/@alpha2025.md",
		noteFile: { path: "References/@alpha2025.md", basename: "@alpha2025" },
		customFieldValues: {},
		searchText: "alpha2025 bioglass scaffolds nature materials review glass alice smith",
	},
	{
		citeKey: "beta2022",
		year: "2022",
		itemType: "Conference",
		title: "Neural Retrieval",
		authors: "David Lee",
		publication: "NeurIPS",
		tags: "ml",
		tagsArray: ["ml"],
		collections: "AI",
		collectionsArray: ["AI"],
		parentCollections: "",
		dateAdded: "2026-12-10 08:30:00",
		dateAddedShort: "2026-12-10",
		url: "",
		zoteroLink: "",
		pdfLink: "",
		pdfPath: "/tmp/beta.pdf",
		pdfName: "beta.pdf",
		rawEntry: {
			doi: "",
			notes: [],
			creators: [{ creatorType: "author", firstName: "David", lastName: "Lee" }],
		},
		rawData: { items: [], collections: {} },
		notePathShort: "References/@beta2022.md",
		noteFile: null,
		customFieldValues: {},
		searchText: "beta2022 neural retrieval neurips ml david lee",
	},
	{
		citeKey: "gamma2019",
		year: "2019",
		itemType: "Article",
		title: "Legacy Notes Without PDF",
		authors: "Eva Wang",
		publication: "",
		tags: "",
		tagsArray: [],
		collections: "",
		collectionsArray: [],
		parentCollections: "",
		dateAdded: "2025-01-15T00:00:00Z",
		dateAddedShort: "2025-01-15",
		url: "",
		zoteroLink: "",
		pdfLink: "",
		pdfPath: "",
		pdfName: "",
		rawEntry: {
			notes: [],
			creators: [{ creatorType: "author", name: "Eva Wang" }],
		},
		rawData: { items: [], collections: {} },
		notePathShort: "References/@gamma2019.md",
		noteFile: null,
		customFieldValues: {},
		searchText: "gamma2019 legacy notes without pdf eva wang",
	},
];

// Options extraction and counts
const options = buildLibraryFilterOptions(entries);
assert.deepEqual(options.collections, [
	{ value: "AI", label: "AI", count: 1 },
	{ value: "Favorites", label: "Favorites", count: 1 },
	{ value: "Materials, Bone", label: "Materials, Bone", count: 1 },
]);
assert.equal(options.uncollectedCount, 1);
assert.equal(options.untaggedCount, 1);
assert.equal(options.noPublicationCount, 1);
assert.deepEqual(options.years, ["2025", "2022", "2019"]);
assert.deepEqual(options.itemTypes.map(item => [item.value, item.count]), [
	["Article", 2],
	["Conference", 1],
]);

// Collection filter matches exact collection name even when it contains a comma
let state = { ...createDefaultLibraryFilterState(), collection: "Materials, Bone" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025"]);

state = { ...createDefaultLibraryFilterState(), collection: FILTER_NONE_VALUE };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["gamma2019"]);

// Tag filter including untagged
state = { ...createDefaultLibraryFilterState(), tag: "ml" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["beta2022"]);
state = { ...createDefaultLibraryFilterState(), tag: FILTER_NONE_VALUE };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["gamma2019"]);

// Type and publication filters
state = { ...createDefaultLibraryFilterState(), itemType: "Article", publication: FILTER_NONE_VALUE };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["gamma2019"]);

// Year range (including inverted bounds)
state = { ...createDefaultLibraryFilterState(), yearFrom: "2022", yearTo: "2025" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025", "beta2022"]);
state = { ...createDefaultLibraryFilterState(), yearFrom: "2025", yearTo: "2022" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025", "beta2022"]);

// Author filter matches co-authors hidden behind "et al."
state = { ...createDefaultLibraryFilterState(), author: "carol zhang" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025"]);

// Date added window filter
state = { ...createDefaultLibraryFilterState(), addedRange: "7d" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025"]);
state = { ...createDefaultLibraryFilterState(), addedRange: "30d" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025", "beta2022"]);

// Status / important parameters filters
state = { ...createDefaultLibraryFilterState(), hasPdf: "yes", hasNote: "no" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["beta2022"]);
state = { ...createDefaultLibraryFilterState(), hasZoteroNotes: "yes", hasDoi: "yes" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["alpha2025"]);
state = { ...createDefaultLibraryFilterState(), hasPdf: "no" };
assert.deepEqual(filterLibraryEntries(entries, "", state, nowMs).map(e => e.citeKey), ["gamma2019"]);

// Combined search + filter
state = { ...createDefaultLibraryFilterState(), itemType: "Article" };
assert.deepEqual(filterLibraryEntries(entries, "scaffolds", state, nowMs).map(e => e.citeKey), ["alpha2025"]);

// Active filter chips and chip clearing
const multiState = {
	...createDefaultLibraryFilterState(),
	collection: "AI",
	yearFrom: "2020",
	yearTo: "2024",
	hasPdf: "yes",
	hasDoi: "no",
};
const chips = getActiveLibraryFilterChips(multiState);
assert.equal(countActiveLibraryFilters(multiState), 4);
assert.deepEqual(chips.map(c => `${c.label}: ${c.value}`), [
	"Collection: AI",
	"Year: 2020–2024",
	"PDF: Has",
	"DOI: None",
]);
const afterClearYear = clearLibraryFilterChip(multiState, "year");
assert.equal(afterClearYear.yearFrom, "");
assert.equal(afterClearYear.yearTo, "");
assert.equal(countActiveLibraryFilters(afterClearYear), 3);

console.log("Passed: library filter options, matching, parameters, and active chip helpers.");

import type { LibraryEntry } from "./types";

export const FILTER_NONE_VALUE = "__none__";

export type TriStateFilter = "any" | "yes" | "no";
export type AddedRangeFilter = "" | "7d" | "30d" | "90d" | "365d";

export interface LibraryFilterState {
	collection: string;
	tag: string;
	itemType: string;
	publication: string;
	yearFrom: string;
	yearTo: string;
	author: string;
	addedRange: AddedRangeFilter;
	hasPdf: TriStateFilter;
	hasNote: TriStateFilter;
	hasZoteroNotes: TriStateFilter;
	hasDoi: TriStateFilter;
}

export interface LibraryFilterOption {
	value: string;
	label: string;
	count: number;
}

export interface LibraryFilterOptions {
	collections: LibraryFilterOption[];
	uncollectedCount: number;
	tags: LibraryFilterOption[];
	untaggedCount: number;
	itemTypes: LibraryFilterOption[];
	publications: LibraryFilterOption[];
	noPublicationCount: number;
	years: string[];
}

export type LibraryFilterChipKey =
	| "collection"
	| "tag"
	| "itemType"
	| "publication"
	| "year"
	| "author"
	| "addedRange"
	| "hasNote"
	| "hasPdf"
	| "hasZoteroNotes"
	| "hasDoi";

export interface ActiveLibraryFilterChip {
	key: LibraryFilterChipKey;
	label: string;
	value: string;
	ariaLabel: string;
}

const ADDED_RANGE_DAYS: Record<Exclude<AddedRangeFilter, "">, number> = {
	"7d": 7,
	"30d": 30,
	"90d": 90,
	"365d": 365,
};

const ADDED_RANGE_LABELS: Record<Exclude<AddedRangeFilter, "">, string> = {
	"7d": "Last 7 days",
	"30d": "Last 30 days",
	"90d": "Last 90 days",
	"365d": "Last year",
};

export function createDefaultLibraryFilterState(): LibraryFilterState {
	return {
		collection: "",
		tag: "",
		itemType: "",
		publication: "",
		yearFrom: "",
		yearTo: "",
		author: "",
		addedRange: "",
		hasPdf: "any",
		hasNote: "any",
		hasZoteroNotes: "any",
		hasDoi: "any",
	};
}

export function getEntryCollections(entry: LibraryEntry): string[] {
	if (Array.isArray(entry.collectionsArray)) {
		return entry.collectionsArray.map(value => value.trim()).filter(Boolean);
	}
	const raw = String(entry.collections || "").trim();
	if (raw === "") return [];
	return raw.split(/[;,]/).map(value => value.trim()).filter(Boolean);
}

export function getEntryDoi(entry: LibraryEntry): string {
	const raw = entry.rawEntry as Record<string, unknown> | undefined;
	if (!raw) return "";
	const doi = raw.DOI ?? raw.doi;
	return typeof doi === "string" ? doi.trim() : "";
}

export function entryHasPdf(entry: LibraryEntry): boolean {
	return Boolean(entry.pdfLink || entry.pdfPath);
}

export function entryHasObsidianNote(entry: LibraryEntry): boolean {
	return entry.noteFile != null;
}

export function entryHasZoteroNotes(entry: LibraryEntry): boolean {
	const notes = entry.rawEntry?.notes;
	return Array.isArray(notes) && notes.length > 0;
}

export function entryHasDoi(entry: LibraryEntry): boolean {
	return getEntryDoi(entry) !== "";
}

function parseEntryAddedTimestamp(entry: LibraryEntry): number | null {
	const raw = String(entry.dateAdded || entry.dateAddedShort || "").trim();
	if (raw === "") return null;
	const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)
		? raw.replace(" ", "T")
		: raw;
	const parsed = Date.parse(normalized);
	if (Number.isFinite(parsed)) return parsed;
	const datePrefix = raw.slice(0, 10);
	const fallback = Date.parse(datePrefix);
	return Number.isFinite(fallback) ? fallback : null;
}

function buildEntryAuthorSearchText(entry: LibraryEntry): string {
	const parts: string[] = [];
	if (entry.authors) parts.push(entry.authors);
	const creators = entry.rawEntry?.creators;
	if (Array.isArray(creators)) {
		for (const creator of creators) {
			if (!creator) continue;
			if (creator.name) parts.push(creator.name);
			const first = (creator.firstName || "").trim();
			const last = (creator.lastName || "").trim();
			if (first || last) {
				parts.push(`${first} ${last}`.trim());
				parts.push(`${last}, ${first}`.trim());
			}
		}
	}
	return parts.join(" ").toLowerCase();
}

function matchesTriState(actual: boolean, filter: TriStateFilter): boolean {
	if (filter === "any") return true;
	return filter === "yes" ? actual : !actual;
}

function parseNumericYear(value: string): number | null {
	const trimmed = String(value || "").trim();
	if (!/^\d{4}$/.test(trimmed)) return null;
	const year = Number(trimmed);
	return Number.isFinite(year) && year > 0 ? year : null;
}

function sortByCountThenLabel(counts: Map<string, number>): LibraryFilterOption[] {
	return Array.from(counts.entries())
		.map(([value, count]) => ({ value, label: value, count }))
		.sort((first, second) => second.count - first.count || first.label.localeCompare(second.label));
}

function sortAlphabetically(counts: Map<string, number>): LibraryFilterOption[] {
	return Array.from(counts.entries())
		.map(([value, count]) => ({ value, label: value, count }))
		.sort((first, second) => first.label.localeCompare(second.label));
}

export function buildLibraryFilterOptions(entries: LibraryEntry[]): LibraryFilterOptions {
	const collectionCounts = new Map<string, number>();
	const tagCounts = new Map<string, number>();
	const itemTypeCounts = new Map<string, number>();
	const publicationCounts = new Map<string, number>();
	const yearSet = new Set<string>();
	let uncollectedCount = 0;
	let untaggedCount = 0;
	let noPublicationCount = 0;

	for (const entry of entries) {
		const collections = [...new Set(getEntryCollections(entry))];
		if (collections.length === 0) {
			uncollectedCount += 1;
		} else {
			for (const name of collections) {
				collectionCounts.set(name, (collectionCounts.get(name) || 0) + 1);
			}
		}

		const tags = [...new Set((entry.tagsArray || []).map(tag => tag.trim()).filter(Boolean))];
		if (tags.length === 0) {
			untaggedCount += 1;
		} else {
			for (const tag of tags) {
				tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
			}
		}

		const itemType = String(entry.itemType || "").trim();
		if (itemType !== "") {
			itemTypeCounts.set(itemType, (itemTypeCounts.get(itemType) || 0) + 1);
		}

		const publication = String(entry.publication || "").trim();
		if (publication === "") {
			noPublicationCount += 1;
		} else {
			publicationCounts.set(publication, (publicationCounts.get(publication) || 0) + 1);
		}

		const year = parseNumericYear(entry.year);
		if (year !== null) {
			yearSet.add(String(year));
		}
	}

	const years = Array.from(yearSet).sort((first, second) => Number(second) - Number(first));

	return {
		collections: sortAlphabetically(collectionCounts),
		uncollectedCount,
		tags: sortByCountThenLabel(tagCounts),
		untaggedCount,
		itemTypes: sortByCountThenLabel(itemTypeCounts),
		publications: sortByCountThenLabel(publicationCounts),
		noPublicationCount,
		years,
	};
}

export function matchesLibraryFilter(
	entry: LibraryEntry,
	state: LibraryFilterState,
	nowMs: number = Date.now(),
): boolean {
	if (state.collection !== "") {
		const collections = getEntryCollections(entry);
		if (state.collection === FILTER_NONE_VALUE) {
			if (collections.length > 0) return false;
		} else if (!collections.includes(state.collection)) {
			return false;
		}
	}

	if (state.tag !== "") {
		const tags = (entry.tagsArray || []).map(tag => tag.trim()).filter(Boolean);
		if (state.tag === FILTER_NONE_VALUE) {
			if (tags.length > 0) return false;
		} else if (!tags.includes(state.tag)) {
			return false;
		}
	}

	if (state.itemType !== "") {
		if (String(entry.itemType || "").trim() !== state.itemType) return false;
	}

	if (state.publication !== "") {
		const publication = String(entry.publication || "").trim();
		if (state.publication === FILTER_NONE_VALUE) {
			if (publication !== "") return false;
		} else if (publication !== state.publication) {
			return false;
		}
	}

	const fromYear = parseNumericYear(state.yearFrom);
	const toYear = parseNumericYear(state.yearTo);
	if (fromYear !== null || toYear !== null) {
		const entryYear = parseNumericYear(entry.year);
		if (entryYear === null) return false;
		const minYear = fromYear !== null && toYear !== null ? Math.min(fromYear, toYear) : fromYear;
		const maxYear = fromYear !== null && toYear !== null ? Math.max(fromYear, toYear) : toYear;
		if (minYear !== null && entryYear < minYear) return false;
		if (maxYear !== null && entryYear > maxYear) return false;
	}

	const authorQuery = state.author.trim().toLowerCase();
	if (authorQuery !== "") {
		if (!buildEntryAuthorSearchText(entry).includes(authorQuery)) return false;
	}

	if (state.addedRange !== "") {
		const days = ADDED_RANGE_DAYS[state.addedRange];
		const timestamp = parseEntryAddedTimestamp(entry);
		if (timestamp === null) return false;
		const cutoff = nowMs - days * 86_400_000;
		if (timestamp < cutoff) return false;
	}

	if (!matchesTriState(entryHasObsidianNote(entry), state.hasNote)) return false;
	if (!matchesTriState(entryHasPdf(entry), state.hasPdf)) return false;
	if (!matchesTriState(entryHasZoteroNotes(entry), state.hasZoteroNotes)) return false;
	if (!matchesTriState(entryHasDoi(entry), state.hasDoi)) return false;

	return true;
}

export function filterLibraryEntries(
	entries: LibraryEntry[],
	query: string,
	state: LibraryFilterState,
	nowMs: number = Date.now(),
): LibraryEntry[] {
	const normalizedQuery = String(query || "").trim().toLowerCase();
	const hasFilters = hasActiveLibraryFilters(state);
	if (normalizedQuery === "" && !hasFilters) {
		return entries.slice();
	}
	return entries.filter(entry => {
		if (normalizedQuery !== "" && !entry.searchText.includes(normalizedQuery)) {
			return false;
		}
		if (hasFilters && !matchesLibraryFilter(entry, state, nowMs)) {
			return false;
		}
		return true;
	});
}

export function getActiveLibraryFilterChips(state: LibraryFilterState): ActiveLibraryFilterChip[] {
	const chips: ActiveLibraryFilterChip[] = [];

	if (state.collection !== "") {
		const value = state.collection === FILTER_NONE_VALUE ? "Uncollected" : state.collection;
		chips.push({
			key: "collection",
			label: "Collection",
			value,
			ariaLabel: `Remove Collection filter: ${value}`,
		});
	}

	if (state.tag !== "") {
		const value = state.tag === FILTER_NONE_VALUE ? "Untagged" : state.tag;
		chips.push({
			key: "tag",
			label: "Tag",
			value,
			ariaLabel: `Remove Tag filter: ${value}`,
		});
	}

	if (state.itemType !== "") {
		chips.push({
			key: "itemType",
			label: "Type",
			value: state.itemType,
			ariaLabel: `Remove Type filter: ${state.itemType}`,
		});
	}

	if (state.publication !== "") {
		const value = state.publication === FILTER_NONE_VALUE ? "None" : state.publication;
		chips.push({
			key: "publication",
			label: "Publication",
			value,
			ariaLabel: `Remove Publication filter: ${value}`,
		});
	}

	const fromYear = parseNumericYear(state.yearFrom);
	const toYear = parseNumericYear(state.yearTo);
	if (fromYear !== null || toYear !== null) {
		let value: string;
		if (fromYear !== null && toYear !== null) {
			const minYear = Math.min(fromYear, toYear);
			const maxYear = Math.max(fromYear, toYear);
			value = minYear === maxYear ? String(minYear) : `${minYear}–${maxYear}`;
		} else if (fromYear !== null) {
			value = `≥ ${fromYear}`;
		} else {
			value = `≤ ${toYear}`;
		}
		chips.push({
			key: "year",
			label: "Year",
			value,
			ariaLabel: `Remove Year filter: ${value}`,
		});
	}

	const author = state.author.trim();
	if (author !== "") {
		chips.push({
			key: "author",
			label: "Author",
			value: author,
			ariaLabel: `Remove Author filter: ${author}`,
		});
	}

	if (state.addedRange !== "") {
		const value = ADDED_RANGE_LABELS[state.addedRange];
		chips.push({
			key: "addedRange",
			label: "Added",
			value,
			ariaLabel: `Remove Added filter: ${value}`,
		});
	}

	if (state.hasNote !== "any") {
		const value = state.hasNote === "yes" ? "Has" : "None";
		chips.push({
			key: "hasNote",
			label: "Note",
			value,
			ariaLabel: `Remove Obsidian Note filter: ${value}`,
		});
	}

	if (state.hasPdf !== "any") {
		const value = state.hasPdf === "yes" ? "Has" : "None";
		chips.push({
			key: "hasPdf",
			label: "PDF",
			value,
			ariaLabel: `Remove PDF filter: ${value}`,
		});
	}

	if (state.hasZoteroNotes !== "any") {
		const value = state.hasZoteroNotes === "yes" ? "Has" : "None";
		chips.push({
			key: "hasZoteroNotes",
			label: "Zotero Notes",
			value,
			ariaLabel: `Remove Zotero Notes filter: ${value}`,
		});
	}

	if (state.hasDoi !== "any") {
		const value = state.hasDoi === "yes" ? "Has" : "None";
		chips.push({
			key: "hasDoi",
			label: "DOI",
			value,
			ariaLabel: `Remove DOI filter: ${value}`,
		});
	}

	return chips;
}

export function countActiveLibraryFilters(state: LibraryFilterState): number {
	return getActiveLibraryFilterChips(state).length;
}

export function hasActiveLibraryFilters(state: LibraryFilterState): boolean {
	return countActiveLibraryFilters(state) > 0;
}

export function clearLibraryFilterChip(
	state: LibraryFilterState,
	key: LibraryFilterChipKey,
): LibraryFilterState {
	const next: LibraryFilterState = { ...state };
	switch (key) {
		case "collection":
			next.collection = "";
			break;
		case "tag":
			next.tag = "";
			break;
		case "itemType":
			next.itemType = "";
			break;
		case "publication":
			next.publication = "";
			break;
		case "year":
			next.yearFrom = "";
			next.yearTo = "";
			break;
		case "author":
			next.author = "";
			break;
		case "addedRange":
			next.addedRange = "";
			break;
		case "hasNote":
			next.hasNote = "any";
			break;
		case "hasPdf":
			next.hasPdf = "any";
			break;
		case "hasZoteroNotes":
			next.hasZoteroNotes = "any";
			break;
		case "hasDoi":
			next.hasDoi = "any";
			break;
	}
	return next;
}

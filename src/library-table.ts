import type { LibraryEntry } from "./types";

export interface LibraryTableRenderOptions {
	entries: LibraryEntry[];
	columns: string[];
	normalizeColumn: (column: string) => string;
	resolveColumnField: (column: string) => string;
	compareEntries: (
		firstEntry: LibraryEntry,
		secondEntry: LibraryEntry,
		column: string,
		direction: "asc" | "desc",
	) => number;
	sortColumn: string;
	sortDirection: "asc" | "desc";
	bibPath: string;
	generatedAt?: Date;
}

export function escapeMarkdownTableCell(value: string): string {
	return String(value || "")
		.replace(/\r?\n+/g, " ")
		.replace(/\|/g, "\\|")
		.replace(/\s+/g, " ")
		.trim();
}

function getEntryNoteTitle(entry: LibraryEntry): string {
	return (
		entry.noteFile?.basename ||
		entry.notePathShort.split("/").pop()?.replace(/\.md$/i, "") ||
		entry.citeKey
	);
}

function formatObsidianNoteLink(entry: LibraryEntry): string {
	const noteTitle = getEntryNoteTitle(entry);
	const rawTarget = (entry.noteFile?.path || entry.notePathShort || noteTitle).replace(/\.md$/i, "");
	if (!rawTarget) return noteTitle;
	const targetBase = rawTarget.split("/").pop() || rawTarget;
	if (targetBase === noteTitle) {
		return `[[${rawTarget}]]`;
	}
	return `[[${rawTarget}|${noteTitle}]]`;
}

function formatActionsCell(entry: LibraryEntry): string {
	const links: string[] = [];
	if (entry.pdfLink !== "") {
		links.push(`[PDF](${entry.pdfLink})`);
	}
	if (entry.url !== "") {
		links.push(`[Web](${entry.url})`);
	}
	if (entry.zoteroLink !== "") {
		links.push(`[Zotero](${entry.zoteroLink})`);
	}
	if (entry.noteFile != null) {
		const target = entry.noteFile.path.replace(/\.md$/i, "");
		links.push(`[[${target}|Note]]`);
	}
	return links.join(" · ");
}

export function formatLibraryTableCell(entry: LibraryEntry, field: string): string {
	if (field === "Obsidian Notes") {
		return escapeMarkdownTableCell(formatObsidianNoteLink(entry));
	}
	if (field === "citationKey") {
		return escapeMarkdownTableCell(entry.citeKey);
	}
	if (field === "date" || field === "Year") {
		return escapeMarkdownTableCell(entry.year);
	}
	if (field === "itemType" || field === "Type") {
		return escapeMarkdownTableCell(entry.itemType);
	}
	if (field === "title" || field === "Title") {
		return escapeMarkdownTableCell(entry.title);
	}
	if (field === "creators" || field === "Authors") {
		return escapeMarkdownTableCell(entry.authors);
	}
	if (field === "publicationTitle" || field === "Publication") {
		return escapeMarkdownTableCell(entry.publication);
	}
	if (field === "tags" || field === "Tags") {
		return escapeMarkdownTableCell(entry.tags);
	}
	if (field === "collections" || field === "Collections") {
		return escapeMarkdownTableCell(entry.collections);
	}
	if (field === "parentCollections" || field === "Parent Collections") {
		return escapeMarkdownTableCell(entry.parentCollections);
	}
	if (field === "dateAdded" || field === "Added") {
		return escapeMarkdownTableCell(entry.dateAddedShort);
	}
	if (field === "Actions") {
		return escapeMarkdownTableCell(formatActionsCell(entry));
	}
	return escapeMarkdownTableCell((entry.customFieldValues || {})[field] || "");
}

export function resolveLibraryTableOutputPath(configuredPath: string, exportPath: string): string {
	const trimmed = String(configuredPath || "").trim().replace(/^\/+/, "");
	let targetPath = trimmed;
	if (targetPath === "") {
		const normalizedExport = String(exportPath || "").trim().replace(/^\/+|\/+$/g, "");
		targetPath = normalizedExport
			? `${normalizedExport}/Zotero Library Table.md`
			: "Zotero Library Table.md";
	}
	if (!targetPath.toLowerCase().endsWith(".md")) {
		targetPath = `${targetPath}.md`;
	}
	return targetPath;
}

function yamlQuote(value: string): string {
	return JSON.stringify(value);
}

export function renderLibraryTableMarkdown(options: LibraryTableRenderOptions): string {
	const {
		entries,
		columns,
		normalizeColumn,
		resolveColumnField,
		compareEntries,
		sortColumn,
		sortDirection,
		bibPath,
		generatedAt = new Date(),
	} = options;

	const normalizedSortColumn = normalizeColumn(sortColumn || "Added");
	const sortedEntries = entries.slice().sort((first, second) =>
		compareEntries(first, second, normalizedSortColumn, sortDirection),
	);

	const resolvedColumns = columns.map(columnString => {
		const normalized = normalizeColumn(columnString);
		const label = normalized.split("|")[0] || normalized;
		const field = resolveColumnField(normalized);
		return {
			label: escapeMarkdownTableCell(label),
			field,
		};
	});

	const years = sortedEntries
		.map(entry => Number(entry.year))
		.filter(year => Number.isFinite(year) && year > 0);
	const tags = [...new Set(sortedEntries.flatMap(entry => entry.tagsArray))];
	const publications = [...new Set(sortedEntries.map(entry => entry.publication).filter(value => value !== ""))];
	const yearSummary = years.length > 0 ? `${Math.min(...years)}-${Math.max(...years)}` : "N/A";
	const sourceLabel = bibPath || "My Library.json";

	const headerRow = `| ${resolvedColumns.map(col => col.label).join(" | ")} |`;
	const separatorRow = `| ${resolvedColumns.map(() => "---").join(" | ")} |`;
	const bodyRows = sortedEntries.map(entry => {
		const cells = resolvedColumns.map(col => formatLibraryTableCell(entry, col.field));
		return `| ${cells.join(" | ")} |`;
	});

	const lines: string[] = [
		"---",
		`source: ${yamlQuote(sourceLabel)}`,
		`references: ${sortedEntries.length}`,
		`years: ${yamlQuote(yearSummary)}`,
		`tags_count: ${tags.length}`,
		`publications_count: ${publications.length}`,
		`sort_column: ${yamlQuote(normalizedSortColumn)}`,
		`sort_direction: ${yamlQuote(sortDirection)}`,
		`updated: ${yamlQuote(generatedAt.toISOString())}`,
		"---",
		"",
		"# Zotero Library Table",
		"",
		`> Generated by Zotero Lib View · Source: \`${sourceLabel}\` · References: ${sortedEntries.length} · Years: ${yearSummary} · Tags: ${tags.length} · Publications: ${publications.length}`,
		"",
		headerRow,
		separatorRow,
		...bodyRows,
		"",
	];

	return lines.join("\n");
}

export const MIN_LIBRARY_COLUMN_WIDTH = 56;
export const MAX_LIBRARY_COLUMN_WIDTH = 1200;
export const DEFAULT_LIBRARY_COLUMN_WIDTH = 160;
export const MAX_AUTO_LIBRARY_COLUMN_WIDTH = 360;
export const MAX_AUTO_EXPAND_LIBRARY_COLUMN_WIDTH = 640;

const CELL_HORIZONTAL_PADDING_PX = 26;
const HEADER_EXTRA_WIDTH_PX = 48;
const MAX_ESTIMATE_SAMPLE_ROWS = 500;
const MAX_ESTIMATE_TEXT_CHARS = 160;
const DISALLOWED_WIDTH_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function clampLibraryColumnWidth(width: number): number {
	if (!Number.isFinite(width)) return DEFAULT_LIBRARY_COLUMN_WIDTH;
	return Math.min(MAX_LIBRARY_COLUMN_WIDTH, Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.round(width)));
}

export function estimateTextPixelWidth(text: string): number {
	const value = String(text || "").trim();
	if (value === "") return 0;
	const sample = value.length > MAX_ESTIMATE_TEXT_CHARS ? value.slice(0, MAX_ESTIMATE_TEXT_CHARS) : value;
	let width = 0;
	for (let index = 0; index < sample.length; index++) {
		const code = sample.charCodeAt(index);
		if (code >= 0x2e80) {
			width += 13.5;
		} else if (
			code === 0x20 || code === 0x2c || code === 0x2d || code === 0x2e ||
			code === 0x2f || code === 0x3a || code === 0x3b || code === 0x69 ||
			code === 0x6c || code === 0x49 || code === 0x31 || code === 0x7c
		) {
			width += 4.5;
		} else if ((code >= 0x41 && code <= 0x5a) || code === 0x40 || code === 0x25) {
			width += 8.6;
		} else {
			width += 7.4;
		}
	}
	return Math.ceil(width);
}

function estimateActionsCellWidth(entry: LibraryEntry): number {
	const buttonWidths: number[] = [];
	if (entry.pdfLink !== "") buttonWidths.push(48);
	if (entry.url !== "") buttonWidths.push(52);
	if (entry.zoteroLink !== "") buttonWidths.push(64);
	buttonWidths.push(entry.noteFile != null ? 54 : 64);
	const gaps = Math.max(0, buttonWidths.length - 1) * 6;
	return buttonWidths.reduce((sum, width) => sum + width, 0) + gaps + CELL_HORIZONTAL_PADDING_PX;
}

function getEntryDisplayCellText(entry: LibraryEntry, field: string): string {
	if (field === "Obsidian Notes") {
		return getEntryNoteTitle(entry);
	}
	if (field === "citationKey") return entry.citeKey;
	if (field === "date" || field === "Year") return entry.year;
	if (field === "itemType" || field === "Type") return entry.itemType;
	if (field === "title" || field === "Title") return entry.title;
	if (field === "creators" || field === "Authors") return entry.authors;
	if (field === "publicationTitle" || field === "Publication") return entry.publication;
	if (field === "tags" || field === "Tags") return entry.tags;
	if (field === "collections" || field === "Collections") return entry.collections;
	if (field === "parentCollections" || field === "Parent Collections") return entry.parentCollections;
	if (field === "dateAdded" || field === "Added") return entry.dateAddedShort;
	return (entry.customFieldValues || {})[field] || "";
}

export function estimateLibraryColumnWidths(
	entries: LibraryEntry[],
	columns: string[],
	normalizeColumn: (column: string) => string,
	resolveColumnField: (column: string) => string,
): number[] {
	const sampleEntries = entries.length > MAX_ESTIMATE_SAMPLE_ROWS
		? entries.slice(0, MAX_ESTIMATE_SAMPLE_ROWS)
		: entries;

	return columns.map(columnString => {
		const normalized = normalizeColumn(columnString);
		const label = normalized.split("|")[0] || normalized;
		const field = resolveColumnField(normalized);
		let maxWidth = Math.max(MIN_LIBRARY_COLUMN_WIDTH, estimateTextPixelWidth(label) + HEADER_EXTRA_WIDTH_PX);

		for (const entry of sampleEntries) {
			const cellWidth = field === "Actions"
				? estimateActionsCellWidth(entry)
				: estimateTextPixelWidth(getEntryDisplayCellText(entry, field)) + CELL_HORIZONTAL_PADDING_PX;
			if (cellWidth > maxWidth) {
				maxWidth = cellWidth;
			}
		}

		return clampLibraryColumnWidth(maxWidth);
	});
}

export function sanitizeLibraryColumnWidths(
	raw: unknown,
	normalizeColumn: (column: string) => string = (column) => column,
): Record<string, number> {
	if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
		return {};
	}
	const entries: Array<[string, number]> = [];
	for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
		const trimmedKey = key.trim();
		if (trimmedKey === "" || DISALLOWED_WIDTH_KEYS.has(trimmedKey)) continue;
		if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) continue;
		const normalizedKey = normalizeColumn(trimmedKey);
		if (normalizedKey === "" || DISALLOWED_WIDTH_KEYS.has(normalizedKey)) continue;
		entries.push([normalizedKey, clampLibraryColumnWidth(value)]);
	}
	return Object.fromEntries(entries);
}

export interface ResolvedLibraryColumnWidths {
	hasCustomWidths: boolean;
	widths: number[];
	totalWidth: number;
}

function distributeExtraPixels(widths: number[], extraPixels: number, targetIndices: number[]): void {
	if (extraPixels <= 0 || targetIndices.length === 0) return;
	const totalWeight = targetIndices.reduce((sum, index) => sum + Math.max(1, widths[index]), 0);
	if (totalWeight <= 0) return;

	let remaining = Math.round(extraPixels);
	for (const index of targetIndices) {
		if (remaining <= 0) break;
		const weight = Math.max(1, widths[index]);
		const share = Math.min(remaining, Math.floor((extraPixels * weight) / totalWeight));
		widths[index] += share;
		remaining -= share;
	}

	for (let offset = targetIndices.length - 1; offset >= 0 && remaining > 0; offset--) {
		widths[targetIndices[offset]] += 1;
		remaining -= 1;
	}
}

export function resolveLibraryColumnWidths(
	columns: string[],
	savedWidths: Record<string, number> | undefined,
	normalizeColumn: (column: string) => string,
	naturalWidths?: number[],
	containerWidth?: number,
): ResolvedLibraryColumnWidths {
	const widthsMap = savedWidths || {};
	let hasCustomWidths = false;
	const desiredExpand: number[] = [];
	const autoIndices: number[] = [];

	const widths = columns.map((columnString, index) => {
		const normalized = normalizeColumn(columnString);
		const saved = Object.prototype.hasOwnProperty.call(widthsMap, normalized)
			? widthsMap[normalized]
			: undefined;
		if (typeof saved === "number" && Number.isFinite(saved) && saved > 0) {
			hasCustomWidths = true;
			desiredExpand.push(0);
			return clampLibraryColumnWidth(saved);
		}
		autoIndices.push(index);
		const rawNatural = naturalWidths?.[index];
		const naturalWidth = typeof rawNatural === "number" && Number.isFinite(rawNatural) && rawNatural > 0
			? Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.ceil(rawNatural))
			: DEFAULT_LIBRARY_COLUMN_WIDTH;
		const baseWidth = clampLibraryColumnWidth(Math.min(MAX_AUTO_LIBRARY_COLUMN_WIDTH, naturalWidth));
		const maxExpandedWidth = clampLibraryColumnWidth(Math.min(MAX_AUTO_EXPAND_LIBRARY_COLUMN_WIDTH, naturalWidth));
		desiredExpand.push(Math.max(0, maxExpandedWidth - baseWidth));
		return baseWidth;
	});

	if (typeof containerWidth === "number" && Number.isFinite(containerWidth) && containerWidth > 0 && widths.length > 0) {
		const targetTotal = Math.floor(containerWidth);
		const currentTotal = widths.reduce((sum, width) => sum + width, 0);
		const extraSpace = targetTotal - currentTotal;
		const totalDesired = desiredExpand.reduce((sum, want) => sum + want, 0);

		// Pass 1: prioritize clipped auto columns up to their natural content width.
		if (extraSpace > 0 && totalDesired > 0) {
			const budget = Math.min(extraSpace, totalDesired);
			let remaining = budget;
			desiredExpand.forEach((want, index) => {
				if (want <= 0 || remaining <= 0) return;
				const share = Math.min(want, remaining, Math.floor((budget * want) / totalDesired));
				widths[index] = clampLibraryColumnWidth(widths[index] + share);
				remaining -= share;
			});
			for (let index = 0; index < desiredExpand.length && remaining > 0; index++) {
				if (desiredExpand[index] <= 0) continue;
				const maxAllowed = clampLibraryColumnWidth(Math.min(MAX_AUTO_EXPAND_LIBRARY_COLUMN_WIDTH, Math.ceil(naturalWidths?.[index] || DEFAULT_LIBRARY_COLUMN_WIDTH)));
				const headroom = Math.max(0, maxAllowed - widths[index]);
				if (headroom > 0) {
					const extra = Math.min(headroom, remaining);
					widths[index] = clampLibraryColumnWidth(widths[index] + extra);
					remaining -= extra;
				}
			}
		}

		// Pass 2: fill any remaining container width so there is never an empty gap on the right.
		const totalAfterPass1 = widths.reduce((sum, width) => sum + width, 0);
		const remainingGap = targetTotal - totalAfterPass1;
		if (remainingGap > 0) {
			const allIndices = widths.map((_, index) => index);
			distributeExtraPixels(widths, remainingGap, autoIndices.length > 0 ? autoIndices : allIndices);
		}
	}

	const totalWidth = widths.reduce((sum, width) => sum + width, 0);
	return { hasCustomWidths, widths, totalWidth };
}

export function resizeLibraryColumnWidths(
	baseWidths: number[],
	columnIndex: number,
	targetWidth: number,
	containerWidth?: number,
): number[] {
	if (baseWidths.length === 0 || columnIndex < 0 || columnIndex >= baseWidths.length) {
		return baseWidths.slice();
	}
	const nextWidths = baseWidths.map(width => Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.round(width)));
	nextWidths[columnIndex] = clampLibraryColumnWidth(targetWidth);

	if (typeof containerWidth === "number" && Number.isFinite(containerWidth) && containerWidth > 0) {
		const targetTotal = Math.floor(containerWidth);
		const sum = nextWidths.reduce((total, width) => total + width, 0);
		const deficit = targetTotal - sum;
		if (deficit > 0) {
			if (columnIndex < nextWidths.length - 1) {
				const rightIndices: number[] = [];
				for (let index = columnIndex + 1; index < nextWidths.length; index++) {
					rightIndices.push(index);
				}
				distributeExtraPixels(nextWidths, deficit, rightIndices);
			} else if (nextWidths.length > 1) {
				const leftIndices: number[] = [];
				for (let index = 0; index < columnIndex; index++) {
					leftIndices.push(index);
				}
				distributeExtraPixels(nextWidths, deficit, leftIndices);
			} else {
				nextWidths[0] += deficit;
			}
		}
	}

	return nextWidths;
}

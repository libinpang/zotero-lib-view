import { noteNameFields } from "./note-names";
import { DebugLog } from "./debug-log";
import { parseBibData, isRecord, createAnnotationElements, resolveCitationKey } from "./bib-data";
import { copyExternalImage, openExternalPdf } from "./desktop-files";
import {
	buildLibraryFilterOptions,
	clearLibraryFilterChip,
	createDefaultLibraryFilterState,
	FILTER_NONE_VALUE,
	filterLibraryEntries,
	getActiveLibraryFilterChips,
	type AddedRangeFilter,
	type LibraryFilterOption,
	type LibraryFilterState,
	type TriStateFilter,
} from "./library-filter";
import {
	clampLibraryColumnWidth,
	estimateLibraryColumnWidths,
	MAX_LIBRARY_COLUMN_WIDTH,
	MIN_LIBRARY_COLUMN_WIDTH,
	renderLibraryTableMarkdown,
	resizeLibraryColumnWidths,
	resolveLibraryColumnWidths,
	resolveLibraryTableOutputPath,
	sanitizeLibraryColumnWidths,
} from "./library-table";
import { loadNodeFs, loadNodePath } from "./node-builtins";
import {
	detectZoteroBaseAttachmentPath,
	executePdfSyncPlan,
	findExistingVaultPdfForReference,
	getPdfAttachments,
	inspectPdfAttachmentsForReferences,
} from "./pdf-sync";
import { PdfSyncModal, type PdfSyncModalOptions } from "./pdf-sync-modal";
import { desktopNodeHttpGet, fetchZoteroLocalApiBibData, normalizeLocalApiBaseUrl, type LocalApiHttpGet } from "./sources/zotero-local-api";
import { loadOptionalBbtCitationKeys, readZoteroSqliteBibData, resolveSqliteDatabasePaths } from "./sources/zotero-sqlite";
import ColorClassifier, { Palette, AlgorithmTypes } from "color-classifier"
import { Plugin, Notice, Platform, normalizePath, ItemView, MarkdownView, setIcon, requestUrl, TFile, TAbstractFile, WorkspaceLeaf } from "obsidian";
import TurndownService from 'turndown';
import {
	DEFAULT_SETTINGS,
	DEFAULT_ZOTERO_LOCAL_API_URL,
	templateAdmonition,
	templatePlain,
	templateProperties,
	ZOTERO_LIBRARY_VIEW_TYPE,
	ZOTERO_LIBRARY_HEADER_BUTTON_ID,
	BUILT_IN_LIBRARY_COLUMNS,
	EXCLUDED_DYNAMIC_LIBRARY_FIELDS,
} from "./constants";

//Import modals from /modal.ts
import { ReferenceSuggestModal, UpdateLibraryModal } from "./modal";

//Import settings from /settings.ts
import { SettingTab } from "./settings";
import {
	AnnotationElements,
	ZoteroLibrarySettings,
	Reference,
	Collection,
	Creator,
	LibraryEntry,
	BibData,
} from "./types";

import {
	createAuthorKey,
	escapeRegExp,
	attachmentTemplateFields,
	createCreatorList,
	createNoteTitle,
	makeWiki,
	makeQuotes,
	removeQuoteFromEnd,
	removeQuoteFromStart,
	replaceAllTemplates,
	replaceMissingFields,
	replaceTagList,
	replaceTemplate,
	makeTags,
	createCreatorAllList,
	createAuthorKeyInitials,
	createAuthorKeyFullName,
	parseCiteKeyFromNoteName,
	vaultRelativePath,
	decodeLegacyEscapes,
} from "./utils";

const BUILT_IN_LIBRARY_FIELD_MAP: Record<string, string> = {
	"Obsidian Notes": "Obsidian Notes",
	"citationKey": "citationKey",
	"Year": "date",
	"Type": "itemType",
	"Title": "title",
	"Authors": "creators",
	"Publication": "publicationTitle",
	"Tags": "tags",
	"Collections": "collections",
	"Parent Collections": "parentCollections",
	"Added": "dateAdded",
	"Action": "Actions",
	"Actions": "Actions",
};

const LEGACY_LIBRARY_COLUMN_MAP: Record<string, string> = {
	"citationKey|Obsidian Notes": "Obsidian Notes",
	"date|Year": "Year",
	"itemType|Type": "Type",
	"title|Title": "Title",
	"creators|Authors": "Authors",
	"publicationTitle|Publication": "Publication",
	"tags|Tags": "Tags",
	"dateAdded|Added": "Added",
};

function hasSelectedTextIn(element: Node): boolean {
	const win = element.ownerDocument?.defaultView ?? (typeof window !== "undefined" ? window : null);
	const selection = win?.getSelection?.();
	if (!selection || selection.isCollapsed || selection.toString().length === 0) {
		return false;
	}
	return typeof selection.containsNode === "function" ? selection.containsNode(element, true) : true;
}

let nextLibraryFilterPopoverId = 0;

export class ZoteroLibraryView extends ItemView {
	private searchQuery = "";
	private filterState: LibraryFilterState = createDefaultLibraryFilterState();
	plugin: ZoteroLibraryPlugin;
	sortColumn: string;
	sortDirection: "asc" | "desc";
	activeResizeCleanup: (() => void) | null;
	activeFilterPopoverCleanup: (() => void) | null;
	resizeObserver: ResizeObserver | null;
	syncColumnWidthsFn: (() => void) | null;

	constructor(leaf: WorkspaceLeaf, plugin: ZoteroLibraryPlugin) {
		super(leaf);
		this.plugin = plugin;
		this.sortColumn = this.plugin.normalizeLibraryColumn(this.plugin.settings.libraryViewSortColumn || "Added");
		this.sortDirection = this.plugin.settings.libraryViewSortDirection || "desc";
		this.activeResizeCleanup = null;
		this.activeFilterPopoverCleanup = null;
		this.resizeObserver = null;
		this.syncColumnWidthsFn = null;
	}

	getViewType() {
		return ZOTERO_LIBRARY_VIEW_TYPE;
	}

	getDisplayText() {
		return "Zotero Library";
	}

	getIcon() {
		return "library";
	}

	async onOpen() {
		await this.renderLibrary();
	}

	async onClose() {
		this.cleanupActiveResize();
		this.cleanupFilterPopover();
		this.cleanupResizeObserver();
		this.syncColumnWidthsFn = null;
	}

	cleanupActiveResize() {
		if (this.activeResizeCleanup != null) {
			const cleanup = this.activeResizeCleanup;
			this.activeResizeCleanup = null;
			cleanup();
		}
	}

	cleanupFilterPopover() {
		if (this.activeFilterPopoverCleanup != null) {
			const cleanup = this.activeFilterPopoverCleanup;
			this.activeFilterPopoverCleanup = null;
			cleanup();
		}
	}

	cleanupResizeObserver() {
		if (this.resizeObserver != null) {
			this.resizeObserver.disconnect();
			this.resizeObserver = null;
		}
	}

	syncColumnWidths() {
		if (this.syncColumnWidthsFn != null) {
			this.syncColumnWidthsFn();
		}
	}

	async renderLibrary() {
		this.cleanupActiveResize();
		this.cleanupFilterPopover();
		this.cleanupResizeObserver();
		this.syncColumnWidthsFn = null;

		const container = this.contentEl;
		container.empty();
		container.addClass("zotero-lib-view");

		const header = container.createDiv({ cls: "zotero-library-header" });
		const identity = header.createDiv({ cls: "zotero-library-identity" });
		setIcon(identity.createSpan({ cls: "zotero-library-logo" }), "library");
		const titleWrap = identity.createDiv({ cls: "zotero-library-title-wrap" });
		titleWrap.createEl("h2", { text: "Zotero Library" });
		const source = this.plugin.getDataSourceLabel();
		titleWrap.createEl("p", { text: source, attr: { title: source } });

		const status = container.createDiv({ cls: "zotero-library-empty", text: "Loading library…", attr: { role: "status" } });
		const data = await this.plugin.loadBibData(true);
		if (!container.contains(status)) return;
		if (data == null) {
			status.setText(this.plugin.getDataSourceMissingMessage());
			return;
		}
		status.remove();

		const entries = this.plugin.buildLibraryEntries(data);
		const filterOptions = buildLibraryFilterOptions(entries);
		const toolbar = header.createDiv({ cls: "zotero-library-toolbar" });
		const searchGroup = toolbar.createDiv({ cls: "zotero-library-search-group" });
		const search = searchGroup.createDiv({ cls: "zotero-library-search" });
		setIcon(search.createSpan(), "search");
		const searchInput = search.createEl("input", {
			type: "search",
			placeholder: "Search cite key, title, authors, tags…",
			attr: { "aria-label": "Search library" },
		});
		searchInput.value = this.searchQuery;

		const filterPopoverId = `zlv-filter-popover-${++nextLibraryFilterPopoverId}`;
		const filterButton = searchGroup.createEl("button", {
			cls: "zotero-library-filter-button",
			attr: {
				type: "button",
				"aria-label": "Filter library",
				"aria-expanded": "false",
				"aria-controls": filterPopoverId,
			},
		});
		setIcon(filterButton.createSpan({ cls: "zotero-library-filter-icon", attr: { "aria-hidden": "true" } }), "filter");
		filterButton.createSpan({ cls: "zotero-library-filter-label", text: "Filter" });
		const filterBadge = filterButton.createSpan({ cls: "zotero-library-filter-badge" });
		filterBadge.hidden = true;

		const resultCount = searchGroup.createSpan({ cls: "zotero-library-count", attr: { role: "status" } });
		const controls = toolbar.createDiv({ cls: "zotero-library-controls" });
		const resetWidthsButton = controls.createEl("button", {
			text: "Reset Widths",
			attr: { type: "button" },
		});
		setIcon(resetWidthsButton.createSpan({ attr: { "aria-hidden": "true" } }), "columns-3");
		resetWidthsButton.setAttr("aria-label", "Reset all Library View column widths to default");
		resetWidthsButton.hidden = true;

		const refreshButton = controls.createEl("button", {
			text: "Refresh",
			attr: { type: "button" },
		});
		setIcon(refreshButton.createSpan({ attr: { "aria-hidden": "true" } }), "refresh-cw");
		refreshButton.setAttr("aria-label", "Reload library from the configured Zotero data source");
		refreshButton.addEventListener("click", () => {
			this.plugin.runTask(this.renderLibrary());
		});

		let currentFilteredEntries: LibraryEntry[] = entries.slice();

		const syncPdfsButton = controls.createEl("button", {
			text: "Sync PDFs",
			attr: { type: "button" },
		});
		setIcon(syncPdfsButton.createSpan({ attr: { "aria-hidden": "true" } }), "file-down");
		syncPdfsButton.setAttr("aria-label", "Check consistency and copy Zotero PDF attachments to Vault");
		syncPdfsButton.addEventListener("click", () => {
			const isFiltered = currentFilteredEntries.length !== entries.length;
			this.plugin.openPdfSyncModal({
				references: currentFilteredEntries.map(entry => entry.rawEntry),
				scopeLabel: isFiltered
					? `${currentFilteredEntries.length} filtered references`
					: `${entries.length} library references`,
			});
		});

		const exportTableButton = controls.createEl("button", {
			text: "Export Table",
			cls: "mod-cta",
			attr: { type: "button" },
		});
		setIcon(exportTableButton.createSpan({ attr: { "aria-hidden": "true" } }), "download");
		exportTableButton.setAttr("aria-label", "Export Library View as a Markdown table");
		exportTableButton.addEventListener("click", () => {
			this.plugin.runTask(this.plugin.exportLibraryTable(false));
		});

		const filterPopover = container.createDiv({
			cls: "zotero-library-filter-popover",
			attr: {
				id: filterPopoverId,
				role: "region",
				"aria-label": "Library filters",
			},
		});

		const supportsNativePopover =
			typeof HTMLElement !== "undefined" &&
			Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover") &&
			typeof filterPopover.showPopover === "function";

		const positionFilterPopoverFallback = () => {
			const ownerWin = filterPopover.ownerDocument?.defaultView ?? (typeof window !== "undefined" ? window : null);
			if (!ownerWin || typeof filterButton.getBoundingClientRect !== "function" || typeof filterPopover.getBoundingClientRect !== "function") {
				return;
			}
			const triggerRect = filterButton.getBoundingClientRect();
			const popoverRect = filterPopover.getBoundingClientRect();
			const viewportWidth = ownerWin.innerWidth || 0;
			const viewportHeight = ownerWin.innerHeight || 0;
			if (viewportWidth <= 0 || viewportHeight <= 0) return;

			const gap = 6;
			const fitsBelow = triggerRect.bottom + gap + popoverRect.height <= viewportHeight - 8;
			const top = fitsBelow
				? triggerRect.bottom + gap
				: Math.max(8, triggerRect.top - gap - popoverRect.height);
			const left = Math.max(8, Math.min(triggerRect.right - popoverRect.width, viewportWidth - popoverRect.width - 8));
			filterPopover.style.top = `${Math.round(top)}px`;
			filterPopover.style.left = `${Math.round(left)}px`;
		};

		const filterHeader = filterPopover.createDiv({ cls: "zotero-library-filter-header" });
		filterHeader.createSpan({ cls: "zotero-library-filter-title", text: "Filters" });
		const filterHeaderActions = filterHeader.createDiv({ cls: "zotero-library-filter-header-actions" });
		const resetFiltersButton = filterHeaderActions.createEl("button", {
			cls: "zotero-library-filter-reset",
			text: "Reset",
			attr: { type: "button" },
		});
		const closeFilterButton = filterHeaderActions.createEl("button", {
			cls: "zotero-library-filter-close",
			attr: {
				type: "button",
				"aria-label": "Close filters",
			},
		});
		setIcon(closeFilterButton.createSpan({ attr: { "aria-hidden": "true" } }), "x");

		if (supportsNativePopover) {
			filterPopover.setAttr("popover", "auto");
			filterButton.setAttr("popovertarget", filterPopoverId);
			closeFilterButton.setAttr("popovertarget", filterPopoverId);
			closeFilterButton.setAttr("popovertargetaction", "hide");
			const supportsAnchorPosition =
				typeof CSS !== "undefined" &&
				typeof CSS.supports === "function" &&
				CSS.supports("position-area", "block-end");

			const onToggle = (event: Event) => {
				const newState = (event as Event & { newState?: string }).newState;
				const isOpen = newState === "open";
				filterButton.setAttr("aria-expanded", isOpen ? "true" : "false");
				if (isOpen && !supportsAnchorPosition) {
					positionFilterPopoverFallback();
				}
			};
			filterPopover.addEventListener("toggle", onToggle);
			this.activeFilterPopoverCleanup = () => {
				filterPopover.removeEventListener("toggle", onToggle);
			};
		} else {
			filterPopover.hidden = true;
			const setFallbackOpen = (open: boolean) => {
				filterPopover.hidden = !open;
				filterButton.setAttr("aria-expanded", open ? "true" : "false");
				if (open) {
					positionFilterPopoverFallback();
				}
			};
			filterButton.addEventListener("click", (event) => {
				event.stopPropagation?.();
				setFallbackOpen(filterPopover.hidden);
			});
			closeFilterButton.addEventListener("click", () => {
				setFallbackOpen(false);
			});
			const ownerDoc = filterPopover.ownerDocument;
			if (ownerDoc && typeof ownerDoc.addEventListener === "function") {
				const onDocumentClick = (event: MouseEvent) => {
					if (filterPopover.hidden) return;
					const target = event.target as Node | null;
					if (target && (filterPopover.contains(target) || filterButton.contains(target))) return;
					setFallbackOpen(false);
				};
				const onDocumentKeyDown = (event: KeyboardEvent) => {
					if (!filterPopover.hidden && event.key === "Escape") {
						setFallbackOpen(false);
						filterButton.focus?.();
					}
				};
				ownerDoc.addEventListener("click", onDocumentClick);
				ownerDoc.addEventListener("keydown", onDocumentKeyDown);
				this.activeFilterPopoverCleanup = () => {
					ownerDoc.removeEventListener("click", onDocumentClick);
					ownerDoc.removeEventListener("keydown", onDocumentKeyDown);
				};
			}
		}

		const populateSelect = (
			selectEl: HTMLSelectElement,
			allLabel: string,
			optionsList: LibraryFilterOption[],
			currentValue: string,
			noneOption?: { label: string; count: number },
		) => {
			selectEl.empty();
			selectEl.createEl("option", { text: allLabel, attr: { value: "" } });
			if (noneOption && (noneOption.count > 0 || currentValue === FILTER_NONE_VALUE)) {
				selectEl.createEl("option", {
					text: `${noneOption.label} (${noneOption.count})`,
					attr: { value: FILTER_NONE_VALUE },
				});
			}
			const seen = new Set<string>(["", FILTER_NONE_VALUE]);
			optionsList.forEach(opt => {
				seen.add(opt.value);
				selectEl.createEl("option", {
					text: `${opt.label} (${opt.count})`,
					attr: { value: opt.value },
				});
			});
			if (currentValue !== "" && !seen.has(currentValue)) {
				selectEl.createEl("option", {
					text: `${currentValue} (0)`,
					attr: { value: currentValue },
				});
			}
			selectEl.value = currentValue;
		};

		const filterGrid = filterPopover.createDiv({ cls: "zotero-library-filter-grid" });
		const createSelectField = (labelText: string, fieldName: string) => {
			const fieldEl = filterGrid.createDiv({ cls: "zotero-library-filter-field" });
			const inputId = `${filterPopoverId}-${fieldName}`;
			fieldEl.createEl("label", { text: labelText, attr: { for: inputId } });
			const selectEl = fieldEl.createEl("select", { attr: { id: inputId, "data-filter-field": fieldName } });
			return selectEl;
		};

		const collectionSelect = createSelectField("Collection", "collection");
		populateSelect(
			collectionSelect,
			"All collections",
			filterOptions.collections,
			this.filterState.collection,
			{ label: "Uncollected", count: filterOptions.uncollectedCount },
		);

		const tagSelect = createSelectField("Tag", "tag");
		populateSelect(
			tagSelect,
			"All tags",
			filterOptions.tags,
			this.filterState.tag,
			{ label: "Untagged", count: filterOptions.untaggedCount },
		);

		const typeSelect = createSelectField("Type", "itemType");
		populateSelect(typeSelect, "All types", filterOptions.itemTypes, this.filterState.itemType);

		const publicationSelect = createSelectField("Publication", "publication");
		populateSelect(
			publicationSelect,
			"All publications",
			filterOptions.publications,
			this.filterState.publication,
			{ label: "No publication", count: filterOptions.noPublicationCount },
		);

		const yearField = filterGrid.createDiv({ cls: "zotero-library-filter-field zotero-library-filter-field-year" });
		yearField.createEl("label", { text: "Year", attr: { for: `${filterPopoverId}-yearFrom` } });
		const yearRow = yearField.createDiv({ cls: "zotero-library-filter-year-row" });
		const yearFromSelect = yearRow.createEl("select", {
			attr: { id: `${filterPopoverId}-yearFrom`, "aria-label": "Year from", "data-filter-field": "yearFrom" },
		});
		yearRow.createSpan({ cls: "zotero-library-filter-year-sep", text: "–", attr: { "aria-hidden": "true" } });
		const yearToSelect = yearRow.createEl("select", {
			attr: { id: `${filterPopoverId}-yearTo`, "aria-label": "Year to", "data-filter-field": "yearTo" },
		});
		const populateYearSelect = (selectEl: HTMLSelectElement, placeholder: string, currentValue: string) => {
			selectEl.empty();
			selectEl.createEl("option", { text: placeholder, attr: { value: "" } });
			const seen = new Set<string>([""]);
			filterOptions.years.forEach(year => {
				seen.add(year);
				selectEl.createEl("option", { text: year, attr: { value: year } });
			});
			if (currentValue !== "" && !seen.has(currentValue)) {
				selectEl.createEl("option", { text: currentValue, attr: { value: currentValue } });
			}
			selectEl.value = currentValue;
		};
		populateYearSelect(yearFromSelect, "From", this.filterState.yearFrom);
		populateYearSelect(yearToSelect, "To", this.filterState.yearTo);

		const addedSelect = createSelectField("Added", "addedRange");
		[
			["", "Anytime"],
			["7d", "Last 7 days"],
			["30d", "Last 30 days"],
			["90d", "Last 90 days"],
			["365d", "Last year"],
		].forEach(([value, label]) => {
			addedSelect.createEl("option", { text: label, attr: { value } });
		});
		addedSelect.value = this.filterState.addedRange;

		const authorField = filterGrid.createDiv({ cls: "zotero-library-filter-field zotero-library-filter-field-wide" });
		const authorInputId = `${filterPopoverId}-author`;
		authorField.createEl("label", { text: "Author", attr: { for: authorInputId } });
		const authorInput = authorField.createEl("input", {
			type: "search",
			placeholder: "Filter by author name…",
			attr: { id: authorInputId, "data-filter-field": "author" },
		});
		authorInput.value = this.filterState.author;

		const paramsSection = filterPopover.createDiv({ cls: "zotero-library-filter-params" });
		const triStateControls: Array<{
			key: "hasNote" | "hasPdf" | "hasZoteroNotes" | "hasDoi";
			buttons: Array<{ value: TriStateFilter; el: HTMLButtonElement }>;
		}> = [];

		const triStateDefs: Array<{ key: "hasNote" | "hasPdf" | "hasZoteroNotes" | "hasDoi"; label: string }> = [
			{ key: "hasNote", label: "Obsidian Note" },
			{ key: "hasPdf", label: "PDF" },
			{ key: "hasZoteroNotes", label: "Zotero Notes" },
			{ key: "hasDoi", label: "DOI" },
		];

		triStateDefs.forEach(({ key, label }) => {
			const rowEl = paramsSection.createDiv({ cls: "zotero-library-filter-param" });
			rowEl.createSpan({ cls: "zotero-library-filter-param-label", text: label });
			const groupEl = rowEl.createDiv({
				cls: "zotero-library-filter-segmented",
				attr: { role: "group", "aria-label": `${label} filter` },
			});
			const buttons: Array<{ value: TriStateFilter; el: HTMLButtonElement }> = [];
			([
				["any", "Any"],
				["yes", "Has"],
				["no", "None"],
			] as Array<[TriStateFilter, string]>).forEach(([value, text]) => {
				const btn = groupEl.createEl("button", {
					text,
					attr: {
						type: "button",
						"aria-pressed": this.filterState[key] === value ? "true" : "false",
						"data-filter-param": key,
						"data-filter-value": value,
					},
				});
				buttons.push({ value, el: btn });
			});
			triStateControls.push({ key, buttons });
		});

		const activeFiltersBar = container.createDiv({
			cls: "zotero-library-active-filters",
			attr: { role: "region", "aria-label": "Active filters" },
		});
		activeFiltersBar.hidden = true;

		const stats = container.createDiv({ cls: "zotero-library-stats" });
		const years = entries.map(entry => Number(entry.year)).filter(year => Number.isFinite(year) && year > 0);
		const tags = [...new Set(entries.flatMap(entry => entry.tagsArray))];
		const publications = [...new Set(entries.map(entry => entry.publication).filter(value => value !== ""))];
		const yearSummary = years.length > 0 ? `${Math.min(...years)}–${Math.max(...years)}` : "N/A";

		[
			["References", "book-open", String(entries.length)],
			["Years", "calendar-days", yearSummary],
			["Tags", "tags", String(tags.length)],
			["Publications", "newspaper", String(publications.length)],
		].forEach(([label, icon, value]) => {
			const statCard = stats.createDiv({ cls: "zotero-library-stat" });
			setIcon(statCard.createSpan({ cls: "zotero-library-stat-icon" }), icon);
			statCard.createDiv({ cls: "zotero-library-stat-label", text: label });
			statCard.createDiv({ cls: "zotero-library-stat-value", text: value });
		});

		const empty = container.createDiv({ cls: "zotero-library-empty" });

		const tableWrap = container.createDiv({ cls: "zotero-library-table-wrap" });
		tableWrap.setAttr("role", "region");
		tableWrap.setAttr("aria-label", "Zotero Library table");
		tableWrap.setAttr("tabindex", "0");

		const table = tableWrap.createEl("table", { cls: "zotero-library-table" });
		const colgroup = table.createEl("colgroup");
		const thead = table.createTHead();
		const headRow = thead.insertRow();

		const visibleColumns = this.plugin.getLibraryViewColumns();
		const normalizedColumns = visibleColumns.map(columnString => this.plugin.normalizeLibraryColumn(columnString));
		const sortIndicators: Record<string, HTMLElement> = {};
		const sortHeaders: Record<string, HTMLTableCellElement> = {};
		const colEls: HTMLTableColElement[] = [];
		const headerCells: HTMLTableCellElement[] = [];
		const resizerEls: HTMLElement[] = [];
		let naturalWidths: number[] = estimateLibraryColumnWidths(
			entries,
			visibleColumns,
			column => this.plugin.normalizeLibraryColumn(column),
			column => this.plugin.resolveLibraryColumnField(column),
		);
		let hasDomMeasurement = false;
		let currentWidths: number[] = [];

		const applyWidthState = (widths: number[]) => {
			currentWidths = widths.map(width => Math.max(MIN_LIBRARY_COLUMN_WIDTH, Math.round(width)));
			table.addClass("zotero-library-table-resized");
			let totalWidth = 0;
			currentWidths.forEach((width, index) => {
				colEls[index].style.width = `${width}px`;
				resizerEls[index]?.setAttr("aria-valuenow", String(width));
				totalWidth += width;
			});
			const containerWidth = tableWrap.clientWidth;
			table.style.width = containerWidth > 0 && totalWidth <= containerWidth ? "100%" : `${totalWidth}px`;
		};

		const measureNaturalWidthsFromDom = (): boolean => {
			if (tableWrap.clientWidth <= 0 || headerCells.length === 0) return false;
			table.removeClass("zotero-library-table-resized");
			table.style.width = "";
			colEls.forEach(colEl => {
				colEl.style.width = "";
			});
			table.addClass("zotero-library-table-measuring");
			const measured = headerCells.map(cell => Math.ceil(cell.getBoundingClientRect().width) + 2);
			table.removeClass("zotero-library-table-measuring");
			if (!measured.some(width => width > 2)) {
				return false;
			}
			naturalWidths = measured.map((width, index) => (width > 2 ? width : naturalWidths[index]));
			hasDomMeasurement = true;
			return true;
		};

		const applySavedColumnWidths = () => {
			const containerWidth = tableWrap.clientWidth > 0 ? tableWrap.clientWidth : undefined;
			const resolved = resolveLibraryColumnWidths(
				visibleColumns,
				this.plugin.settings.libraryViewColumnWidths,
				column => this.plugin.normalizeLibraryColumn(column),
				naturalWidths,
				containerWidth,
			);
			applyWidthState(resolved.widths);
			resetWidthsButton.hidden = !resolved.hasCustomWidths;
		};

		this.syncColumnWidthsFn = applySavedColumnWidths;

		const applyColumnResizeLive = (baseWidths: number[], index: number, targetWidth: number) => {
			const containerWidth = tableWrap.clientWidth > 0 ? tableWrap.clientWidth : undefined;
			const nextWidths = resizeLibraryColumnWidths(baseWidths, index, targetWidth, containerWidth);
			applyWidthState(nextWidths);
			return nextWidths[index];
		};

		const persistColumnWidths = () => {
			const nextWidths = sanitizeLibraryColumnWidths(
				this.plugin.settings.libraryViewColumnWidths,
				column => this.plugin.normalizeLibraryColumn(column),
			);
			// Persist the actual layout, including neighbours affected by this drag.
			// The final column always takes the remaining space.
			currentWidths.slice(0, -1).forEach((currentWidth, columnIndex) => {
				nextWidths[normalizedColumns[columnIndex]] = clampLibraryColumnWidth(currentWidth);
			});
			this.plugin.settings.libraryViewColumnWidths = nextWidths;
			resetWidthsButton.hidden = false;
			this.plugin.runTask(this.plugin.saveSettings());
			this.plugin.syncLibraryViewColumnWidths(this);
		};

		const resetSingleColumnWidth = (index: number) => {
			const nextWidths = sanitizeLibraryColumnWidths(
				this.plugin.settings.libraryViewColumnWidths,
				column => this.plugin.normalizeLibraryColumn(column),
			);
			delete nextWidths[normalizedColumns[index]];
			this.plugin.settings.libraryViewColumnWidths = nextWidths;
			this.plugin.runTask(this.plugin.saveSettings());
			applySavedColumnWidths();
			this.plugin.syncLibraryViewColumnWidths(this);
		};

		resetWidthsButton.addEventListener("click", () => {
			this.cleanupActiveResize();
			this.plugin.settings.libraryViewColumnWidths = {};
			this.plugin.runTask(this.plugin.saveSettings());
			applySavedColumnWidths();
			this.plugin.syncLibraryViewColumnWidths(this);
		});

		const updateSortIndicators = () => {
			Object.entries(sortIndicators).forEach(([column, indicator]) => {
				const isSorted = this.sortColumn === column;
				indicator.setText(isSorted ? (this.sortDirection === "asc" ? "↑" : "↓") : "");
				const headerCell = sortHeaders[column];
				if (headerCell) {
					if (isSorted) {
						headerCell.setAttr("aria-sort", this.sortDirection === "asc" ? "ascending" : "descending");
					} else {
						headerCell.removeAttribute("aria-sort");
					}
				}
			});
		};

		visibleColumns.forEach((columnString, index) => {
			const normalizedColumn = normalizedColumns[index];
			const parts = normalizedColumn.split("|");
			const label = parts[0];

			const colEl = colgroup.createEl("col");
			colEls.push(colEl);

			const th = headRow.createEl("th", { cls: "zotero-library-sortable" });
			th.setAttr("scope", "col");
			headerCells.push(th);
			sortHeaders[normalizedColumn] = th;

			const sortButton = th.createEl("button", {
				cls: "zotero-library-sort-button",
				attr: {
					type: "button",
					"aria-description": "Sortable",
				},
			});
			sortButton.createSpan({ cls: "zotero-library-sort-text", text: label });
			const indicator = sortButton.createSpan({
				cls: "zotero-library-sort-indicator",
				text: this.sortColumn === normalizedColumn ? (this.sortDirection === "asc" ? "↑" : "↓") : "",
				attr: { "aria-hidden": "true" },
			});
			sortIndicators[normalizedColumn] = indicator;

			const sortHandler = () => {
				if (this.sortColumn === normalizedColumn) {
					this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
				} else {
					this.sortColumn = normalizedColumn;
					this.sortDirection = this.plugin.resolveLibraryColumnField(normalizedColumn) === "dateAdded" ? "desc" : "asc";
				}
				this.plugin.settings.libraryViewSortColumn = this.sortColumn;
				this.plugin.settings.libraryViewSortDirection = this.sortDirection;
				this.plugin.runTask(this.plugin.saveSettings());
				if (this.plugin.settings.autoExportLibraryTable === true) {
					this.plugin.scheduleLibraryTableExport();
				}
				updateSortIndicators();
				renderRows(searchInput.value);
			};

			sortButton.addEventListener("click", sortHandler);
			if (index === visibleColumns.length - 1) return;

			const resizer = th.createDiv({
				cls: "zotero-library-col-resizer",
				attr: {
					role: "separator",
					"aria-orientation": "vertical",
					tabindex: "0",
					"aria-label": `Resize ${label} column`,
					"aria-valuemin": String(MIN_LIBRARY_COLUMN_WIDTH),
					"aria-valuemax": String(MAX_LIBRARY_COLUMN_WIDTH),
					title: "Drag to resize column. Double-click to reset width.",
				},
			});
			resizerEls.push(resizer);

			resizer.addEventListener("click", (event) => {
				event.stopPropagation();
			});

			resizer.addEventListener("dblclick", (event) => {
				event.preventDefault();
				event.stopPropagation();
				resetSingleColumnWidth(index);
			});

			resizer.addEventListener("keydown", (event) => {
				if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
					event.preventDefault();
					event.stopPropagation();
					const step = event.shiftKey ? 48 : 16;
					const delta = event.key === "ArrowLeft" ? -step : step;
					applyColumnResizeLive(currentWidths.slice(), index, currentWidths[index] + delta);
					persistColumnWidths();
				} else if (event.key === "Home" || event.key === "Backspace" || event.key === "Delete") {
					event.preventDefault();
					event.stopPropagation();
					resetSingleColumnWidth(index);
				}
			});

			resizer.addEventListener("pointerdown", (event) => {
				if (event.pointerType === "mouse" && event.button !== 0) return;
				event.preventDefault();
				event.stopPropagation();

				this.cleanupActiveResize();

				const startX = event.clientX;
				const startWidths = currentWidths.slice();
				const startWidth = startWidths[index];
				let pendingWidth = startWidth;
				let rafId: number | null = null;
				let didMove = false;
				const pointerId = event.pointerId;
				const ownerDoc = th.ownerDocument;
				const ownerWin = ownerDoc.defaultView || window;

				resizer.addClass("is-resizing");
				th.addClass("is-resizing");
				tableWrap.addClass("is-resizing");
				ownerDoc.body.addClass("zotero-library-col-resizing");

				try {
					resizer.setPointerCapture(pointerId);
				} catch {
					// Pointer capture is optional when window listeners handle dragging.
				}

				const onPointerMove = (moveEvent: PointerEvent) => {
					const delta = moveEvent.clientX - startX;
					if (Math.abs(delta) >= 1) {
						didMove = true;
					}
					pendingWidth = clampLibraryColumnWidth(startWidth + delta);
					if (rafId === null) {
						rafId = ownerWin.requestAnimationFrame(() => {
							rafId = null;
							applyColumnResizeLive(startWidths, index, pendingWidth);
						});
					}
				};

				const finishCleanup = () => {
					if (rafId !== null) {
						ownerWin.cancelAnimationFrame(rafId);
						rafId = null;
					}
					ownerWin.removeEventListener("pointermove", onPointerMove);
					ownerWin.removeEventListener("pointerup", onPointerUp);
					ownerWin.removeEventListener("pointercancel", onPointerCancel);
					resizer.removeClass("is-resizing");
					th.removeClass("is-resizing");
					tableWrap.removeClass("is-resizing");
					ownerDoc.body.removeClass("zotero-library-col-resizing");
					try {
						if (resizer.hasPointerCapture(pointerId)) {
							resizer.releasePointerCapture(pointerId);
						}
					} catch {
						// Ignore release errors if pointer capture was already dropped.
					}
					this.activeResizeCleanup = null;
				};

				const onPointerUp = () => {
					finishCleanup();
					const finalWidth = applyColumnResizeLive(startWidths, index, pendingWidth);
					if (didMove || finalWidth !== startWidth) {
						persistColumnWidths();
					}
				};

				const onPointerCancel = () => {
					finishCleanup();
					applyWidthState(startWidths);
				};

				this.activeResizeCleanup = finishCleanup;
				ownerWin.addEventListener("pointermove", onPointerMove);
				ownerWin.addEventListener("pointerup", onPointerUp);
				ownerWin.addEventListener("pointercancel", onPointerCancel);
			});
		});

		const tbody = table.createTBody();
		const openEntryPdf = (entry: LibraryEntry) => {
			this.plugin.runTask(this.plugin.openLibraryPdf(entry));
		};

		const syncFilterUi = () => {
			collectionSelect.value = this.filterState.collection;
			tagSelect.value = this.filterState.tag;
			typeSelect.value = this.filterState.itemType;
			publicationSelect.value = this.filterState.publication;
			yearFromSelect.value = this.filterState.yearFrom;
			yearToSelect.value = this.filterState.yearTo;
			addedSelect.value = this.filterState.addedRange;
			if (authorInput.value !== this.filterState.author) {
				authorInput.value = this.filterState.author;
			}
			triStateControls.forEach(({ key, buttons }) => {
				buttons.forEach(({ value, el }) => {
					el.setAttr("aria-pressed", this.filterState[key] === value ? "true" : "false");
				});
			});

			const chips = getActiveLibraryFilterChips(this.filterState);
			const activeCount = chips.length;
			filterBadge.setText(String(activeCount));
			filterBadge.hidden = activeCount === 0;
			filterButton.setAttr("data-active", activeCount > 0 ? "true" : "false");
			filterButton.setAttr(
				"aria-label",
				activeCount > 0 ? `Filter library (${activeCount} active)` : "Filter library",
			);
			resetFiltersButton.disabled = activeCount === 0;

			activeFiltersBar.empty();
			activeFiltersBar.hidden = activeCount === 0;
			if (activeCount > 0) {
				chips.forEach(chip => {
					const chipButton = activeFiltersBar.createEl("button", {
						cls: "zotero-library-filter-chip",
						attr: {
							type: "button",
							"aria-label": chip.ariaLabel,
						},
					});
					chipButton.createSpan({ cls: "zotero-library-filter-chip-label", text: `${chip.label}:` });
					chipButton.createSpan({ cls: "zotero-library-filter-chip-value", text: chip.value });
					chipButton.createSpan({ cls: "zotero-library-filter-chip-remove", text: "×", attr: { "aria-hidden": "true" } });
					chipButton.addEventListener("click", () => {
						this.filterState = clearLibraryFilterChip(this.filterState, chip.key);
						applyFilterChange();
					});
				});

				const clearAllButton = activeFiltersBar.createEl("button", {
					cls: "zotero-library-filter-clear",
					text: "Clear filters",
					attr: { type: "button" },
				});
				clearAllButton.addEventListener("click", () => {
					this.filterState = createDefaultLibraryFilterState();
					applyFilterChange();
				});
			}
		};

		const applyFilterChange = () => {
			syncFilterUi();
			renderRows(searchInput.value);
		};

		collectionSelect.addEventListener("change", () => {
			this.filterState.collection = collectionSelect.value;
			applyFilterChange();
		});
		tagSelect.addEventListener("change", () => {
			this.filterState.tag = tagSelect.value;
			applyFilterChange();
		});
		typeSelect.addEventListener("change", () => {
			this.filterState.itemType = typeSelect.value;
			applyFilterChange();
		});
		publicationSelect.addEventListener("change", () => {
			this.filterState.publication = publicationSelect.value;
			applyFilterChange();
		});
		yearFromSelect.addEventListener("change", () => {
			this.filterState.yearFrom = yearFromSelect.value;
			applyFilterChange();
		});
		yearToSelect.addEventListener("change", () => {
			this.filterState.yearTo = yearToSelect.value;
			applyFilterChange();
		});
		addedSelect.addEventListener("change", () => {
			this.filterState.addedRange = addedSelect.value as AddedRangeFilter;
			applyFilterChange();
		});
		authorInput.addEventListener("input", () => {
			this.filterState.author = authorInput.value;
			applyFilterChange();
		});
		triStateControls.forEach(({ key, buttons }) => {
			buttons.forEach(({ value, el }) => {
				el.addEventListener("click", () => {
					if (this.filterState[key] === value) return;
					this.filterState[key] = value;
					applyFilterChange();
				});
			});
		});
		resetFiltersButton.addEventListener("click", () => {
			this.filterState = createDefaultLibraryFilterState();
			applyFilterChange();
		});

		const renderRows = (query: string, ignoreFilters = false) => {
			tbody.empty();
			const normalizedQuery = query.trim().toLowerCase();
			const activeFilterCount = ignoreFilters ? 0 : getActiveLibraryFilterChips(this.filterState).length;
			const filteredEntries = ignoreFilters
				? entries.slice()
				: filterLibraryEntries(entries, query, this.filterState);
			currentFilteredEntries = filteredEntries;

			const count = filteredEntries.length;
			const isFiltered = normalizedQuery !== "" || activeFilterCount > 0;
			resultCount.setText(isFiltered ? `${count} of ${entries.length}` : `${count} ${count === 1 ? "result" : "results"}`);
			empty.hidden = count > 0;
			tableWrap.hidden = count === 0;
			if (!count) {
				empty.setText(
					entries.length
						? (activeFilterCount > 0
							? "No matching references. Try adjusting your search or filters."
							: "No matching references. Try another search.")
						: "No references in this library.",
				);
				return;
			}

			filteredEntries.sort((firstEntry, secondEntry) => this.plugin.compareLibraryEntries(firstEntry, secondEntry, this.sortColumn, this.sortDirection));

			filteredEntries.forEach(entry => {
				const row = tbody.insertRow();
				visibleColumns.forEach(columnString => {
					const normalizedColumn = this.plugin.normalizeLibraryColumn(columnString);
					const field = this.plugin.resolveLibraryColumnField(normalizedColumn);
					const noteTitle = entry.noteFile?.basename || entry.notePathShort.split("/").pop()?.replace(/\.md$/i, "") || entry.citeKey;

					if (field === "Obsidian Notes") {
						const citeCell = row.insertCell();
						const noteLink = citeCell.createEl("a", {
							text: noteTitle,
							href: "#",
							attr: { draggable: "false" },
						});
						noteLink.addEventListener("click", (event) => {
							event.preventDefault();
							if (hasSelectedTextIn(noteLink)) return;
							this.plugin.runTask(this.plugin.openOrCreateLibraryEntryNote(entry));
						});
						return;
					}
					if (field === "citationKey") { row.insertCell().setText(entry.citeKey); return; }

					if (field === "date" || field === "Year") { row.insertCell().setText(entry.year); return; }
					if (field === "itemType" || field === "Type") { row.insertCell().setText(entry.itemType); return; }
					if (field === "title" || field === "Title") {
						const titleCell = row.insertCell();
						titleCell.addClass("zotero-library-title");
						if (entry.pdfLink || entry.pdfPath) {
							const titleLink = titleCell.createEl("a", {
								text: entry.title,
								href: "#",
								attr: { draggable: "false" },
							});
							titleLink.addEventListener("click", (event) => {
								event.preventDefault();
								if (hasSelectedTextIn(titleLink)) return;
								openEntryPdf(entry);
							});
						} else {
							titleCell.setText(entry.title);
						}
						return;
					}
					if (field === "creators" || field === "Authors") { row.insertCell().setText(entry.authors); return; }
					if (field === "publicationTitle" || field === "Publication") { row.insertCell().setText(entry.publication); return; }
					if (field === "tags" || field === "Tags") {
						const cell = row.insertCell();
						entry.tagsArray.forEach(tag => cell.createSpan({ cls: "zotero-library-tag", text: tag }));
						return;
					}
					if (field === "collections" || field === "Collections") { row.insertCell().setText(entry.collections); return; }
					if (field === "parentCollections" || field === "Parent Collections") { row.insertCell().setText(entry.parentCollections); return; }
					if (field === "dateAdded" || field === "Added") { row.insertCell().setText(entry.dateAddedShort); return; }

					if (field === "Actions") {
						const actionsCell = row.insertCell();
						const actionsWrap = actionsCell.createDiv({ cls: "zotero-library-actions" });

						// Check for PDF link
						if (entry.pdfLink || entry.pdfPath) {
							const pdfButton = actionsWrap.createEl("button", { text: "PDF" });
							pdfButton.addEventListener("click", () => {
								openEntryPdf(entry);
							});

							const copyPdfButton = actionsWrap.createEl("button", {
								text: "Sync PDF",
								attr: {
									type: "button",
									title: "Check if PDF is in Vault & consistent, then sync from Zotero",
									"aria-label": `Check and sync PDF for ${entry.citeKey}`,
								},
							});
							copyPdfButton.addEventListener("click", () => {
								this.plugin.openPdfSyncModal({
									references: [entry.rawEntry],
									scopeLabel: entry.citeKey || entry.title,
								});
							});
						}

						// Web Link
						if (entry.url !== "") {
							const webButton = actionsWrap.createEl("button", { text: "Web" });
							webButton.addEventListener("click", () => {
								window.open(entry.url, "_blank");
							});
						}

						// Zotero Link
						if (entry.zoteroLink !== "") {
							const zoteroButton = actionsWrap.createEl("button", { text: "Zotero" });
							zoteroButton.addEventListener("click", () => {
								window.open(entry.zoteroLink, "_blank");
							});
						}

						// Note Creator Button
						const noteButton = actionsWrap.createEl("button", { text: entry.noteFile != undefined ? "Note" : "Create" });
						noteButton.addEventListener("click", () => {
							this.plugin.runTask(this.plugin.openOrCreateLibraryEntryNote(entry));
						});

						return;
					}

					// Custom fields
					row.insertCell().setText((entry.customFieldValues || {})[field] || "");
				});
			});
		};

		searchInput.oninput = () => {
			this.searchQuery = searchInput.value;
			renderRows(this.searchQuery);
		};

		updateSortIndicators();
		syncFilterUi();
		renderRows("", true);
		measureNaturalWidthsFromDom();
		if (this.searchQuery || getActiveLibraryFilterChips(this.filterState).length > 0) {
			renderRows(this.searchQuery);
		}
		applySavedColumnWidths();

		let lastContainerWidth = tableWrap.clientWidth;
		if (typeof ResizeObserver !== "undefined") {
			this.resizeObserver = new ResizeObserver(changes => {
				for (const change of changes) {
					if (change.target === thead && change.contentRect.height > 0) {
						tableWrap.style.setProperty("--zlv-header-height", `${change.contentRect.height}px`);
					}
				}
				if (this.activeResizeCleanup != null) return;
				const nextContainerWidth = tableWrap.clientWidth;
				if (nextContainerWidth <= 0) return;
				if (!hasDomMeasurement) {
					measureNaturalWidthsFromDom();
					lastContainerWidth = nextContainerWidth;
					applySavedColumnWidths();
					return;
				}
				if (nextContainerWidth !== lastContainerWidth) {
					lastContainerWidth = nextContainerWidth;
					applySavedColumnWidths();
				}
			});
			this.resizeObserver.observe(tableWrap);
			this.resizeObserver.observe(thead);
		}
	}
}

export default class ZoteroLibraryPlugin extends Plugin {
	settings: ZoteroLibrarySettings;
	keyWordArray: string[];
	pathZoteroStorage: string;
	zoteroBuildWindows: boolean;
	noteElements: AnnotationElements[];
	extractedNoteElements: AnnotationElements[];
	userNoteElements: AnnotationElements[];
	autoImportDebounce: number;
	libraryViewRefreshDebounce: number;
	libraryTableExportDebounce: number;
	isAutoImportRunning: boolean;
	discoveredLibraryFields: string[];
	discoveredSubFields: Record<string, string[]>;
	bbtCitationKeys: Map<string, string>;
	externalSqliteWatcher: { close(): void } | null;

	async onload() {
		await this.loadSettings();
		this.bbtCitationKeys = new Map();
		this.externalSqliteWatcher = null;
		await this.refreshDiscoveredLibraryFields(true);

		this.autoImportDebounce = undefined;
		this.libraryViewRefreshDebounce = undefined;
		this.libraryTableExportDebounce = undefined;
		this.isAutoImportRunning = false;

		this.registerView(ZOTERO_LIBRARY_VIEW_TYPE, (leaf) => new ZoteroLibraryView(leaf, this));

		// This adds a settings tab so the user can configure various aspects of the plugin
		this.addSettingTab(new SettingTab(this.app, this));

		//Add Command to Select a single Entry from Bib file via SQL
		this.addCommand({
			id: "importSelectedJson-modal",
			name: "Create/Update Literature Note",
			callback: () => {
				new ReferenceSuggestModal(this.app, this).open();
			},
		});

		//Add Command to batch create/update modified literature notes from Zotero
		this.addCommand({
			id: "updateLibrary-modal",
			name: "Sync / Update All Literature Notes",
			callback: () => {
				new UpdateLibraryModal(this.app, this).open();
			},
		});

		this.addCommand({
			id: "refresh-library-view",
			name: "Refresh Library View",
			callback: () => {
				this.runTask(this.refreshLibraryViewCommand());
			},
		});

		this.addCommand({
			id: "update-current-note",
			name: "Update Current Literature Note",
			callback: () => {
				this.runTask(this.updateCurrentNote());
			},
		});

		this.addCommand({
			id: "open-library-view",
			name: "Open Library in Sidebar",
			callback: () => {
				this.runTask(this.activateLibraryViewInSidebar());
			},
		});

		this.addCommand({
			id: "open-library-view-tab",
			name: "Open Library in Tab",
			callback: () => {
				this.runTask(this.activateLibraryViewInTab());
			},
		});

		this.addCommand({
			id: "export-library-table",
			name: "Export Library Table",
			callback: () => {
				this.runTask(this.exportLibraryTable(false));
			},
		});

		this.addCommand({
			id: "sync-library-pdfs",
			name: "Check & Copy PDF Attachments to Vault",
			callback: () => {
				this.openPdfSyncModal();
			},
		});

		this.addCommand({
			id: "copy-current-note-pdf",
			name: "Check & Copy PDF for Current Literature Note",
			callback: () => {
				this.runTask(this.checkAndCopyCurrentNotePdf());
			},
		});

		this.addRibbonIcon("library", "Open Zotero Library", () => {
			this.runTask(this.activateLibraryViewInTab());
		});

		this.registerObsidianProtocolHandler("zotero-library", async (params) => {
			const view = typeof params.view === "string" ? params.view.toLowerCase() : "tab";
			if (view === "sidebar") {
				await this.activateLibraryViewInSidebar();
				return;
			}
			await this.activateLibraryViewInTab();
		});

		this.registerEvent(this.app.workspace.on("active-leaf-change", () => {
			this.initHeaderLibraryButton();
		}));

		this.registerEvent(this.app.workspace.on("layout-change", () => {
			this.initHeaderLibraryButton();
		}));

		this.registerEvent(this.app.workspace.on("file-open", () => {
			this.initHeaderLibraryButton();
		}));

		this.registerBibFileWatcher();
		await this.syncExternalSourceWatcher();
		this.initHeaderLibraryButton();
	}

	onunload() {
		this.closeExternalSourceWatcher();
		if (this.autoImportDebounce != undefined) {
			window.clearTimeout(this.autoImportDebounce);
			this.autoImportDebounce = undefined;
		}
		if (this.libraryViewRefreshDebounce != undefined) {
			window.clearTimeout(this.libraryViewRefreshDebounce);
			this.libraryViewRefreshDebounce = undefined;
		}
		if (this.libraryTableExportDebounce != undefined) {
			window.clearTimeout(this.libraryTableExportDebounce);
			this.libraryTableExportDebounce = undefined;
		}
		this.removeHeaderLibraryButtons();
	}

	async loadSettings() {
		const saved: unknown = await this.loadData();
		this.settings = {
			...DEFAULT_SETTINGS,
			libraryViewColumns: [...DEFAULT_SETTINGS.libraryViewColumns],
			libraryViewColumnWidths: {},
		};
		if (isRecord(saved)) {
			for (const key of Object.keys(DEFAULT_SETTINGS)) {
				const defaultValue: unknown = DEFAULT_SETTINGS[key as keyof ZoteroLibrarySettings];
				const value = saved[key];
				if (key === "lastUpdateDate" && typeof value === "string") {
					const date = new Date(value);
					if (!Number.isNaN(date.getTime())) this.settings.lastUpdateDate = date;
				} else if (key === "libraryViewColumnWidths") {
					this.settings.libraryViewColumnWidths = sanitizeLibraryColumnWidths(
						value,
						column => this.normalizeLibraryColumn(column),
					);
				} else if (Array.isArray(defaultValue)) {
					if (Array.isArray(value) && (value as unknown[]).every(item => typeof item === "string"))
						Object.defineProperty(this.settings, key, {value: [...value as string[]], writable: true, enumerable: true, configurable: true});
				} else if (value !== undefined && typeof value === typeof defaultValue) {
					Object.defineProperty(this.settings, key, {value, writable: true, enumerable: true, configurable: true});
				}
			}
			if (
				this.settings.dataSource !== "bib-json" &&
				this.settings.dataSource !== "zotero-sqlite" &&
				this.settings.dataSource !== "zotero-local-api"
			) {
				this.settings.dataSource = "bib-json";
			}
			if (
				this.settings.pdfConflictPolicy !== "ask" &&
				this.settings.pdfConflictPolicy !== "skip" &&
				this.settings.pdfConflictPolicy !== "overwrite" &&
				this.settings.pdfConflictPolicy !== "keep-both"
			) {
				this.settings.pdfConflictPolicy = "ask";
			}
			if (isRecord(saved.fieldPropertyMapping)) {
				this.settings.fieldPropertyMapping = Object.fromEntries(Object.entries(saved.fieldPropertyMapping).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
			}
		}
		this.discoveredLibraryFields = [];
		this.discoveredSubFields = {};
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	removeHeaderLibraryButtons() {
		const markdownLeaves = this.app.workspace.getLeavesOfType("markdown");
		markdownLeaves.forEach(leaf => {
			const actionsEl = leaf.view.containerEl.querySelector<HTMLElement>(".view-actions");
			if (!actionsEl) return;
			actionsEl.querySelectorAll(`#${ZOTERO_LIBRARY_HEADER_BUTTON_ID}`).forEach((element: HTMLElement) => {
				element.remove();
			});
		});
	}

	initHeaderLibraryButton() {
		const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
		this.removeHeaderLibraryButtons();
		if (!activeView || !activeView.file) return;

		const fileCache = this.app.metadataCache.getFileCache(activeView.file);
		const frontmatter = fileCache?.frontmatter;
		if (!frontmatter || !Object.prototype.hasOwnProperty.call(frontmatter, "Zotero Library")) return;

		const actionsEl = activeView.containerEl.querySelector<HTMLElement>(".view-actions");
		if (!actionsEl) return;

		const buttonContainer = actionsEl.createDiv();
		buttonContainer.id = ZOTERO_LIBRARY_HEADER_BUTTON_ID;
		buttonContainer.addClass("clickable-icon");
		buttonContainer.addClass("view-action");
		buttonContainer.setAttribute("aria-label", "Open Zotero Library");
		setIcon(buttonContainer, "library");
		buttonContainer.addEventListener("click", () => {
			this.runTask(this.activateLibraryViewInTab());
		});
		if (actionsEl.firstChild) {
			actionsEl.insertBefore(buttonContainer, actionsEl.firstChild);
		} else {
			actionsEl.appendChild(buttonContainer);
		}
	}

	async activateLibraryViewInSidebar() {
		const existingLeaf = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE)
			.find(leaf => leaf.getRoot() === this.app.workspace.rightSplit);
		if (existingLeaf) {
			await this.app.workspace.revealLeaf(existingLeaf);
			return;
		}

		const leaf = this.app.workspace.getRightLeaf(false);
		await leaf.setViewState({
			type: ZOTERO_LIBRARY_VIEW_TYPE,
			active: true,
		});
		await this.app.workspace.revealLeaf(leaf);
	}

	async activateLibraryViewInTab() {
		const existingLeaf = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE)
			.find(leaf => leaf.getRoot() !== this.app.workspace.rightSplit && leaf.getRoot() !== this.app.workspace.leftSplit);
		if (existingLeaf) {
			await this.app.workspace.revealLeaf(existingLeaf);
			return;
		}

		const leaf = this.app.workspace.getLeaf(true);
		await leaf.setViewState({
			type: ZOTERO_LIBRARY_VIEW_TYPE,
			active: true,
		});
		await this.app.workspace.revealLeaf(leaf);
	}

	findOpenLeafForFile(file: TFile): WorkspaceLeaf | null {
		for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
			const view = leaf.view as MarkdownView;
			if (view.file?.path === file.path) {
				return leaf;
			}
		}

		for (const leaf of this.app.workspace.getLeavesOfType("pdf")) {
			const state = leaf.getViewState() as { state?: { file?: string } };
			if (state.state?.file === file.path) {
				return leaf;
			}
		}

		return null;
	}

	async openFileReusingLeaf(file: TFile) {
		const existingLeaf = this.findOpenLeafForFile(file);
		if (existingLeaf) {
			await this.app.workspace.revealLeaf(existingLeaf);
			this.app.workspace.setActiveLeaf(existingLeaf, { focus: true });
			return;
		}

		await this.app.workspace.getLeaf(true).openFile(file);
	}

	async openLibraryPdf(entry: LibraryEntry) {
		const plannedVaultPdf = findExistingVaultPdfForReference(this.app, entry.rawEntry, this.settings);
		if (plannedVaultPdf) {
			await this.openFileReusingLeaf(plannedVaultPdf);
			return;
		}
		const path = (entry.pdfPath || "").replace(/\\/g, "/");
		const absolute = /^(?:\/|[a-z]:\/|file:\/\/)/i.test(path);
		const exact = !absolute && path && this.app.vault.getAbstractFileByPath(normalizePath(path));
		if (exact instanceof TFile && /\.pdf$/i.test(exact.path)) {
			await this.openFileReusingLeaf(exact);
			return;
		}
		if (absolute && !entry.pdfLink && Platform.isDesktop && await openExternalPdf(path)) return;
		const file = (entry.pdfName && this.app.metadataCache.getFirstLinkpathDest(entry.pdfName, "")) ||
			this.app.metadataCache.getFirstLinkpathDest(entry.citeKey + ".pdf", "");
		if (file instanceof TFile && /\.pdf$/i.test(file.path)) {
			await this.openFileReusingLeaf(file);
		} else if (entry.pdfLink) {
			window.open(entry.pdfLink, "_blank");
		} else if (/^https?:\/\//i.test(path)) {
			window.open(path, "_blank");
		} else {
			new Notice("PDF not found. Check the attachment path or Zotero link.");
		}
	}

	openPdfSyncModal(options?: PdfSyncModalOptions) {
		new PdfSyncModal(this.app, this, options).open();
	}

	async checkAndCopyCurrentNotePdf() {
		const currentFile = this.app.workspace.getActiveFile();
		if (!currentFile) {
			new Notice("Open a literature note first");
			return;
		}
		const data = await this.loadBibData();
		if (!data) return;
		const citeKey = parseCiteKeyFromNoteName(currentFile.name, this.settings.exportTitle + ".md");
		const exactEntry = this.buildLibraryEntries(data).find(entry => entry.notePathShort === currentFile.path);
		const entry = exactEntry?.rawEntry || data.items.find(item => item.citationKey === citeKey);
		if (!entry) {
			new Notice("Cannot find this note in the library");
			return;
		}
		this.openPdfSyncModal({
			references: [entry],
			scopeLabel: entry.citationKey || entry.title || currentFile.basename,
		});
	}

	async syncReferencePdfsOnNoteCreate(selectedEntry: Reference) {
		const pdfs = getPdfAttachments(selectedEntry);
		if (pdfs.length === 0) return;
		const { results, vaultIndex } = await inspectPdfAttachmentsForReferences(
			this.app,
			[selectedEntry],
			this.settings,
			{ preferImmediateUrlCheck: true },
		);
		const conflicts = results.filter(item =>
			(item.status === "different" || item.status === "different-elsewhere") && item.selectedAction === "skip",
		);
		const summary = await executePdfSyncPlan(this.app, results, vaultIndex);
		if (summary.copied > 0 || summary.overwritten > 0 || summary.keptBoth > 0) {
			const parts: string[] = [];
			if (summary.copied > 0) parts.push(`copied ${summary.copied}`);
			if (summary.overwritten > 0) parts.push(`overwrote ${summary.overwritten}`);
			if (summary.keptBoth > 0) parts.push(`saved ${summary.keptBoth} copy`);
			new Notice(`PDF sync (${selectedEntry.citationKey}): ${parts.join(", ")}.`);
		}
		if (conflicts.length > 0) {
			new Notice(
				`PDF conflict for ${selectedEntry.citationKey}: existing Vault PDF differs from Zotero. Run "Check & Copy PDF for Current Literature Note" to inspect.`,
			);
		}
		if (summary.failed > 0) {
			new Notice(`Failed to copy PDF for ${selectedEntry.citationKey}: ${summary.errors[0]?.message || "unknown error"}`);
		}
	}

	async openOrCreateLibraryEntryNote(entry: LibraryEntry) {
		if (entry.noteFile) {
			await this.openFileReusingLeaf(entry.noteFile);
		} else {
			// Create note logic
			await this.createNote(entry.rawEntry, entry.rawData);
			// Refresh to pick up the new file
			await this.refreshLibraryViews();
		}
	}

	async refreshLibraryViews() {
		const leaves = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE);
		for (const leaf of leaves) {
			if (leaf.view instanceof ZoteroLibraryView) {
				await leaf.view.renderLibrary();
			}
		}
	}

	async refreshLibraryViewCommand() {
		const data = await this.loadBibData(false);
		if (data == null) return;
		await this.refreshLibraryViews();
		new Notice(`Refreshed Zotero Library (${data.items.length} references)`);
	}

	syncLibraryViewColumnWidths(sourceView?: ZoteroLibraryView) {
		const leaves = this.app.workspace.getLeavesOfType(ZOTERO_LIBRARY_VIEW_TYPE);
		for (const leaf of leaves) {
			if (leaf.view instanceof ZoteroLibraryView && leaf.view !== sourceView) {
				leaf.view.syncColumnWidths();
			}
		}
	}

	parseLibraryViewColumns(value: string): string[] {
		const parsed = String(value || "")
			.split(",")
			.map(column => this.normalizeLibraryColumn(column.trim()))
			.filter(column => column !== "");
		if (parsed.length > 0) {
			return parsed;
		}
		return BUILT_IN_LIBRARY_COLUMNS.slice();
	}

	normalizeLibraryColumn(column: string): string {
		return LEGACY_LIBRARY_COLUMN_MAP[column] || column;
	}

	resolveLibraryColumnField(column: string): string {
		const normalizedColumn = this.normalizeLibraryColumn(column);
		const parts = normalizedColumn.split("|");
		if (parts.length >= 2) {
			return parts[1] || parts[0];
		}
		return BUILT_IN_LIBRARY_FIELD_MAP[normalizedColumn] || normalizedColumn;
	}

	getAvailableLibraryViewColumns(): string[] {
		return Array.from(new Set(BUILT_IN_LIBRARY_COLUMNS.concat(this.discoveredLibraryFields || [])));
	}

	getAvailableLibrarySourceFields(): string[] {
		return Array.from(new Set(Object.values(BUILT_IN_LIBRARY_FIELD_MAP).concat(this.discoveredLibraryFields || [])));
	}

	getLibraryViewColumns(): string[] {
		const configuredColumns = this.settings.libraryViewColumns;
		if (Array.isArray(configuredColumns) && configuredColumns.length > 0) {
			return this.parseLibraryViewColumns(configuredColumns.join(","));
		}
		if (typeof configuredColumns === "string" && (configuredColumns as string).trim() !== "") {
			return this.parseLibraryViewColumns(configuredColumns);
		}
		return this.getAvailableLibraryViewColumns();
	}

	compareLibraryEntries(firstEntry: LibraryEntry, secondEntry: LibraryEntry, column: string, direction: "asc" | "desc"): number {
		const normalizedColumn = this.normalizeLibraryColumn(column);
		const field = this.resolveLibraryColumnField(normalizedColumn);
		const directionFactor = direction === "desc" ? -1 : 1;
		const getLibraryEntryNoteTitle = (entry: LibraryEntry) => entry.noteFile?.basename || entry.notePathShort.split("/").pop()?.replace(/\.md$/i, "") || entry.citeKey;

		let firstValue = "";
		let secondValue = "";

		if (field === "Obsidian Notes") {
			firstValue = getLibraryEntryNoteTitle(firstEntry);
			secondValue = getLibraryEntryNoteTitle(secondEntry);
		} else if (field === "citationKey") {
			firstValue = firstEntry.citeKey;
			secondValue = secondEntry.citeKey;
		} else if (field === "date" || field === "Year") {
			firstValue = firstEntry.year;
			secondValue = secondEntry.year;
		} else if (field === "itemType" || field === "Type") {
			firstValue = firstEntry.itemType;
			secondValue = secondEntry.itemType;
		} else if (field === "title" || field === "Title") {
			firstValue = firstEntry.title;
			secondValue = secondEntry.title;
		} else if (field === "creators" || field === "Authors") {
			firstValue = firstEntry.authors;
			secondValue = secondEntry.authors;
		} else if (field === "publicationTitle" || field === "Publication") {
			firstValue = firstEntry.publication;
			secondValue = secondEntry.publication;
		} else if (field === "tags" || field === "Tags") {
			firstValue = firstEntry.tags;
			secondValue = secondEntry.tags;
		} else if (field === "collections" || field === "Collections") {
			firstValue = firstEntry.collections;
			secondValue = secondEntry.collections;
		} else if (field === "parentCollections" || field === "Parent Collections") {
			firstValue = firstEntry.parentCollections;
			secondValue = secondEntry.parentCollections;
		} else if (field === "dateAdded" || field === "Added") {
			firstValue = firstEntry.dateAdded;
			secondValue = secondEntry.dateAdded;
		} else if (field === "Actions") {
			firstValue = firstEntry.noteFile != null ? "0" : "1";
			secondValue = secondEntry.noteFile != null ? "0" : "1";
		} else {
			firstValue = (firstEntry.customFieldValues || {})[field] || "";
			secondValue = (secondEntry.customFieldValues || {})[field] || "";
		}

		const normalizedFirst = String(firstValue || "").toLowerCase();
		const normalizedSecond = String(secondValue || "").toLowerCase();

		if (normalizedFirst < normalizedSecond) return -1 * directionFactor;
		if (normalizedFirst > normalizedSecond) return 1 * directionFactor;

		return firstEntry.citeKey.localeCompare(secondEntry.citeKey) * directionFactor;
	}

	getLibraryTableOutputPath(): string {
		return normalizePath(
			resolveLibraryTableOutputPath(
				this.settings.libraryTablePath,
				this.settings.exportPath,
			),
		);
	}

	async exportLibraryTable(silent = false): Promise<TFile | null> {
		const data = await this.loadBibData(silent);
		if (data == null) {
			if (!silent) {
				new Notice(this.getDataSourceMissingMessage());
			}
			return null;
		}

		const entries = this.buildLibraryEntries(data);
		const markdown = renderLibraryTableMarkdown({
			entries,
			columns: this.getLibraryViewColumns(),
			normalizeColumn: (column) => this.normalizeLibraryColumn(column),
			resolveColumnField: (column) => this.resolveLibraryColumnField(column),
			compareEntries: (first, second, column, direction) =>
				this.compareLibraryEntries(first, second, column, direction),
			sortColumn: this.settings.libraryViewSortColumn || "Added",
			sortDirection: this.settings.libraryViewSortDirection || "desc",
			bibPath: this.getDataSourceLabel(),
		});

		const outputPath = this.getLibraryTableOutputPath();
		const parentDir = outputPath.includes("/")
			? outputPath.slice(0, outputPath.lastIndexOf("/"))
			: "";
		if (parentDir !== "" && !(await this.app.vault.adapter.exists(parentDir))) {
			await this.app.vault.createFolder(parentDir);
		}

		const existing = this.app.vault.getAbstractFileByPath(outputPath);
		let targetFile: TFile;
		if (existing instanceof TFile) {
			await this.app.vault.modify(existing, markdown);
			targetFile = existing;
		} else {
			targetFile = await this.app.vault.create(outputPath, markdown);
		}

		if (!silent) {
			new Notice(`Exported ${entries.length} references to ${outputPath}`);
		}
		return targetFile;
	}

	scheduleLibraryTableExport() {
		if (this.libraryTableExportDebounce != undefined) {
			window.clearTimeout(this.libraryTableExportDebounce);
		}
		this.libraryTableExportDebounce = window.setTimeout(() => {
			this.libraryTableExportDebounce = undefined;
			this.runTask(this.exportLibraryTable(true));
		}, 1500);
	}

	registerBibFileWatcher() {
		const scheduleImport = (file: TAbstractFile) => {
			if ((this.settings.dataSource || "bib-json") !== "bib-json") return;
			const bibPath = normalizePath(this.settings.bibPath || "");
			if (bibPath === "" || file.path !== bibPath) return;

			this.scheduleLibraryViewRefresh();

			if (this.settings.autoImportOnBibChange === true) {
				this.scheduleAutoImport();
			}
			if (this.settings.autoExportLibraryTable === true) {
				this.scheduleLibraryTableExport();
			}
		};

		const scheduleRefreshForReferenceNote = (file: TAbstractFile, oldPath?: string) => {
			const tablePath = this.getLibraryTableOutputPath();
			const exportPath = this.settings.exportPath ? normalizePath(this.settings.exportPath).replace(/^\/+|\/+$/g, "") : "";
			const matches = [file.path, oldPath].some(path => path && path !== tablePath &&
				/\.md$/i.test(path) && (exportPath ? path.startsWith(exportPath + "/") : !path.includes("/")));
			if (!matches) return;
			this.scheduleLibraryViewRefresh();
			if (this.settings.autoExportLibraryTable === true) this.scheduleLibraryTableExport();
		};

		this.registerEvent(this.app.vault.on("modify", (file) => {
			scheduleImport(file);
			scheduleRefreshForReferenceNote(file);
		}));

		this.registerEvent(this.app.vault.on("create", (file) => {
			scheduleImport(file);
			scheduleRefreshForReferenceNote(file);
		}));

		this.registerEvent(this.app.vault.on("delete", (file) => {
			scheduleRefreshForReferenceNote(file);
		}));

		this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
			scheduleRefreshForReferenceNote(file, oldPath);
		}));
	}

	scheduleAutoImport() {
		if (this.autoImportDebounce != undefined) {
			window.clearTimeout(this.autoImportDebounce);
		}
		this.autoImportDebounce = window.setTimeout(() => {
			this.autoImportDebounce = undefined;
			this.runTask(this.runAutoImport());
		}, 1500);
	}

	scheduleLibraryViewRefresh() {
		if (this.libraryViewRefreshDebounce != undefined) {
			window.clearTimeout(this.libraryViewRefreshDebounce);
		}
		this.libraryViewRefreshDebounce = window.setTimeout(() => {
			this.libraryViewRefreshDebounce = undefined;
			this.runTask(this.refreshLibraryViews());
		}, 1500);
	}

	async runAutoImport() {
		if (this.isAutoImportRunning) return;
		this.isAutoImportRunning = true;

		try {
			const data = await this.loadBibData();
			if (data == null) return;

			const updatedEntries = await this.updateLibraryEntries(data);
			if (updatedEntries.length > 0) {
				new Notice(`Zotero Lib View auto-imported ${updatedEntries.length} updated reference(s)`);
			}
		} catch (error) {
			const detail = error instanceof Error ? error.message : String(error);
			new Notice(`Zotero Lib View auto-import failed: ${detail}`);
		} finally {
			this.isAutoImportRunning = false;
		}
	}

	closeExternalSourceWatcher() {
		if (this.externalSqliteWatcher) {
			try {
				this.externalSqliteWatcher.close();
			} catch {
				// Ignore close errors
			}
			this.externalSqliteWatcher = null;
		}
	}

	async syncExternalSourceWatcher() {
		this.closeExternalSourceWatcher();
		if (this.settings.dataSource !== "zotero-sqlite" || !Platform.isDesktop) {
			return;
		}

		try {
			const fs = await loadNodeFs();
			const path = await loadNodePath();
			const { zoteroDataDir, dbPath } = await resolveSqliteDatabasePaths(this.settings.zoteroDataDir);
			if (!fs.existsSync(zoteroDataDir)) return;

			const dbBase = path.basename(dbPath);
			const walBase = `${dbBase}-wal`;
			const watcher = fs.watch(zoteroDataDir, (_eventType, fileName) => {
				if (typeof fileName !== "string") return;
				if (fileName !== dbBase && fileName !== walBase) return;

				this.scheduleLibraryViewRefresh();
				if (this.settings.autoImportOnBibChange === true) {
					this.scheduleAutoImport();
				}
				if (this.settings.autoExportLibraryTable === true) {
					this.scheduleLibraryTableExport();
				}
			});
			watcher.on("error", () => {
				this.closeExternalSourceWatcher();
			});
			this.externalSqliteWatcher = watcher;
		} catch {
			// Best-effort directory watching on desktop
		}
	}

	getDataSourceLabel(): string {
		const source = this.settings.dataSource || "bib-json";
		if (source === "zotero-sqlite") {
			const target = (this.settings.zoteroDataDir || "").trim() || "~/Zotero/zotero.sqlite";
			return `Zotero SQLite (${target})`;
		}
		if (source === "zotero-local-api") {
			return `Zotero Local API (${normalizeLocalApiBaseUrl(this.settings.zoteroLocalApiUrl || DEFAULT_ZOTERO_LOCAL_API_URL)})`;
		}
		return this.settings.bibPath || "My Library.json";
	}

	getDataSourceMissingMessage(): string {
		const source = this.settings.dataSource || "bib-json";
		if (source === "zotero-sqlite") {
			if (!Platform.isDesktop) {
				return "Direct Zotero SQLite reading requires the desktop app. Switch Data Source to Better BibTeX JSON on mobile.";
			}
			return "Could not read Zotero SQLite database. Please check the Zotero Data Directory setting in Zotero Lib View.";
		}
		if (source === "zotero-local-api") {
			return "Could not connect to Zotero Local API. Ensure Zotero 7+ is running and 'Allow other applications on this computer to communicate with Zotero' is enabled in Settings -> Advanced.";
		}
		return "No BetterBibTex JSON file found. Please check the Zotero Lib View settings.";
	}

	async testCurrentDataSource(): Promise<void> {
		const data = await this.loadBibData(false);
		if (data != null) {
			new Notice(`Connected to ${this.getDataSourceLabel()}: loaded ${data.items.length} reference(s).`);
			await this.refreshLibraryViews();
		}
	}

	async loadBibData(silent = false) {
		const source = this.settings.dataSource || "bib-json";

		if (source === "zotero-sqlite") {
			if (!Platform.isDesktop) {
				if (!silent) new Notice(this.getDataSourceMissingMessage());
				this.discoveredLibraryFields = [];
				this.discoveredSubFields = {};
				return undefined;
			}
			try {
				const linkedBaseDir = (this.settings.zoteroLinkedAttachmentBaseDir || "").trim()
					|| await detectZoteroBaseAttachmentPath(Platform.isDesktop);
				const result = await readZoteroSqliteBibData(
					this.settings.zoteroDataDir,
					linkedBaseDir ? { linkedAttachmentBaseDir: linkedBaseDir } : undefined,
				);
				this.bbtCitationKeys = result.bbtCitationKeys;
				this.discoveredLibraryFields = discoverLibraryFieldNames(result.data);
				this.discoveredSubFields = discoverLibrarySubFields(result.data);
				return result.data;
			} catch (error) {
				if (!silent) {
					const detail = error instanceof Error ? error.message : String(error);
					new Notice(`Failed to read Zotero SQLite database: ${detail}`);
				}
				this.bbtCitationKeys = new Map();
				this.discoveredLibraryFields = [];
				this.discoveredSubFields = {};
				return undefined;
			}
		}

		if (source === "zotero-local-api") {
			try {
				const apiUrl = this.settings.zoteroLocalApiUrl || DEFAULT_ZOTERO_LOCAL_API_URL;
				// Zotero's local HTTP server drops requests containing an Origin header (which Obsidian's requestUrl attaches),
				// and binds to IPv4 127.0.0.1 only. On desktop, use node:http/https directly to avoid Origin rejection and IPv6 ::1 mismatches.
				const httpGet: LocalApiHttpGet = Platform.isDesktop
					? desktopNodeHttpGet
					: async (url) => {
						const response = await requestUrl({
							url,
							method: "GET",
							headers: {
								Accept: "application/json",
								"Zotero-API-Version": "3",
							},
							throw: false,
						});
						return {
							status: response.status,
							text: response.text,
							headers: response.headers || {},
						};
					};
				const bbtCitationKeys = Platform.isDesktop
					? await loadOptionalBbtCitationKeys(this.settings.zoteroDataDir)
					: new Map<string, string>();
				this.bbtCitationKeys = bbtCitationKeys;
				const result = await fetchZoteroLocalApiBibData(apiUrl, httpGet, bbtCitationKeys);
				this.discoveredLibraryFields = discoverLibraryFieldNames(result.data);
				this.discoveredSubFields = discoverLibrarySubFields(result.data);
				return result.data;
			} catch (error) {
				if (!silent) {
					const detail = error instanceof Error ? error.message : String(error);
					new Notice(`Failed to load from Zotero Local API: ${detail}`);
				}
				this.bbtCitationKeys = new Map();
				this.discoveredLibraryFields = [];
				this.discoveredSubFields = {};
				return undefined;
			}
		}

		try {
			const bibPath = vaultRelativePath(this.settings.bibPath);
			const exists = await this.app.vault.adapter.exists(bibPath);
			if (!exists) {
				if (!silent) new Notice("No BetterBibTex Json file found at " + bibPath);
				this.bbtCitationKeys = new Map();
				this.discoveredLibraryFields = [];
				this.discoveredSubFields = {};
				return undefined;
			}

			const bbtCitationKeys = Platform.isDesktop
				? await loadOptionalBbtCitationKeys(this.settings.zoteroDataDir)
				: new Map<string, string>();
			this.bbtCitationKeys = bbtCitationKeys;
			const rawdata = await this.app.vault.adapter.read(bibPath);
			const data = parseBibData(rawdata, bbtCitationKeys);

			this.discoveredLibraryFields = discoverLibraryFieldNames(data);
			this.discoveredSubFields = discoverLibrarySubFields(data);

			return data;
		} catch {
			if (!silent) new Notice("Failed to read BetterBibTex Json file");
			this.bbtCitationKeys = new Map();
			this.discoveredLibraryFields = [];
			this.discoveredSubFields = {};
			return undefined;
		}
	}

	async refreshDiscoveredLibraryFields(silent = false) {
		await this.loadBibData(silent);
	}

	resolveLibraryEntryNoteFile(selectedEntry: Reference, notePathShort: string) {
		// Try direct match
		const normalizedPath = normalizePath(notePathShort).replace(/^\/+/, "");
		const directMatch = this.app.vault.getAbstractFileByPath(normalizedPath);
		if (directMatch instanceof TFile) return directMatch;

		return null;
	}

	buildLibraryEntries(data: BibData): LibraryEntry[] {
		const divider = normalizeDivider(this.settings.multipleFieldsDivider);
		const entries: LibraryEntry[] = [];

		for (let index = 0; index < data.items.length; index++) {
			const selectedEntry = data.items[index];
			const resolvedCiteKey = resolveCitationKey({
				nativeCitationKey: selectedEntry.citationKey,
				extra: typeof selectedEntry.extra === "string" ? selectedEntry.extra : "",
				bbtCitationKey: selectedEntry.itemKey ? this.bbtCitationKeys?.get(selectedEntry.itemKey) : undefined,
				itemKey: selectedEntry.itemKey || "",
			});
			if (!resolvedCiteKey) continue;
			selectedEntry.citationKey = resolvedCiteKey;
			selectedEntry.citeKey = resolvedCiteKey;

			const notePathShort = this.prepareNotePath(selectedEntry);
			const noteFile = this.resolveLibraryEntryNoteFile(selectedEntry, notePathShort);

			const tagsArray = getTagsForLibraryEntry(selectedEntry);

			const authors = formatPrimaryCreatorListForLibrary(selectedEntry.creators || [], divider, this.settings.nameFormat);
			const year = normalizeYearForLibrary(selectedEntry.date);
			const publication = selectedEntry.publicationTitle || "";
			const title = selectedEntry.title || "";
			const collectionsArray = getCollectionNameListForLibraryEntry(selectedEntry, data, divider, false);
			const collections = collectionsArray.join(divider);
			const parentCollections = getParentCollectionsForLibraryEntry(selectedEntry, data, divider);

			const customFieldValues: Record<string, string> = {};
			const searchValues: string[] = [];

			collectLibrarySearchValues(selectedEntry, searchValues);
			if (collections !== "") searchValues.push(collections);
			if (parentCollections !== "") searchValues.push(parentCollections);

			const fieldMappings: Record<string, string> = {};
			this.getLibraryViewColumns().forEach(col => {
				const parts = col.split("|");
				if (parts.length >= 3 && parts[2]) {
					fieldMappings[parts[1] || parts[0]] = parts[2];
				}
			});

			(this.discoveredLibraryFields || []).forEach(field => {
				const mappingProperty = fieldMappings[field] || (this.settings.fieldPropertyMapping || {})[field];
				customFieldValues[field] = formatLibraryFieldValue(selectedEntry[field], divider, mappingProperty);
			});

			const pdfAttachment = getPdfAttachments(selectedEntry)[0];
			const pdfPath = pdfAttachment?.path || pdfAttachment?.url || "";
			const pdfName = (pdfAttachment?.filename || pdfAttachment?.path || "").replace(/^(?:storage|attachments):/i, "").split(/[\\/]/).pop() || "";
			entries.push({
				citeKey: selectedEntry.citationKey,
				year,
				itemType: normalizeItemTypeForLibrary(selectedEntry.itemType),
				title,
				authors,
				publication,
				tags: tagsArray.join(divider),
				tagsArray,
				collections,
				collectionsArray,
				parentCollections,
				dateAdded: selectedEntry.dateAdded || "",
				dateAddedShort: selectedEntry.dateAdded ? String(selectedEntry.dateAdded).slice(0, 10) : "",
				url: selectedEntry.url || "",
				zoteroLink: selectedEntry.select || selectedEntry.uri || "",
				pdfLink: (pdfAttachment?.select || "").replace("select", "open-pdf"),
				pdfPath,
				pdfName,
				rawEntry: selectedEntry,
				rawData: data,
				notePathShort,
				noteFile,
				customFieldValues,
				searchText: searchValues.join(" ").toLowerCase(),
			});
		}

		entries.sort((firstEntry, secondEntry) => secondEntry.dateAdded.localeCompare(firstEntry.dateAdded) || firstEntry.citeKey.localeCompare(secondEntry.citeKey));

		return entries;
	}

	private prepareNotePath(entry: Reference): string {
		Object.assign(entry, noteNameFields(entry));
		return createNoteTitle(entry, this.settings.exportTitle, this.settings.exportPath);
	}

	// Check the entire source, including unchanged items, before starting a batch.
	planNoteWrites(data: BibData, selected: Reference[]): Map<Reference, string> {
		const targets = new Set(selected);
		const paths = new Map<Reference, string>();
		if (!targets.size) return paths;
		const owners = new Map<string, Reference>();
		for (const entry of new Set([...data.items, ...selected])) {
			const path = this.prepareNotePath(entry);
			const key = path.normalize("NFC").toLowerCase();
			const owner = owners.get(key);
			if (owner && (targets.has(owner) || targets.has(entry))) {
				throw new Error(`Note path conflict: ${path} (${owner.citationKey}, ${entry.citationKey}). Include a unique {{citeKey}} in the note title.`);
			}
			owners.set(key, entry);
			if (targets.has(entry)) paths.set(entry, path);
		}
		return paths;
	}

	async updateLibraryEntries(data: BibData) {
		const bibtexArray: string[] = [];
		const lastUpdate = new Date(this.settings.lastUpdateDate);
		const startedAt = new Date();
		const pending: Reference[] = [];

		for (let index = 0; index < data.items.length; index++) {
			const selectedEntry = data.items[index];
			const resolvedCiteKey = resolveCitationKey({
				nativeCitationKey: selectedEntry.citationKey,
				extra: typeof selectedEntry.extra === "string" ? selectedEntry.extra : "",
				bbtCitationKey: selectedEntry.itemKey ? this.bbtCitationKeys?.get(selectedEntry.itemKey) : undefined,
				itemKey: selectedEntry.itemKey || "",
			});
			if (!resolvedCiteKey) continue;
			selectedEntry.citationKey = resolvedCiteKey;
			selectedEntry.citeKey = resolvedCiteKey;

			const noteDateModifiedArray: string[] = [];
			noteDateModifiedArray.push(selectedEntry.dateModified);

			if (selectedEntry.notes) {
				for (let index2 = 0; index2 < selectedEntry.notes.length; index2++) {
					noteDateModifiedArray.push(selectedEntry.notes[index2].dateModified);
				}
			}

			noteDateModifiedArray.sort((firstElement, secondElement) => {
				if (firstElement > secondElement) return -1;
				if (firstElement < secondElement) return 1;
				return 0;
			});

			const datemodified = new Date(noteDateModifiedArray[0]);

			if (datemodified < lastUpdate) continue;

			pending.push(selectedEntry);
		}

		const paths = this.planNoteWrites(data, pending);
		for (const [entry, path] of paths) {
			if (this.settings.updateLibrary === "Only update existing notes" && !await this.app.vault.adapter.exists(path)) continue;
			await this.createNote(entry, data, paths);
			bibtexArray.push(entry.citationKey);
		}

		this.settings.lastUpdateDate = startedAt;
		await this.saveSettings();
		await this.refreshLibraryViews();
		if (this.settings.autoExportLibraryTable === true) {
			await this.exportLibraryTable(true);
		}
		return bibtexArray;
	}


	createFormatting() {
		const {
			highlightCustomTextAfter,
			highlightCustomTextBefore,
			isCommentItalic,
			isCommentBold,
			isCommentHighlighted,
			isCommentColoured,
			isCommentBullet,
			isCommentBlockquote,
			isCommentQuote,
			commentCustomTextAfter,
			commentCustomTextBefore,
			isHighlightItalic,
			isHighlightBold,
			isHighlightHighlighted,
			isHighlightColoured,
			isHighlightBullet,
			isHighlightBlockquote,
			isHighlightQuote,
			tagCustomTextAfter,
			tagCustomTextBefore,
			isTagItalic,
			isTagBold,
			isTagHighlighted,
			isTagColoured,
			isTagBullet,
			isTagBlockquote,
			isTagQuote,
			isTagHash,
		} = this.settings;

		//Set the formatting variables based on the highlightsettings
		const [
			highlightItalic,
			highlightBold,
			highlightHighlighted,
			highlightBullet,
			highlightBlockquote,
			highlightQuoteOpen,
			highlightQuoteClose,
		] = [
				isHighlightItalic ? "*" : "",
				isHighlightBold ? "**" : "",
				isHighlightHighlighted == true && isHighlightColoured == false ? "==" : "",
				isHighlightBullet ? "- " : "",
				isHighlightBlockquote ? "> " : "",
				isHighlightQuote ? "“" : "",
				isHighlightQuote ? "”" : "",
			];
		let highlightColouredBefore = ""
		let highlightColouredAfter = ""

		if (isHighlightColoured == true) {
			highlightColouredBefore = '<mark style="background: SELECTED_COLOUR">'
			highlightColouredAfter = "</mark>"
		}

		const highlightFormatBefore =
			highlightHighlighted +
			highlightColouredBefore +
			highlightBold +
			highlightItalic +
			highlightQuoteOpen;

		const highlightFormatAfter =
			highlightQuoteClose +
			highlightItalic +
			highlightBold +
			highlightColouredAfter +
			highlightHighlighted +
			highlightCustomTextAfter;

		let highlightPrepend = ""
		if (highlightBullet != "" || highlightBlockquote != "") {
			highlightPrepend =
				"\n" +
				highlightBullet +
				highlightBlockquote +
				highlightCustomTextBefore
		}

		//Set the formatting variables based on the comments settings
		const commentItalic = isCommentItalic ? "*" : "";
		const commentBold = isCommentBold ? "**" : "";
		const commentHighlighted = isCommentHighlighted == true && isCommentColoured == false ? "==" : "";
		const commentBullet = isCommentBullet ? "- " : "";
		const commentBlockquote = isCommentBlockquote ? "> " : "";
		const commentQuoteOpen = isCommentQuote ? "“" : "";
		const commentQuoteClose = isCommentQuote ? "”" : "";

		let commentColouredBefore = ""
		let commentColouredAfter = ""

		if (isCommentColoured == true) {
			commentColouredBefore = '<mark style="background: SELECTED_COLOUR">'
			commentColouredAfter = "</mark>"
		}

		//Create formatting to be added before and after highlights
		const commentFormatBefore =
			commentHighlighted +
			commentColouredBefore +
			commentBold +
			commentItalic +
			commentQuoteOpen;

		const commentFormatAfter =
			commentQuoteClose +
			commentItalic +
			commentBold +
			commentColouredAfter +
			commentHighlighted +
			commentCustomTextAfter;

		let commentPrepend = ""
		if (commentBullet != "" || commentBlockquote != "") {
			commentPrepend =
				"\n" +
				commentBullet +
				commentBlockquote +
				commentCustomTextBefore
		}


		//Set the tag formatting variables based on the tag settings
		const [
			tagHash,
			tagItalic,
			tagBold,
			tagHighlighted,
			tagBullet,
			tagBlockquote,
			tagQuoteOpen,
			tagQuoteClose,
		] = [
				isTagHash ? "#" : "",
				isTagItalic ? "*" : "",
				isTagBold ? "**" : "",
				isTagHighlighted == true && isTagColoured == false ? "==" : "",
				isTagBullet ? "- " : "",
				isTagBlockquote ? "> " : "",
				isTagQuote ? "“" : "",
				isTagQuote ? "”" : "",
			];

		let tagColouredBefore = ""
		let tagColouredAfter = ""

		if (isTagColoured == true) {
			tagColouredBefore = '<mark style="background: SELECTED_COLOUR">'
			tagColouredAfter = "</mark>"
		}
		const tagFormatBefore =
			tagHash +
			tagHighlighted +
			tagColouredBefore +
			tagBold +
			tagItalic +
			tagQuoteOpen;

		const tagFormatAfter =
			tagQuoteClose +
			tagItalic +
			tagBold +
			tagColouredAfter +
			tagHighlighted +
			tagCustomTextAfter;

		let tagPrepend = ""
		if (tagBullet != "" || tagBlockquote != "") {
			tagPrepend = "\n" +
				tagBullet + tagBlockquote + tagCustomTextBefore;
		} else {
			tagPrepend = tagBullet + tagBlockquote + tagCustomTextBefore;
		}

		return {
			highlightFormatBefore,
			highlightFormatAfter,
			highlightPrepend,
			commentFormatBefore,
			commentFormatAfter,
			commentPrepend,
			tagFormatBefore,
			tagFormatAfter,
			tagPrepend,
		};
	}

	parseMetadata(selectedEntry: Reference, templateOriginal: string) {
		// Create Note from Template
		const template = templateOriginal;

		//Create Note
		let note = template;

		//Replace the author/s

		note = createCreatorList(
			selectedEntry.creators,
			"author",
			note,
			this.settings.multipleFieldsDivider,
			this.settings.nameFormat
		);
		//Replace the editor/s
		note = createCreatorList(
			selectedEntry.creators,
			"editor",
			note,
			this.settings.multipleFieldsDivider,
			this.settings.nameFormat
		);

		//Replace the creators (authors+editors+everybodyelse)
		note = createCreatorAllList(
			selectedEntry.creators,
			note,
			this.settings.multipleFieldsDivider,
			this.settings.nameFormat
		);

		//Create field ZoteroLocalLibrary
		if (Object.prototype.hasOwnProperty.call(selectedEntry, "select")) {
			selectedEntry.localLibrary =
				"[Zotero](" + selectedEntry.select + ")";
			selectedEntry.localLibraryLink = selectedEntry.select;

		}

		//Create citekey
		selectedEntry.citeKey = selectedEntry.citationKey

		//Fix itemType
		if (selectedEntry.itemType == "journalArticle") { selectedEntry.itemType = "Journal Article" }
		if (selectedEntry.itemType == "report") { selectedEntry.itemType = "Report" }
		if (selectedEntry.itemType == "bookSection") { selectedEntry.itemType = "Book Section" }
		if (selectedEntry.itemType == "newspaperArticle") { selectedEntry.itemType = "Newspaper Article" }
		if (selectedEntry.itemType == "book") { selectedEntry.itemType = "Book" }
		//Capitalize the first letter
		selectedEntry.itemType = selectedEntry.itemType.charAt(0).toUpperCase() + selectedEntry.itemType.slice(1);


		// Create in-line citation (e.g. Collier, Laporte and Seawright (2009))
		selectedEntry.citationInLine = createAuthorKey(selectedEntry.creators) +
			" " +
			"(" +
			selectedEntry.year +
			")"
		selectedEntry.citationInLine = selectedEntry.citationInLine.replace("()", "")


		// Create in-line citation with initials (e.g. Collier, D., Laporte, J. and Seawright, J. (2009))
		selectedEntry.citationInLineInitials = createAuthorKeyInitials(selectedEntry.creators) +
			" " +
			"(" +
			selectedEntry.year +
			")"
		selectedEntry.citationInLineInitials = selectedEntry.citationInLineInitials.replace("()", "")

		// Create in-line citation with initials (e.g. Collier, D., Laporte, J. and Seawright, J. (2009))
		selectedEntry.citationInLineFullName = createAuthorKeyFullName(selectedEntry.creators) +
			" " +
			"(" +
			selectedEntry.year +
			")"
		selectedEntry.citationInLineFullName = selectedEntry.citationInLineFullName.replace("()", "")

		// Replace short and full citation
		if (selectedEntry.itemType == "Journal Article") {
			selectedEntry.citationShort = selectedEntry.citationInLine +
				" " +
				"'" +
				selectedEntry.title +
				"'";
			selectedEntry.citationFull = selectedEntry.citationShort +
				", " +
				"*" +
				selectedEntry.publicationTitle +
				"*" +
				", " +
				selectedEntry.volume +
				"(" +
				selectedEntry.issue +
				"), " +
				"pp. " +
				selectedEntry.pages +
				"."

			selectedEntry.citationFull = selectedEntry.citationFull.replace("() ", "")
			selectedEntry.citationShort = selectedEntry.citationShort.replace("** ", "")
			selectedEntry.citationFull = selectedEntry.citationFull.replace("** ", "")
			selectedEntry.citationFull = selectedEntry.citationFull.replace("pp. ", "")

		}

		// Derived attachment fields must not overwrite the exported metadata.
		const templateEntry = {
			...attachmentTemplateFields(selectedEntry),
			citekey: selectedEntry.citationKey,
			citationkey: selectedEntry.citationKey,
		};
		note = replaceAllTemplates(Object.keys(templateEntry), note, templateEntry);


		//remove single backticks but retain triple backticks
		note = note.replace(/```/g, "HEREISAPLACEHOLDERFORBACKTICK");
		note = note.replace(/`/g, "'");
		note = note.replace(/HEREISAPLACEHOLDERFORBACKTICK/g, "```");

		// //if the abstract is missing, delete Abstract headings

		note = note.replace(
			"```ad-quote\n" + "title: Abstract\n" + "```\n",
			""
		);
		note = note.replace(
			"```ad-abstract\n" + "title: Files and Links\n" + "```\n",
			""
		);
		note = note.replace(
			"```ad-note\n" + "title: Tags and Collections\n" + "```",
			""
		);

		// Return the metadata
		return note;
	}
	// FUNCTION TO PARSE ANNOTATION
	parseAnnotationLinesintoElementsZotfile(note: string) {
		//Split the note into lines
		const lines = note.split(/<p>/gm);
		const noteElements: AnnotationElements[] = [];
		for (let indexLines = 0; indexLines < lines.length; indexLines++) {
			//Remote html tags
			const selectedLineOriginal = lines[indexLines];



			const selectedLine = selectedLineOriginal.replace(
				/<\/?[^>]+(>|$)/g,
				""
			);

			//Skip if empty
			if (selectedLine === "") {
				continue;
			}

			//Crety empty lineElements
			const lineElements = createAnnotationElements({
				highlightText: "",
				highlightColour: "",
				annotationType: "",
				citeKey: "",
				commentText: "",
				rowOriginal: selectedLine,
				rowEdited: selectedLine,
				indexNote: undefined,
				foundOld: undefined,
				positionOld: undefined,
				extractionSource: "zotfile",
				colourTextAfter: "",
				colourTextBefore: "",
				// added missing properties
				imagePath: "",
				pagePDF: 0,
				pageLabel: 0,
				attachmentURI: "",
				zoteroBackLink: "",
				annotationKey: "",
			});

			//Extract the citeKey
			lineElements.citeKey = String(selectedLine.match(/\(([^)]+)\)+$/g));
			if (lineElements.citeKey == `null`) { lineElements.citeKey = String(selectedLine.match(/\(([^D+]+) \d+\S+\)/g)) }

			const posCiteKeyBegins = selectedLine.indexOf(lineElements.citeKey);

			let extractedText = "";
			if (posCiteKeyBegins !== -1) {
				extractedText = selectedLine
					.substring(0, posCiteKeyBegins - 1)
					.trim();

				// Remove quotation marks from extractedText
				["“", '"', "`", "'"].forEach(
					(quote) =>
					(extractedText = removeQuoteFromStart(
						quote,
						extractedText
					))
				);
				["”", '"', "`", "'"].forEach(
					(quote) =>
					(extractedText = removeQuoteFromEnd(
						quote,
						extractedText
					))
				);
			}

			//Extract the colour

			if (extractedText.startsWith("(Yellow) - ")) {
				lineElements.highlightColour = "yellow";
				extractedText = extractedText.replace("(Yellow) - ", "");
			}

			if (extractedText.startsWith("(Black) - ")) {
				lineElements.highlightColour = "black";
				extractedText = extractedText.replace("(Black) - ", "");
			}

			if (extractedText.startsWith("(White) - ")) {
				lineElements.highlightColour = "white";
				extractedText = extractedText.replace("(White) - ", "");
			}

			if (extractedText.startsWith("(Gray) - ")) {
				lineElements.highlightColour = "gray";
				extractedText = extractedText.replace("(Gray) - ", "");
			}
			if (extractedText.startsWith("(Red) - ")) {
				lineElements.highlightColour = "red";
				extractedText = extractedText.replace("(Red) - ", "");
			}

			if (extractedText.startsWith("(Orange) - ")) {
				lineElements.highlightColour = "orange";
				extractedText = extractedText.replace("(Orange) - ", "");
			}

			if (extractedText.startsWith("(Green) - ")) {
				lineElements.highlightColour = "green";
				extractedText = extractedText.replace("(Green) - ", "");
			}

			if (extractedText.startsWith("(Cyan) - ")) {
				lineElements.highlightColour = "cyan";
				extractedText = extractedText.replace("(Cyan) - ", "");
			}

			if (extractedText.startsWith("(Blue) - ")) {
				lineElements.highlightColour = "blue";
				extractedText = extractedText.replace("(Blue) - ", "");
			}

			if (extractedText.startsWith("(Magenta) - ")) {
				lineElements.highlightColour = "magenta";
				extractedText = extractedText.replace("(Magenta) - ", "");
			}

			//Extracte the Zotero backlink
			lineElements.zoteroBackLink = "";
			if (
				/zotero:\/\/open-pdf\/library\/items\/\S+page=\d+/g.test(
					selectedLineOriginal
				)
			) {
				const zoteroBackLink = String(
					selectedLineOriginal.match(
						/zotero:\/\/open-pdf\/library\/items\/\S+page=\d+/g
					)
				);
				lineElements.zoteroBackLink = zoteroBackLink;

			}

			//Extract the page of the annotation in the publication
			if (/(\d+)(?!.*\d)/g.test(selectedLineOriginal)) {
				const pageLabel = String(
					selectedLineOriginal.match(/(\d+)(?!.*\d)/g)
				);
				if (pageLabel == null) {
					lineElements.pageLabel = null;
				} else {
					lineElements.pageLabel = Number(pageLabel);
				}
			}

			// //Extract the attachment URI
			// if (/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm.test(selectedLineOriginal)){
			// 	let attachmentURI = String(selectedLineOriginal.match(/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm))
			// 	if (attachmentURI === null){lineElements.attachmentURI = null} else{
			// 		attachmentURI = attachmentURI.replace(/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\//gm, "")
			// 		lineElements.attachmentURI = attachmentURI
			// 	}
			// }

			//Identify if the text is highlight or comment. if it is a comment extract the type of comment

			const annotationCommentAll = "";
			if (lineElements.citeKey.includes("(note on p.")) {
				lineElements.commentText = extractedText;
				lineElements.citeKey = "";
			} else {
				lineElements.highlightText = extractedText;
			}

			// 	Extract the first word in the comment added to the annotation
			let firstBlank = -1;
			let annotationCommentFirstWord = "";
			if (lineElements.commentText.length > 0) {
				firstBlank = lineElements.commentText.indexOf(" ");
				if (firstBlank === -1) {
					firstBlank = lineElements.commentText.length;
				}
				annotationCommentFirstWord = lineElements.commentText.substring(
					0,
					firstBlank
				);
			}

			lineElements.annotationType = this.getAnnotationType(
				annotationCommentFirstWord,
				lineElements.commentText
			);
			if (firstBlank == -1) {
				firstBlank = annotationCommentAll.length;
			}
			lineElements.commentText =
				lineElements.annotationType === "noKey"
					? lineElements.commentText
					: lineElements.commentText
						.substring(
							firstBlank,
							lineElements.commentText.length
						)
						.trim();

			//If a comment includes the key for a transformation, apply that to the previous element

			if (noteElements.length > 1) {
				if (
					lineElements.annotationType != "noKey" &&
					noteElements[noteElements.length - 1].annotationType ===
					"noKey" &&
					noteElements[noteElements.length - 1].commentText === ""
				) {
					noteElements[noteElements.length - 1].annotationType =
						lineElements.annotationType;
					noteElements[noteElements.length - 1].commentText =
						lineElements.commentText;


					continue;
				}
			}
			noteElements.push(lineElements);
		}
		return noteElements;
	}

	parseAnnotationLinesintoElementsUserNote(note: string) {


		// Replace html formatting with markdown formatting
		const turndownService = new TurndownService()
		note = turndownService.turndown(note)


		note = note
			// Replace backticks
			.replace(/`/g, "'")
			// Correct when zotero exports wrong key (e.g. Author, date, p. p. pagenum)
			.replace(/, p. p. /g, ", p. ")
			.trim();
		// Split the annotations into an array where each row is an entry
		const lines = note.split(/<\/h1>|\n\n|<\/p>/gm);
		const noteElements: AnnotationElements[] = [];

		//Loop through the lines
		const lengthLines = Object.keys(lines).length;
		for (let indexLines = 0; indexLines < lengthLines; indexLines++) {
			const selectedLineOriginal = decodeLegacyEscapes(lines[indexLines]);


			// Replace backticks with single quote
			let selectedLine = replaceTemplate(selectedLineOriginal, "`", "'");

			// Correct encoding issues with special character showing incorrectly
			selectedLine = replaceTemplate(selectedLine, "&amp;", "&").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');


			const lineElements = createAnnotationElements({
				highlightText: "",
				highlightColour: "",
				annotationType: "",
				citeKey: "",
				commentText: "",
				rowOriginal: selectedLine,
				rowEdited: selectedLine,
				indexNote: undefined,
				foundOld: undefined,
				positionOld: undefined,
				extractionSource: "UserNote",
				colourTextBefore: "",
				colourTextAfter: "",
				imagePath: "",
				pagePDF: 0,
				pageLabel: 0,
				attachmentURI: "",
				zoteroBackLink: "",
				annotationKey: "",
			});

			lineElements.rowEdited = selectedLine;

			//Add the element to the array containing all the elements

			noteElements.push(lineElements);
		}

		return noteElements;
	}
	parseAnnotationLinesintoElementsZotero(note: string) {
		// clean the entire annotation
		note = note
			// .replace(
			// 	Remove HTML tags
			// 	HTML_TAG_REG,
			// 	"")
			// 	Replace backticks
			.replace(/`/g, "'")
			// Correct when zotero exports wrong key (e.g. Author, date, p. p. pagenum)
			.replace(/, p. p. /g, ", p. ")
			.trim();
		// Split the annotations into an array where each row is an entry
		const lines = note.split(/<\/h1>|<\/p>|<h1>/gm);
		const noteElements: AnnotationElements[] = [];

		//Loop through the lines
		const lengthLines = Object.keys(lines).length;
		for (let indexLines = 1; indexLines < lengthLines; indexLines++) {

			const selectedLineOriginal = decodeLegacyEscapes(lines[indexLines]);

			//Remove HTML tags
			let selectedLine = String(
				selectedLineOriginal.replace(/<\/?[^>]+(>|$)/g, "")
			);
			// 	// Replace backticks with single quote
			selectedLine = replaceTemplate(selectedLine, "`", "'");
			//selectedLine = replaceTemplate(selectedLine, "/<i/>", "");
			// 	// Correct encoding issues
			selectedLine = replaceTemplate(selectedLine, "&amp;", "&");

			const lineElements = createAnnotationElements({
				highlightText: "",
				highlightColour: "",
				annotationType: "",
				citeKey: "",
				commentText: "",
				inlineTagsText: "",
				inlineTagsArray: [],
				rowOriginal: selectedLine,
				rowEdited: selectedLine,
				indexNote: undefined,
				foundOld: undefined,
				positionOld: undefined,
				extractionSource: "zotero",
				colourTextBefore: "",
				colourTextAfter: "",
				imagePath: "",
				pagePDF: undefined,
				pageLabel: undefined,
				zoteroBackLink: "",
				attachmentURI: "",
				annotationKey: "",
			});

			//Record the extraction method
			lineElements.extractionSource = "zotero";

			//Identify images
			if (/data-attachment-key=/gm.test(selectedLineOriginal)) {
				lineElements.annotationType = "typeImage";
				lineElements.imagePath = String(
					selectedLineOriginal.match(/key="([^"]*)"/g)[0]
				)
					.replaceAll('"', "")
					.replace("key=", "");
			}

			//Extract the colour of the highlight
			if (/"color":"#......"/gm.test(selectedLineOriginal)) {
				let highlightColour = String(
					selectedLineOriginal.match(/"color":"#......"/gm)
				);
				if (highlightColour == null) {
					highlightColour = "";
				}
				highlightColour = highlightColour.replace('color":', "");
				highlightColour = highlightColour.replace('"', "");
				lineElements.highlightColour = highlightColour;



			}

			//Extracte the page of the pdf

			if (/"pageIndex":\d+/gm.test(selectedLineOriginal)) {
				let pagePDF = String(
					selectedLineOriginal.match(/"pageIndex":\d+/gm)
				);
				if (pagePDF == null) {
					lineElements.pagePDF = null;
				} else {
					pagePDF = pagePDF.replace('"pageIndex":', "");
					lineElements.pagePDF = Number(pagePDF) + 1;
				}
			}
			//Extracte the page of the annotation in the publication
			if (/"pageLabel":"\d+/g.test(selectedLineOriginal)) {
				let pageLabel = String(
					selectedLineOriginal.match(/"pageLabel":"\d+/g)
				);
				if (pageLabel == null) {
					lineElements.pageLabel = null;
				} else {
					pageLabel = pageLabel.replace('"pageLabel":"', "");
					lineElements.pageLabel = Number(pageLabel);
				}
			}

			//Extract the attachment URI

			if (
				/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm.test(
					selectedLineOriginal
				)
			) {
				let attachmentURI = String(
					selectedLineOriginal.match(
						/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm
					)
				);
				if (attachmentURI === null) {
					lineElements.attachmentURI = null;
				} else {
					attachmentURI = attachmentURI.replace(
						/attachmentURI":"http:\/\/zotero\.org\/users\/\d+\/items\//gm,
						""
					);
					lineElements.attachmentURI = attachmentURI;
				}
			}


			if (
				/"attachmentURI":"http:\/\/zotero.org\/users\/local\/[a-zA-Z0-9]*\/items\/[a-zA-Z0-9]*/gm.test(
					selectedLineOriginal
				)
			) {
				let attachmentURI = String(
					selectedLineOriginal.match(
						/"attachmentURI":"http:\/\/zotero.org\/users\/local\/[a-zA-Z0-9]*\/items\/[a-zA-Z0-9]*/gm
					)
				);
				if (attachmentURI === null) {
					lineElements.attachmentURI = null;
				} else {
					attachmentURI = attachmentURI.replace(
						/"attachmentURI":"http:\/\/zotero.org\/users\/local\/[a-zA-Z0-9]*\/items\//gm,
						""
					);
					lineElements.attachmentURI = attachmentURI;
				}
			}

			if (
				/"uris":\["http:\/\/zotero\.org\/users\/\d+\/items\/\w+/gm.test(
					selectedLineOriginal
				) && lineElements.attachmentURI == ""
			) {
				let attachmentURI = String(
					selectedLineOriginal.match(
						/"uris":\["http:\/\/zotero\.org\/users\/\d+\/items\/\w+/g
					)
				);
				if (attachmentURI === null) {
					lineElements.attachmentURI = null;
				} else {
					attachmentURI = attachmentURI.replace(
						/"uris":\["http:\/\/zotero\.org\/users\/\d+\/items\//g,
						""
					);
					lineElements.attachmentURI = attachmentURI;
				}

			}


			//Create the zotero backlink
			if (/"annotationKey":"[a-zA-Z0-9]+/gm.test(selectedLineOriginal)) {
				let annotationKey = String(selectedLineOriginal.match(/"annotationKey":"[a-zA-Z0-9]+/gm));
				if (annotationKey === null) {
					lineElements.annotationKey = null;
				} else {
					annotationKey = annotationKey.replace(/"annotationKey":"/gm, "");
					lineElements.annotationKey = annotationKey;
				}
			}
			if (lineElements.attachmentURI !== null && lineElements.pagePDF !== null && lineElements.annotationKey !== null) {
				lineElements.zoteroBackLink = "zotero://open-pdf/library/items/" + lineElements.attachmentURI + "?page=" + lineElements.pagePDF + "&annotation=" + lineElements.annotationKey;

			}
			//Extract the citation within bracket
			if (
				/\(<span class="citation-item">.*<\/span>\)<\/span>/gm.test(
					selectedLineOriginal
				)
			) {
				lineElements.citeKey = String(
					selectedLineOriginal.match(
						/\(<span class="citation-item">.*<\/span>\)<\/span>/gm
					)
				);
				lineElements.citeKey = lineElements.citeKey.replace(
					'(<span class="citation-item">',
					""
				);
				lineElements.citeKey = lineElements.citeKey.replace(
					"</span>)</span>",
					""
				);
				lineElements.citeKey = "(" + lineElements.citeKey + ")";
			}
			//Find the position where the CiteKey begins
			const beginningCiteKey = selectedLine.indexOf(lineElements.citeKey);

			//Find the position where the citekey ends
			const endCiteKey =
				selectedLine.indexOf(lineElements.citeKey) +
				lineElements.citeKey.length;

			//Extract the text of the annotation
			if (endCiteKey !== 0) {
				lineElements.highlightText = selectedLine.substring(0, beginningCiteKey - 1).trim();
				lineElements.highlightText = lineElements.highlightText.replace(/(\p{Unified_Ideograph})\s+(?=\p{Unified_Ideograph})/ug, '$1');

				// Remove quotation marks from annotationHighlight
				["“", '"', "`", "'"].forEach(
					(quote) =>
					(lineElements.highlightText = removeQuoteFromStart(
						quote,
						lineElements.highlightText
					))
				);
				["”", '"', "`", "'"].forEach(
					(quote) =>
					(lineElements.highlightText = removeQuoteFromEnd(
						quote,
						lineElements.highlightText
					))
				);
			}

			//Extract the comment made to an annotation (after the citeKey)
			if (endCiteKey > 0) {
				const annotationCommentAll = selectedLine
					.substring(endCiteKey + 1)
					.trim();

				// 	Extract the first word in the comment added to the annotation
				let firstBlank = annotationCommentAll.indexOf(" ");
				//if (firstBlank===-1){firstBlank = annotationCommentAll.length}

				const annotationCommentFirstWord =
					annotationCommentAll.substring(0, firstBlank);
				// Identify what type of annotation is based on the first word
				if (lineElements.annotationType !== "typeImage") {
					lineElements.annotationType = this.getAnnotationType(
						annotationCommentFirstWord,
						annotationCommentAll
					);
				}

				// Extract the comment without the initial key and store it in
				lineElements.commentText = "";
				if (firstBlank == -1) {
					firstBlank = annotationCommentAll.length;
				}
				lineElements.commentText =
					lineElements.annotationType === "noKey" ||
						lineElements.annotationType === "typeImage"
						? annotationCommentAll
						: annotationCommentAll
							.substring(
								firstBlank,
								annotationCommentAll.length
							)
							.trim();

				//Extract the tags

				//check if the inline tags are found in the text of the comment
				if (lineElements.commentText.includes(this.settings.TagBeginningConfig)) {

					//if the tags are at the end of the comment, tehn extract the text between the beginning of the tag and the end of the comment
					if (this.settings.TagEndConfig.length == 0) {
						lineElements.inlineTagsText = lineElements.commentText.slice(
							lineElements.commentText.indexOf(this.settings.TagBeginningConfig),
							lineElements.commentText.length,
						);
					} else {
						//if the tags are in the middle/beginning of the comment, tehn extract the text between the beginning of the tag and the specified end  of the tag
						lineElements.inlineTagsText = lineElements.commentText.slice(
							lineElements.commentText.indexOf(this.settings.TagBeginningConfig),
							lineElements.commentText.lastIndexOf(this.settings.TagEndConfig),
						);
					}

					//Remove the tags from the comment
					lineElements.commentText = lineElements.commentText.replace(lineElements.inlineTagsText, "").trim()
				}

				//Check if there are any tags before performing manipulations of inlineTagsText

				if (typeof lineElements.inlineTagsText !== `undefined`) {
					//Remove the tag beginning and end marker from the inlineTagsText
					lineElements.inlineTagsText = lineElements.inlineTagsText.replace(this.settings.TagBeginningConfig, "");

					if (this.settings.TagEndConfig.length != 0) {
						lineElements.inlineTagsText = lineElements.inlineTagsText.replace(this.settings.TagEndConfig, "");
					}

					//Split the different tags in an array if there are tags
					lineElements.inlineTagsArray = lineElements.inlineTagsText.split(this.settings.TagDividerConfig)

					// Identify what type of annotation is based on the tags word. Loop through each of the tags
					if (lineElements.annotationType !== "typeImage") {
						for (let indexTag = 0; indexTag < lineElements.inlineTagsArray.length; indexTag++) {
							const tempAnnotationType = this.getAnnotationType(
								lineElements.inlineTagsArray[indexTag],
								annotationCommentAll);
							//Currently Zotero Lib View can only incorporate one transformation. So as soon as one of the tags matches one transformation this is applied to the code (superseding the first character) and the loop is interrupted. The tag is removed from the list that is printed after the comment
							if (tempAnnotationType != "noKey") {
								lineElements.annotationType = tempAnnotationType;

								//Remove this from the array
								lineElements.inlineTagsArray.splice(indexTag, 1)

								break
							}
						}
					}
				}

			} else {
				lineElements.rowEdited = selectedLine;
			}
			//Add the element to the array containing all the elements
			noteElements.push(lineElements);
		}
		return noteElements;
	}

	formatColourHighlight(lineElements: AnnotationElements) {
		if (lineElements.annotationType === "typeImage") {
			return lineElements;
		}

		//fix the label of the annotation colour - Zotero native reader
		if (lineElements.highlightColour.includes("#ffd400")) {
			lineElements.highlightColour = "yellow";
		}
		else if (lineElements.highlightColour.includes("#ff6666")) {
			lineElements.highlightColour = "red";
		}
		else if (lineElements.highlightColour.includes("#5fb236")) {
			lineElements.highlightColour = "green";
		}
		else if (lineElements.highlightColour.includes("#2ea8e5")) {
			lineElements.highlightColour = "blue";
		}
		else if (lineElements.highlightColour.includes("#a28ae5")) {
			lineElements.highlightColour = "purple";
		}
		else if (lineElements.highlightColour.includes(this.settings.colourCustomHexValue)) {
			lineElements.highlightColour = "customHex";
		}

		//fix the label of the annotation colour - Zotfile and other annotators that are not the Zotero native reader
		else {
			const HexRegex = new RegExp(/#([a-fA-F0-9]{6})/g);

			if (HexRegex.test(lineElements.highlightColour)) {
				const colorClassifier = new ColorClassifier(Palette.RAINBOW, AlgorithmTypes.HSV);
				lineElements.highlightColour = colorClassifier.classify(String(lineElements.highlightColour.match(HexRegex)), "hex");
			}



			if (["##000000", "#000000"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "black";
			} else if (["##FFFFFF", "#ffffff"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "white";
			} else if (["##808080", "#808080"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "gray";
			} else if (["##FF0000", "#ff0000"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "red";
			} else if (["##FFA500", "#ffa500"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "orange";
			} else if (["##FFFF00", "#ffff00"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "yellow";
			} else if (["##00FF00", "#008000", "#00ff00"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "green";
			} else if (["##00FFFF", "#00ffff"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "cyan";
			} else if (["##0000FF", "#0000ff"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "blue";
			} else if (["##FF00FF", "#800080", "#ff00ff"].some(colorStr => lineElements.highlightColour.includes(colorStr))) {
				lineElements.highlightColour = "magenta";
			}


		}




		//Zotfile Default
		//{"Black": "#000000",
		//"White": "#FFFFFF",
		//"Gray": "#808080",
		//"Red": "#FF0000",
		//"Orange": "#FFA500",
		//"Yellow": "#FFFF00",
		// "Green": "#00FF00",
		// "Cyan": "#00FFFF",
		//"Blue": "#0000FF",
		//"Magenta": "#FF00FF"}

		//Extract the transformation text
		let colourTransformation = "";

		if (lineElements.highlightColour == "yellow") {
			colourTransformation = this.settings.colourYellowText;
		}
		else if (lineElements.highlightColour == "red") {
			colourTransformation = this.settings.colourRedText;
		}
		else if (lineElements.highlightColour == "green") {
			colourTransformation = this.settings.colourGreenText;
		}
		else if (lineElements.highlightColour == "blue") {
			colourTransformation = this.settings.colourBlueText;
		}
		else if (lineElements.highlightColour == "purple") {
			colourTransformation = this.settings.colourPurpleText;
		}
		else if (lineElements.highlightColour == "black") {
			colourTransformation = this.settings.colourBlackText;
		}
		else if (lineElements.highlightColour == "white") {
			colourTransformation = this.settings.colourWhiteText;
		}
		else if (lineElements.highlightColour == "gray") {
			colourTransformation = this.settings.colourGrayText;
		}
		else if (lineElements.highlightColour == "orange") {
			colourTransformation = this.settings.colourOrangeText;
		}
		else if (lineElements.highlightColour == "cyan") {
			colourTransformation = this.settings.colourCyanText;
		}
		else if (lineElements.highlightColour == "magenta") {
			colourTransformation = this.settings.colourMagentaText;
		}
		else if (lineElements.highlightColour == "customHex") {
			colourTransformation = this.settings.colourCustomHexText;
		}



		//extract the transformation from the highlight colour
		if (lineElements.annotationType == "noKey") {
			if (colourTransformation.toLowerCase() === "h1") {
				lineElements.annotationType = "typeH1";
			} else if (colourTransformation.toLowerCase() === "h2") {
				lineElements.annotationType = "typeH2";
			} else if (colourTransformation.toLowerCase() === "h3") {
				lineElements.annotationType = "typeH3";
			} else if (colourTransformation.toLowerCase() === "h4") {
				lineElements.annotationType = "typeH4";
			} else if (colourTransformation.toLowerCase() === "h5") {
				lineElements.annotationType = "typeH5";
			} else if (colourTransformation.toLowerCase() === "h6") {
				lineElements.annotationType = "typeH6";
			} else if (colourTransformation.toLowerCase() === "addtoabove") {
				lineElements.annotationType = "typeMergeAbove";
			} else if (colourTransformation.toLowerCase() === "keyword") {
				lineElements.annotationType = "typeKeyword";
			} else if (colourTransformation.toLowerCase() === "todo") {
				lineElements.annotationType = "typeTask";
			} else if (colourTransformation.toLowerCase() === "task") {
				lineElements.annotationType = "typeTask";
			}
		}

		// Extract the colour template
		const arr = ['{{highlight}}', '{{comment}}', '{{tag}}'];
		const containsHighlightCommentTag = arr.some(element => {
			if (colourTransformation.includes(element)) {
				return true;
				// if a specific template has not been set for the specific colour, then import the default	template
			}
			return false;
		});

		if (containsHighlightCommentTag == true) { lineElements.colourTemplate = colourTransformation }
		else { lineElements.colourTemplate = this.settings.highlightExportTemplate }





		//extract the text to be pre-pended/appended

		if (colourTransformation.includes("{{highlight}}")) {
			lineElements.colourTextBefore = String(
				colourTransformation.match(/.+?(?={{highlight}})/)
			);
			if (lineElements.colourTextBefore == "null") {
				lineElements.colourTextBefore = "";
			}
			lineElements.colourTextAfter = String(
				colourTransformation.slice(colourTransformation.indexOf("{{highlight}}") + "{{highlight}}".length)
			);
			if (lineElements.colourTextAfter == "null") {
				lineElements.colourTextAfter = "";
			}

		}

		return lineElements;
	}

	async formatNoteElements(noteElements: AnnotationElements[], citeKey: string) {
		const { isDoubleSpaced } = this.settings;

		const {
			commentFormatAfter,
			commentFormatBefore,
			commentPrepend,
			highlightFormatAfter,
			highlightFormatBefore,
			highlightPrepend,
			tagFormatBefore,
			tagFormatAfter,
			tagPrepend,
		} = this.createFormatting();

		//Create an index of rows to be removed
		const indexRowsToBeRemoved: number[] = [];

		//Create elements with subset of highlights/notes to be exported
		const noteElementsArray: AnnotationElements[] = [];
		const keywordArray: string[] = [];
		const rowEditedArray: string[] = [];
		//Create vector with annotation highlighted in different colour
		const highlightsYellow: string[] = [];
		const highlightsRed: string[] = [];
		const highlightsGreen: string[] = [];
		const highlightsPurple: string[] = [];
		const highlightsBlack: string[] = [];
		const highlightsWhite: string[] = [];
		const highlightsGray: string[] = [];
		const highlightsCyan: string[] = [];
		const highlightsOrange: string[] = [];
		const highlightsBlue: string[] = [];
		const highlightsMagenta: string[] = [];
		const highlightsCustomHex: string[] = [];
		const imagesArray: string[] = [];

		//Remove undefined elements
		noteElements = noteElements.filter((x) => x !== undefined);
		//Run a loop, processing each annotation line one at the time

		for (let i = 0; i < noteElements.length; i++) {
			//Select one element to process
			let lineElements = noteElements[i];

			//Run the function to extract the transformation associated with the highlighted colour
			lineElements = this.formatColourHighlight(lineElements);

			//Extract the citation format from the settings
			if (
				lineElements.extractionSource === "zotero" ||
				lineElements.extractionSource === "zotfile"
			) {
				if (
					this.settings.highlightCitationsFormat ===
					"Only page number" &&
					lineElements.pageLabel !== undefined
				) {
					lineElements.citeKey =
						"(p. " + lineElements.pageLabel + ")";
				} else if (
					this.settings.highlightCitationsFormat === "Pandoc" &&
					lineElements.pageLabel !== undefined
				) {
					lineElements.citeKey =
						"[@" + citeKey + ", p. " + lineElements.pageLabel + "]"
				} else if (
					this.settings.highlightCitationsFormat === "Pandoc" &&
					lineElements.pageLabel === undefined
				) {
					lineElements.citeKey = "[@" + citeKey + "]";
				} else if (
					this.settings.highlightCitationsFormat === "Empty" &&
					lineElements.pageLabel !== undefined
				) {
					lineElements.citeKey = " ";
				}
			}
			//Edit the backlink to Zotero based on the settings
			if (
				this.settings.highlightCitationsLink === true &&
				lineElements.zoteroBackLink.length > 0
			) {

				if (this.settings.highlightCitationsFormat !== "Pandoc") {
					lineElements.citeKey =
						"[" +
						lineElements.citeKey +
						"]" +
						"(" +
						lineElements.zoteroBackLink +
						")";
					lineElements.zoteroBackLink =
						"[" +
						" " +
						"]" +
						"(" +
						lineElements.zoteroBackLink +
						")";
				} else {
					lineElements.citeKey =
						lineElements.citeKey +
						" [](" +
						lineElements.zoteroBackLink +
						")";
					lineElements.zoteroBackLink =
						"[" +
						" " +
						"]" +
						"(" +
						lineElements.zoteroBackLink +
						")";
				}
			} else {
				lineElements.zoteroBackLink = "";
			}



			//Extract the custom language assocaited with the highlight colour
			let colourTextBefore = lineElements.colourTextBefore;
			if (colourTextBefore == undefined) {
				colourTextBefore = "";
			}
			let colourTextAfter = lineElements.colourTextAfter;
			if (colourTextAfter == undefined) {
				colourTextAfter = "";
			}

			//Identify the headings exported by Zotero
			if (lineElements.highlightText === "Extracted Annotations") {
				lineElements.annotationType = "typeExtractedHeading";
			}

			// REPLACE COLOUR OF HIGHLIGHT/COMMENT/TAG IN THE HIGHLIGHTCOLOURED
			const highlightFormatBeforeColoured = highlightFormatBefore.replace("SELECTED_COLOUR", lineElements.highlightColour + ";")
			const commentFormatBeforeColoured = commentFormatBefore.replace("SELECTED_COLOUR", lineElements.highlightColour + ";")
			const tagFormatBeforeColoured = tagFormatBefore.replace("SELECTED_COLOUR", lineElements.highlightColour + ";")


			//FORMAT THE HEADINGS IDENTIFIED BY ZOTERO
			//Transforms headings exported by Zotero into H3 (this could be changed later)
			if (lineElements.annotationType === "typeExtractedHeading") {
				lineElements.rowEdited =
					"**" + lineElements.rowOriginal.toUpperCase() + "**";
			}

			// ADD FORMATTING TO THE HIGHLIGHTS
			if (lineElements.highlightText != "") {
				lineElements.highlightFormatted =
					highlightPrepend +
					highlightFormatBeforeColoured +
					lineElements.highlightText +
					highlightFormatAfter +
					" " +
					lineElements.citeKey +
					" ";
				lineElements.highlightFormattedNoPrepend =
					highlightFormatBeforeColoured +
					lineElements.highlightText +
					highlightFormatAfter +
					" " +
					lineElements.citeKey +
					" ";

			} else {
				lineElements.highlightFormatted = "";
				lineElements.highlightFormattedNoPrepend = ""
			}

			// ADD FORMATTING TO THE COMMENTS
			if (lineElements.commentText != "" && lineElements.highlightText != "") {
				lineElements.commentFormatted =
					commentPrepend +
					commentFormatBeforeColoured +
					lineElements.commentText +
					commentFormatAfter + " ";
				lineElements.commentFormattedNoPrepend =
					commentFormatBeforeColoured +
					lineElements.commentText +
					commentFormatAfter + " ";
			}
			//Add Citation to the comment if the highlight is empty
			else if (lineElements.commentText != "" && lineElements.highlightText == "") {
				lineElements.commentFormatted =
					commentPrepend +
					commentFormatBeforeColoured +
					lineElements.commentText +
					commentFormatAfter +
					" " +
					lineElements.zoteroBackLink +
					" ";
				lineElements.commentFormattedNoPrepend =
					commentFormatBeforeColoured +
					lineElements.commentText +
					commentFormatAfter +
					" " +
					lineElements.zoteroBackLink +
					" ";
			} else {
				lineElements.commentFormatted = "";
				lineElements.commentFormattedNoPrepend = ""
			}



			// ADD FORMATTING TO THE ZOTERO INLINE TAGS
			//if the hash is added to the tag, then remove empty spaces
			if (typeof lineElements.inlineTagsArray == 'undefined') { lineElements.inlineTagsArray = [] }

			if (this.settings.isTagHash == true) {
				for (let index = 0; index < lineElements.inlineTagsArray.length; index++) {
					lineElements.inlineTagsArray[index] = lineElements.inlineTagsArray[index].replace(/ /g, "")
				}
				//{}
			}

			const TempTag = lineElements.inlineTagsArray
				.map(i => tagPrepend + tagFormatBeforeColoured + i + tagFormatAfter);
			// if there are two tags, remove one

			//format the tags so that only the hash sign is added only if there was not one already
			for (let index = 0; index < TempTag.length; index++) {
				TempTag[index] = TempTag[index].replace("##", "#");
				//if(this.settings.isTagHash==true){TempTag[index] = TempTag[index].replace(" ", "")}
			}



			const TempTagNoPrepend = lineElements.inlineTagsArray
				.map(i => tagFormatBeforeColoured + i + tagFormatAfter);
			for (let index = 0; index < TempTagNoPrepend.length; index++) {
				TempTagNoPrepend[index] = TempTagNoPrepend[index].replace("##", "#");
				//if(this.settings.isTagHash==true){TempTagNoPrepend[index] = TempTagNoPrepend[index].replace(" ", "")}
			}


			// Check if there are any inline tags
			const allAreEmpty = (arr: string[]) => arr.every(element => element === "");

			// If there are inline tags, format them. otherwise create empty element
			if (allAreEmpty(lineElements.inlineTagsArray) == false) {
				lineElements.inlineTagsFormatted = TempTag.join(' ');
				// lineElements.inlineTagsFormatted = lineElements.inlineTagsFormatted + this.settings.tagCustomTextAfterLast;

				lineElements.inlineTagsFormattedNoPrepend = TempTagNoPrepend.join(' ');
				// lineElements.inlineTagsFormatted = lineElements.inlineTagsFormatted + this.settings.tagCustomTextAfterLast;

			} else {
				lineElements.inlineTagsFormatted = "";
				lineElements.inlineTagsFormattedNoPrepend = "";
			}

			//

			//Extract from the setting the template for exporitng the highlight/comment/tag for different colours
			if (typeof lineElements.colourTemplate == 'undefined') { lineElements.colourTemplate = this.settings.highlightExportTemplate }

			if (lineElements.colourTemplate.length == 0) { lineElements.colourTemplate = "" }

			lineElements.colourTemplateFormatted = lineElements.colourTemplate.replace("{{highlight}}", lineElements.highlightFormatted)
			lineElements.colourTemplateFormatted = lineElements.colourTemplateFormatted.replace("{{comment}}", lineElements.commentFormatted)
			lineElements.colourTemplateFormatted = lineElements.colourTemplateFormatted.replace("{{tag}}", lineElements.inlineTagsFormatted)
			//lineElements.colourTemplate = lineElements.colourTemplate + "\n"
			lineElements.colourTemplateFormatted = lineElements.colourTemplateFormatted.replace(/^\s+/g, '');

			////Extract from the setting the template for exporitng the highlight/comment/tag for different colours but without prepend signs. This can be used to create tasks/heading
			lineElements.colourTemplateNoPrepend = lineElements.colourTemplate.replace("{{highlight}}", lineElements.highlightFormattedNoPrepend)
			lineElements.colourTemplateNoPrepend = lineElements.colourTemplateNoPrepend.replace("{{comment}}", lineElements.commentFormattedNoPrepend)
			lineElements.colourTemplateNoPrepend = lineElements.colourTemplateNoPrepend.replace("{{tag}}", lineElements.inlineTagsFormattedNoPrepend)
			//lineElements.colourTemplate = lineElements.colourTemplate + "\n"
			lineElements.colourTemplateNoPrepend = lineElements.colourTemplateNoPrepend.replace(/^\s+/g, '');



			//FORMAT HIGHLIGHTED SENTENCES WITHOUT ANY COMMENT
			//OR WITHOUT ANY SPECIAL CONSIDERATIONS
			if (lineElements.annotationType === "noKey") { lineElements.rowEdited = lineElements.colourTemplateFormatted }

			//FORMAT IMAGES
			if (lineElements.annotationType === "typeImage") {
				lineElements.rowEdited = "";
				let pathImageOld = "";
				let pathImageNew = "";
				if (this.settings.imagesImport) {
					const sourceFolder = this.settings.zoteroStoragePathManual || this.pathZoteroStorage;
					if (!/^[A-Za-z0-9]+$/.test(lineElements.imagePath)) throw new Error("Invalid Zotero image key");
					pathImageOld = sourceFolder.replace(/[\\/]$/, "") + "/" + lineElements.imagePath + "/image.png";
					pathImageNew = vaultRelativePath(`${this.settings.imagesPath}/${citeKey}_${lineElements.imagePath}.png`);
					if (this.settings.imagesCopy) {
						if (await copyExternalImage(this.app, pathImageOld, pathImageNew))
							lineElements.rowEdited = `![[${citeKey}_${lineElements.imagePath}.png]] ${lineElements.citeKey}`;
					} else {
						lineElements.rowEdited = "![](file://" + encodeURI(pathImageOld) + ")" + lineElements.zoteroBackLink;
					}
				}

				//Add the comment after the image
				if (lineElements.commentText.length > 0) {
					if (
						this.settings.imagesCommentPosition == "Below the image"
					) {
						lineElements.rowEdited =
							lineElements.rowEdited +
							"\n" +
							"\n" +
							lineElements.commentFormatted +
							lineElements.inlineTagsFormatted;
					} else {
						lineElements.rowEdited =
							lineElements.commentFormatted +
							lineElements.inlineTagsFormatted +
							"\n" +
							"\n" +
							lineElements.rowEdited;
					}
				}
			}
			// MERGE HIGHLIGHT WITH THE PREVIOUS ONE ABOVE
			if (lineElements.annotationType === "typeMergeAbove") {
				noteElements[i].rowEdited = (noteElements[i - 1].rowEdited.replace(/\[.*\)/, '')).replace(/\s+$/g, '') + " " +
					lineElements.highlightFormattedNoPrepend.replace(/^\s+/g, '') +
					lineElements.commentFormatted +
					lineElements.inlineTagsFormatted



				//Add the highlighted text to the previous one
				indexRowsToBeRemoved.push(i - 1);
			}

			//PREPEND COMMENT TO THE HIGHLIGHTED SENTENCE
			//check the setting commentPrependDefault. If true, then everytime there is an highlight with a comment, prepend the comment to the highlight
			if (
				this.settings.commentPrependDefault === true &&
				lineElements.highlightText !== "" &&
				lineElements.commentText !== ""
			) {
				lineElements.annotationType = "typeCommentPrepend";
			}
			//commentPrependDefault
			if (lineElements.annotationType === "typeCommentPrepend") {
				//add the comment before the highlight
				lineElements.rowEdited =
					highlightPrepend +
					lineElements.commentFormattedNoPrepend +
					lineElements.highlightFormattedNoPrepend +
					lineElements.inlineTagsFormatted;
			}

			// 	FORMAT THE HEADERS
			//  Transform header in H1/H2/H3/H4/H5/H6 Level
			if (/typeH\d/.test(lineElements.annotationType)) {
				const lastChar =
					lineElements.annotationType[
					lineElements.annotationType.length - 1
					];
				const level = parseInt(lastChar);
				const hashes = "#".repeat(level);
				lineElements.rowEdited =
					`${hashes} ` +
					lineElements.highlightText +
					lineElements.commentText +
					lineElements.zoteroBackLink +
					lineElements.inlineTagsFormatted;
			}

			//Create Task
			if (lineElements.annotationType == "typeTask") {
				lineElements.rowEdited =
					`- [ ] ` +
					lineElements.colourTemplateNoPrepend
				// if (
				// 	lineElements.commentText !== "" &&
				// 	lineElements.highlightText !== ""
				// ) {
				// 	lineElements.rowEdited =
				// 		`- [ ] ` +
				// 		lineElements.commentFormattedNoPrepend +
				// 		" - " +
				// 		lineElements.highlightFormattedNoPrepend +
				// 		lineElements.inlineTagsFormatted;
				// } else if (
				// 	lineElements.commentText == "" &&
				// 	lineElements.highlightText !== ""
				// ) {
				// 	lineElements.rowEdited =
				// 		`- [ ] ` +
				// 		colourTextBefore +
				// 		highlightFormatBefore +
				// 		lineElements.highlightText +
				// 		highlightFormatAfter +
				// 		lineElements.zoteroBackLink +
				// 		colourTextAfter +
				// 		lineElements.inlineTagsFormatted;;
				// } else if (
				// 	lineElements.commentText !== "" &&
				// 	lineElements.highlightText === ""
				// ) {
				// 	lineElements.rowEdited =
				// 		`- [ ] ` +
				// 		commentFormatBefore +
				// 		lineElements.commentText +
				// 		commentFormatAfter +
				// 		lineElements.zoteroBackLink +
				// 		lineElements.inlineTagsFormatted;;
				// }

			}

			//FORMAT KEYWORDS
			// Add highlighted expression to KW
			if (lineElements.annotationType === "typeKeyword") {
				keywordArray.push(lineElements.highlightText);

				//remove the text of the line
				lineElements.rowEdited = "";

				//Add the line to an index of lines to be removed
				indexRowsToBeRemoved.push(i);
			}





			//Copy the edited text into an array to be exported
			noteElementsArray.push(lineElements);

		}

		// PERFORM THE FOLLOWING OPERATIONS ON THE WHOLE ARRAY

		// Remove the rows with the keywords and other rows to be removed
		if (indexRowsToBeRemoved.length) {
			for (
				let index = indexRowsToBeRemoved.length - 1;
				index >= 0;
				index--
			) {
				noteElementsArray.splice(indexRowsToBeRemoved[index], 1);
			}
		}

		//Add rowEdited into different arrays for the export
		for (let index = 0; index < noteElementsArray.length; index++) {
			const selectedLine = noteElementsArray[index];
			rowEditedArray.push(selectedLine.rowEdited);

			// Copy the rows highlighted in a certain colour into colour-specific arrays
			if (selectedLine.highlightColour === "yellow") {
				highlightsYellow.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "red") {
				highlightsRed.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "green") {
				highlightsGreen.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "purple") {
				highlightsPurple.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "black") {
				highlightsBlack.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "white") {
				highlightsWhite.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "gray") {
				highlightsGray.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "cyan") {
				highlightsCyan.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "orange") {
				highlightsOrange.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "blue") {
				highlightsBlue.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "magenta") {
				highlightsMagenta.push(selectedLine.rowEdited);
			} else if (selectedLine.highlightColour === "customHex") {
				highlightsCustomHex.push(selectedLine.rowEdited);
			}

			//Copy the images in a specific array
			if (selectedLine.annotationType === "typeImage") {
				imagesArray.push(selectedLine.rowEdited);
			}


		}

		// Add empty row in between rows if selected in the settings
		if (isDoubleSpaced) {
			for (let index = rowEditedArray.length - 1; index >= 0; index--) {
				rowEditedArray.splice(index, 0, "");
			}
		}

		//Export the different arrays with the rowEdited
		const resultsLineElements = {
			rowEditedArray: rowEditedArray,
			keywordArray: keywordArray,
			highlightsYellow: highlightsYellow,
			highlightsRed: highlightsRed,
			highlightsGreen: highlightsGreen,
			highlightsPurple: highlightsPurple,
			highlightsBlack: highlightsBlack,
			highlightsWhite: highlightsWhite,
			highlightsGray: highlightsGray,
			highlightsCyan: highlightsCyan,
			highlightsOrange: highlightsOrange,
			highlightsBlue: highlightsBlue,
			highlightsMagenta: highlightsMagenta,
			highlightsCustomHex: highlightsCustomHex,
			imagesArray: imagesArray,
			noteElements: noteElements,
		};
		return resultsLineElements;
	}

	getAnnotationType(
		annotationCommentFirstWord: string,
		annotationCommentAll: string
	) {
		const {
			keyMergeAbove,
			keyCommentPrepend,
			keyH1,
			keyH2,
			keyH3,
			keyH4,
			keyH5,
			keyH6,
			keyKeyword,
			keyTask,
		} = this.settings;

		//Take the lower cap version
		annotationCommentFirstWord = annotationCommentFirstWord.toLowerCase();

		let annotationType = "noKey";
		if (
			annotationCommentFirstWord === keyMergeAbove.toLowerCase() ||
			annotationCommentAll === keyMergeAbove
		) {
			annotationType = "typeMergeAbove";
		} else if (
			annotationCommentFirstWord === keyCommentPrepend.toLowerCase()
		) {
			annotationType = "typeCommentPrepend";
		} else if (annotationCommentFirstWord === keyH1.toLowerCase()) {
			annotationType = "typeH1";
		} else if (annotationCommentFirstWord === keyH2.toLowerCase()) {
			annotationType = "typeH2";
		} else if (annotationCommentFirstWord === keyH3.toLowerCase()) {
			annotationType = "typeH3";
		} else if (annotationCommentFirstWord === keyH4.toLowerCase()) {
			annotationType = "typeH4";
		} else if (annotationCommentFirstWord === keyH5.toLowerCase()) {
			annotationType = "typeH5";
		} else if (annotationCommentFirstWord === keyH6.toLowerCase()) {
			annotationType = "typeH6";
		}
		if (annotationCommentAll === keyH1.toLowerCase()) {
			annotationType = "typeH1";
		} else if (annotationCommentAll === keyH2.toLowerCase()) {
			annotationType = "typeH2";
		} else if (annotationCommentAll === keyH3.toLowerCase()) {
			annotationType = "typeH3";
		} else if (annotationCommentAll === keyH4.toLowerCase()) {
			annotationType = "typeH4";
		} else if (annotationCommentAll === keyH5.toLowerCase()) {
			annotationType = "typeH5";
		} else if (annotationCommentAll === keyH6.toLowerCase()) {
			annotationType = "typeH6";
		} else if (
			annotationCommentAll === keyKeyword.toLowerCase() ||
			annotationCommentFirstWord === keyKeyword.toLowerCase()
		) {
			annotationType = "typeKeyword";
		} else if (
			annotationCommentAll === keyTask.toLowerCase() ||
			annotationCommentFirstWord === keyTask.toLowerCase()
		) {
			annotationType = "typeTask";
		}
		return annotationType;
	}

	async extractAnnotation(selectedEntry: Reference, noteTitleFull: string) {
		this.noteElements = [];
		this.userNoteElements = [];
		this.keyWordArray = [];
		let extractedAnnotations = "";
		let extractedAnnotationsYellow = "";
		let extractedAnnotationsRed = "";
		let extractedAnnotationsGreen = "";
		let extractedAnnotationsBlue = "";
		let extractedAnnotationsPurple = "";
		let extractedAnnotationsBlack = "";
		let extractedAnnotationsWhite = "";
		let extractedAnnotationsGray = "";
		let extractedAnnotationsCyan = "";
		let extractedAnnotationsOrange = "";
		let extractedAnnotationsMagenta = "";
		let extractedAnnotationsCustomHex = "";
		let extractedImages = "";
		let extractedUserNote = "";

		//Check the path to the data folder
		if (selectedEntry.attachments[0] !== undefined) {
			//identify the folder on the local computer where zotero/storage is found
			//first look into the same path as the pdf attachment
			let pathZoteroStorage = "";
			let zoteroBuildWindows: boolean = undefined;



			//check if the base path where the attachment is stored is in Zotero/storage
			const zoteroStorageMac = new RegExp(
				/.+?(?=Zotero\/storage)Zotero\/storage\//gm
			);

			if (zoteroStorageMac.test(selectedEntry.attachments[0].path)) {
				pathZoteroStorage = String(
					selectedEntry.attachments[0].path.match(zoteroStorageMac)
				);
				zoteroBuildWindows = false;
			}

			const zoteroStorageWindows = new RegExp(
				/.+?(?=Zotero\\storage\\)Zotero\\storage\\/gm
			);

			if (zoteroStorageWindows.test(selectedEntry.attachments[0].path)) {
				pathZoteroStorage = String(
					selectedEntry.attachments[0].path.match(
						zoteroStorageWindows
					)
				);
				zoteroBuildWindows = true;
			}

			if (
				pathZoteroStorage.length == 0 &&
				this.settings.zoteroStoragePathManual.length > 0
			) {
				pathZoteroStorage = this.settings.zoteroStoragePathManual;
				if (pathZoteroStorage.toLowerCase().endsWith("\\zotero")) {
					pathZoteroStorage = pathZoteroStorage + "\\storage\\";
				}
				if (pathZoteroStorage.toLowerCase().endsWith("\\zotero\\")) {
					pathZoteroStorage = pathZoteroStorage + "storage\\";
				}
				if (pathZoteroStorage.toLowerCase().endsWith("/zotero")) {
					pathZoteroStorage = pathZoteroStorage + "/storage/";
				}
				if (pathZoteroStorage.toLowerCase().endsWith("/zotero/")) {
					pathZoteroStorage = pathZoteroStorage + "storage/";
				}
			}
			this.pathZoteroStorage = pathZoteroStorage;
			this.zoteroBuildWindows = zoteroBuildWindows;
		}

		//run the function to parse the annotation for each note (there could be more than one)
		let noteElements: AnnotationElements[] = [];
		let userNoteElements: AnnotationElements[] = [];
		if (selectedEntry.notes.length > 0) {
			for (
				let indexNote = 0;
				indexNote < selectedEntry.notes.length;
				indexNote++
			) {
				let note = selectedEntry.notes[indexNote].note;


				// Remove special characters that would break the replacement of the text in the template
				//lineElements.rowEdited = lineElements.rowEdited.replaceAll("$>", '$$');
				note = note.replaceAll("$&", '$ &');

				//Identify the extraction Type (Zotero vs. Zotfile)
				let extractionType = undefined;

				if (decodeLegacyEscapes(note).includes("<span class=")) {
					extractionType = "Zotero";
				} else if (
					decodeLegacyEscapes(note).includes(
						'<a href="zotero://open-pdf/library/'
					)
				) {
					extractionType = "Zotfile";
				}
				//Identify manual notes (not extracted from PDF) extracted from zotero
				else if (decodeLegacyEscapes(note).includes("div data-schema-version")) {
					extractionType = "UserNote";
				} else {
					extractionType = "Other";
				}
				let noteElementsSingle: AnnotationElements[] = []; // array of elements
				if (extractionType === "Zotero") {
					noteElementsSingle =
						this.parseAnnotationLinesintoElementsZotero(note);
					noteElements = noteElements.concat(noteElementsSingle); //concatenate the annotation element to the next one
				}

				if (extractionType === "Zotfile") {
					noteElementsSingle =
						this.parseAnnotationLinesintoElementsZotfile(note);

					noteElements = noteElements.concat(noteElementsSingle); //concatenate the annotation element to the next one
				}

				if (
					extractionType === "UserNote" ||
					extractionType === "Other"
				) {
					noteElementsSingle =
						this.parseAnnotationLinesintoElementsUserNote(note);
					userNoteElements =
						userNoteElements.concat(noteElementsSingle); //concatenate the annotation element to the next one
				}
				this.noteElements = noteElements;
				this.userNoteElements = userNoteElements;
			}




			//Run the function to edit each line
			const resultsLineElements = await this.formatNoteElements(
				this.noteElements,
				selectedEntry.citationKey
			);

			this.keyWordArray = resultsLineElements.keywordArray;

			//Create the annotation by merging the individial elements of rowEditedArray. Do the same for the colour
			extractedAnnotations =
				resultsLineElements.rowEditedArray.join("\n");
			extractedAnnotationsYellow =
				resultsLineElements.highlightsYellow.join("\n");
			extractedAnnotationsRed =
				resultsLineElements.highlightsRed.join("\n");
			extractedAnnotationsGreen =
				resultsLineElements.highlightsGreen.join("\n");
			extractedAnnotationsBlue =
				resultsLineElements.highlightsBlue.join("\n");
			extractedAnnotationsPurple =
				resultsLineElements.highlightsPurple.join("\n");
			extractedAnnotationsBlack =
				resultsLineElements.highlightsBlack.join("\n");
			extractedAnnotationsWhite =
				resultsLineElements.highlightsWhite.join("\n");
			extractedAnnotationsGray =
				resultsLineElements.highlightsGray.join("\n");
			extractedAnnotationsCyan =
				resultsLineElements.highlightsCyan.join("\n");
			extractedAnnotationsOrange =
				resultsLineElements.highlightsOrange.join("\n");
			extractedAnnotationsMagenta =
				resultsLineElements.highlightsMagenta.join("\n");
			extractedAnnotationsCustomHex =
				resultsLineElements.highlightsCustomHex.join("\n");
			extractedImages = resultsLineElements.imagesArray.join("\n");
			//Creates an array with the notes from the user
			const extractedUserNoteArray = Array.from(
				Object.values(this.userNoteElements),
				(note) => note.rowEdited
			);
			extractedUserNote = extractedUserNoteArray.join("\n");
		}

		//Export both the extracted annotations, user annotation, and the keywords extracted in the object extractedNote
		const extractedNote = {
			extractedAnnotations: extractedAnnotations,
			extractedUserNote: extractedUserNote,
			extractedKeywords: this.keyWordArray,
			extractedAnnotationsYellow: extractedAnnotationsYellow,
			extractedAnnotationsRed: extractedAnnotationsRed,
			extractedAnnotationsGreen: extractedAnnotationsGreen,
			extractedAnnotationsBlue: extractedAnnotationsBlue,
			extractedAnnotationsPurple: extractedAnnotationsPurple,
			extractedAnnotationsBlack: extractedAnnotationsBlack,
			extractedAnnotationsWhite: extractedAnnotationsWhite,
			extractedAnnotationsGray: extractedAnnotationsGray,
			extractedAnnotationsCyan: extractedAnnotationsCyan,
			extractedAnnotationsOrange: extractedAnnotationsOrange,
			extractedAnnotationsMagenta: extractedAnnotationsMagenta,
			extractedAnnotationsCustomHex: extractedAnnotationsCustomHex,
			extractedImages: extractedImages,
			noteElements: this.noteElements,
		};
		return extractedNote;
	}

	parseCollection(
		selectedEntry: Reference,
		data: BibData,
		metadata: string
	) {
		//Create object with all the collections
		const exportedCollections = data.collections;

		//identify the ID and key of the item
		const selectedID = selectedEntry.itemID == null ? "" : String(selectedEntry.itemID);
		const selectedKey = selectedEntry.itemKey == null ? "" : String(selectedEntry.itemKey);

		//Create empty array to store information about the collections of the item
		let collectionArray: string[] = [];

		//Create empty array to store information about the parent of the collections of the item
		const collectionParentCode: string[] = [];
		let collectionParentArray: string[] = [];
		const collectionParentParent: string[] = [];

		//identify the number of collections in the data
		const collectionKeys: string[] = Object.keys(exportedCollections);

		//loop through the collections and search for the ID or key of the selected reference
		for (
			let indexCollection = 0;
			indexCollection < collectionKeys.length;
			indexCollection++
		) {
			const collectionName =
				exportedCollections[collectionKeys[indexCollection]].name;
			const collectionItem =
				exportedCollections[collectionKeys[indexCollection]].items;
			const collectionParent =
				exportedCollections[collectionKeys[indexCollection]].parent;
			if (
				(selectedID !== "" && collectionItem.includes(selectedID)) ||
				(selectedKey !== "" && collectionItem.includes(selectedKey))
			) {
				collectionArray.push(collectionName);
				collectionParentCode.push(collectionParent);
			}
		}

		//loop through the collections and search for the name of the parent collection
		if (collectionParentCode.length > 0) {
			for (
				let indexCollection = 0;
				indexCollection < collectionKeys.length;
				indexCollection++
			) {
				if (
					collectionParentCode.includes(
						exportedCollections[collectionKeys[indexCollection]].key
					)
				) {
					collectionParentArray.push(
						exportedCollections[collectionKeys[indexCollection]]
							.name
					);
				}
			}
		}

		//loop through the collections and search for the name of the grandparent collection
		if (collectionParentParent.length > 0) {
			for (
				let indexCollection = 0;
				indexCollection < collectionKeys.length;
				indexCollection++
			) {
				if (
					collectionParentParent.includes(
						exportedCollections[collectionKeys[indexCollection]].key
					)
				) {
					collectionParentArray.push(
						exportedCollections[collectionKeys[indexCollection]]
							.name
					);
				}
			}
		}

		//Add Collection to Collection Parent
		collectionParentArray = collectionParentArray.concat(collectionArray);

		//Sort the collections in alphabetical order
		collectionArray = collectionArray.sort();
		collectionParentArray = collectionParentArray.sort();

		//add a space after the divided if it is not present
		let divider = this.settings.multipleFieldsDivider;
		if (divider.slice(-1) !== " ") {
			divider = divider + " ";
		}

		//Replace the keywords in the metadata
		if (collectionArray.length > 0) {
			const collectionArrayBraket = collectionArray.map(makeWiki);
			metadata = replaceTemplate(
				metadata,
				`[[{{collections}}]]`,
				String(collectionArrayBraket.join(divider))
			);

			const collectionArrayQuotes = collectionArray.map(makeQuotes);
			metadata = replaceTemplate(
				metadata,
				`"{{collections}}"`,
				String(collectionArrayQuotes.join(divider))
			);

			const collectionArrayTags = collectionArray.map(makeTags);
			metadata = replaceTemplate(
				metadata,
				`#{{collections}}`,
				String(collectionArrayTags.join(divider))
			);

			metadata = replaceTemplate(
				metadata,
				`{{collections}}`,
				String(collectionArray.join(divider))
			);
			metadata = replaceTemplate(
				metadata,
				`{{collectionsYamlWikiList}}`,
				String(
					collectionArray
						.map((collection) => `- "${makeWiki(collection)}"`)
						.join("\n")
				)
			);
		}

		if (collectionParentArray.length > 0) {
			const collectionParentArrayBraket =
				collectionParentArray.map(makeWiki);
			metadata = replaceTemplate(
				metadata,
				`[[{{collectionsParent}}]]`,
				String(collectionParentArrayBraket.join(divider))
			);

			const collectionParentArrayQuotes =
				collectionParentArray.map(makeQuotes);
			metadata = replaceTemplate(
				metadata,
				`"{{collectionsParent}}"`,
				String(collectionParentArrayQuotes.join(divider))
			);

			const collectionParentArrayTags =
				collectionParentArray.map(makeTags);
			metadata = replaceTemplate(
				metadata,
				`#{{collectionsParent}}`,
				String(collectionParentArrayTags.join(divider))
			);
			metadata = replaceTemplate(
				metadata,
				`{{collectionsParent}}`,
				String(collectionParentArray.join(divider))
			);
		}
		return metadata;
	}

	// Function to extract the notes added manually

	// Function to import the right template

	importTemplate() {
		let template = templatePlain;
		if (this.settings.templateType === "Plain") {
			template = templatePlain;
		} else if (this.settings.templateType === "Admonition") {
			template = templateAdmonition;
		} else if (this.settings.templateType === "Properties") {
			template = templateProperties;
		} else if (this.settings.templateType === "Custom") {
			template = this.settings.templateContent;
		}

		return template;
	}

	compareOldNewNote(
		existingNote: string,
		newNote: string,
		authorKey: string
	) {
		if (this.settings.saveManualEdits === "Select Section") {
			const start = this.settings.saveManualEditsStart;
			const end = this.settings.saveManualEditsEnd;
			const bounds = (text: string) => {
				const from = start ? text.indexOf(start) : 0;
				const to = end ? text.indexOf(end, from + start.length) : text.length;
				if (from < 0 || to < 0) {
					throw new Error("Cannot preserve the selected section. Check the start and end markers in the note and template.");
				}
				return [from, to + end.length];
			};
			const [oldStart, oldEnd] = bounds(existingNote);
			const [newStart, newEnd] = bounds(newNote);
			return newNote.slice(0, newStart) + existingNote.slice(oldStart, oldEnd) + newNote.slice(newEnd);
		}

		authorKey = escapeRegExp(authorKey);
		//Find the position of the line breaks in the old note
		const newLineRegex = RegExp(/\n/gm);
		const positionNewLine: number[] = [];
		let match = undefined;
		while ((match = newLineRegex.exec(existingNote))) {
			positionNewLine.push(match.index);
		}

		//Create an array to record where in the old note the matches with the new note are found
		const positionOldNote: number[] = [0];
		//Create an array to record which sentences of the new note need to be stored in the old note and their position in the old note
		const newNoteInsertText: string[] = [];
		const newNoteInsertPosition: number[] = [];

		//Split the new note into sentences
		const newNoteArray = newNote.split("\n");

		//Remove markdown formatting from the beginning and end of each line

		//loop through each of the lines extracted in the note
		for (
			let indexLines = 0;
			indexLines < newNoteArray.length;
			indexLines++
		) {
			let segmentWhole = "";
			let segmentFirstHalf = "";
			let segmentSecondHalf = "";
			let segmentFirstQuarter = "";
			let segmentSecondQuarter = "";
			let segmentThirdQuarter = "";
			let segmentFourthQuarter = "";
			//Create an array to record where in the old note the matches with the new note are found
			const positionArray: number[] = [-1];

			// Select the line to be searched

			//Remove formatting added by Zotero Lib View at the beginning of the line
			let selectedNewLine = newNoteArray[indexLines];
			selectedNewLine = selectedNewLine.trim();
			selectedNewLine = selectedNewLine.replace(/^- /gm, "");
			selectedNewLine = selectedNewLine.replace(/^> /gm, "");
			selectedNewLine = selectedNewLine.replace(/^=/gm, "");
			selectedNewLine = selectedNewLine.replace(/^\**/gm, "");
			selectedNewLine = selectedNewLine.replace(/^\*/gm, "");
			selectedNewLine = selectedNewLine.replace(/^"/gm, "");

			//Remove the authorkey at the end of the line
			const authorKey_Zotero = new RegExp(
				"\\(" + authorKey + ", \\d+, p. \\d+\\)$"
			);
			const authorKey_Zotfile = new RegExp(
				"\\(" + authorKey + " \\d+:\\d+\\)$"
			);
			selectedNewLine = selectedNewLine.replace(authorKey_Zotero, "");
			selectedNewLine = selectedNewLine.replace(authorKey_Zotfile, "");

			//Remove formatting added by Zotero Lib View at the end of the line
			selectedNewLine = selectedNewLine.replace(/=$/gm, "");
			selectedNewLine = selectedNewLine.replace(/\**$/gm, "");
			selectedNewLine = selectedNewLine.replace(/\*$/gm, "");
			selectedNewLine = selectedNewLine.replace(/"$/gm, "");

			//Calculate the length of the highlighted text
			if (selectedNewLine == undefined) {
				continue;
			}

			const lengthExistingLine = selectedNewLine.length;
			//Calculate the length of the comment text
			if (lengthExistingLine === 0) {
				continue;
			}

			//CHECK THE PRESENCE OF THE HIGHLIGHTED TEXT IN THE EXISTING ONE

			//Check if the entire line (or part of the line for longer lines) are found in the existing note
			if (lengthExistingLine > 1 && lengthExistingLine < 30) {
				segmentWhole = selectedNewLine;
				positionArray.push(existingNote.indexOf(segmentWhole));
			} else if (lengthExistingLine >= 30 && lengthExistingLine < 150) {
				segmentFirstHalf = selectedNewLine.substring(
					0,
					lengthExistingLine / 2
				);
				positionArray.push(existingNote.indexOf(segmentFirstHalf));

				segmentSecondHalf = selectedNewLine.substring(
					lengthExistingLine / 2 + 1,
					lengthExistingLine
				);
				positionArray.push(existingNote.indexOf(segmentSecondHalf));
			} else if (lengthExistingLine >= 150) {
				segmentFirstQuarter = selectedNewLine.substring(
					0,
					lengthExistingLine / 4
				);
				positionArray.push(existingNote.indexOf(segmentFirstQuarter));

				segmentSecondQuarter = selectedNewLine.substring(
					lengthExistingLine / 4 + 1,
					lengthExistingLine / 2
				);
				positionArray.push(existingNote.indexOf(segmentSecondQuarter));

				segmentThirdQuarter = selectedNewLine.substring(
					lengthExistingLine / 2 + 1,
					(3 * lengthExistingLine) / 4
				);
				positionArray.push(existingNote.indexOf(segmentThirdQuarter));

				segmentFourthQuarter = selectedNewLine.substring(
					(3 * lengthExistingLine) / 4 + 1,
					lengthExistingLine
				);
				positionArray.push(existingNote.indexOf(segmentFourthQuarter));
			}

			// if a match if found with the old note, set foundOld to TRUE
			if (Math.max(...positionArray) > -1) {
				//record the position of the found line in the old note
				const positionOldNoteMax = Math.max(...positionArray);
				positionOldNote.push(positionOldNoteMax);
			}
			// if a match if not found with the old note, set foundOld to FALSE and set positionOld to the position in the old note where the line break is found
			if (Math.max(...positionArray) === -1) {
				const positionOldNoteMax = Math.max(...positionOldNote);
				newNoteInsertText.push(newNoteArray[indexLines]);
				newNoteInsertPosition.push(
					positionNewLine.find(pos => pos > positionOldNoteMax) ?? existingNote.length
				);
			}
		}

		let doubleSpaceAdd = "";
		if (this.settings.isDoubleSpaced) {
			doubleSpaceAdd = "\n";
		}

		//Add the new annotations into the old note
		for (
			let indexNoteElements = newNoteInsertText.length - 1;
			indexNoteElements >= 0;
			indexNoteElements--
		) {
			const insertText = newNoteInsertText[indexNoteElements];
			const insertPosition = newNoteInsertPosition[indexNoteElements];
			existingNote =
				existingNote.slice(0, insertPosition) +
				doubleSpaceAdd +
				"\n" +
				insertText +
				existingNote.slice(insertPosition);
		}
		return existingNote;
	}

	async createNote(
		selectedEntry: Reference,
		data: BibData,
		paths = this.planNoteWrites(data, [selectedEntry]),
	) {
		const noteTitleFull = paths.get(selectedEntry);
		if (!noteTitleFull || noteTitleFull !== this.prepareNotePath(selectedEntry)) {
			throw new Error("Note path changed during import. Please retry.");
		}
		const authorKey = selectedEntry.authorKey;
		const existing = await this.app.vault.adapter.exists(noteTitleFull)
			? await this.app.vault.adapter.read(noteTitleFull) : null;
		if (existing !== null) {
			const storedKey = existing.match(/^[ \t]*-\s*\*\*CiteKey\*\*:[ \t]*(\S+)/im)?.[1]
				|| existing.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1].match(/^cit(?:e|ation)\s*key:[ \t]*["']?([^"'\s]+)/im)?.[1];
			// Older templates could leave the lowercase citekey placeholder unresolved.
			if (storedKey && !/^\{\{cit(?:e|ation)key\}\}$/i.test(storedKey) && storedKey !== selectedEntry.citationKey) {
				throw new Error("Note belongs to " + storedKey + ": " + noteTitleFull);
			}
		}

		// Collect debug output only when explicitly enabled.
		const bugout = new DebugLog(this.settings.debugMode);

		//Load Template
		const templateNote = this.importTemplate();
		bugout.log("Template: \n" + templateNote);

		//Create the metadata
		let litnote: string = this.parseMetadata(selectedEntry, templateNote);
		bugout.log(selectedEntry);

		//Extract the list of collections
		litnote = this.parseCollection(selectedEntry, data, litnote);


		//Extract the annotation and the keyword from the text
		const resultAnnotations = await this.extractAnnotation(
			selectedEntry,
			noteTitleFull
		);
		bugout.log(resultAnnotations.noteElements);


		//Replace annotations in the template
		litnote = litnote.replace(
			"{{PDFNotes}}",
			resultAnnotations.extractedAnnotations
		);
		litnote = litnote.replace(
			"{{UserNotes}}",
			resultAnnotations.extractedUserNote
		);


		litnote = litnote.replace(
			"{{Yellow}}",
			resultAnnotations.extractedAnnotationsYellow
		);
		litnote = litnote.replace(
			"{{Red}}",
			resultAnnotations.extractedAnnotationsRed
		);
		litnote = litnote.replace(
			"{{Green}}",
			resultAnnotations.extractedAnnotationsGreen
		);
		litnote = litnote.replace(
			"{{Blue}}",
			resultAnnotations.extractedAnnotationsBlue
		);
		litnote = litnote.replace(
			"{{Purple}}",
			resultAnnotations.extractedAnnotationsPurple
		);
		litnote = litnote.replace(
			"{{Black}}",
			resultAnnotations.extractedAnnotationsBlack
		);
		litnote = litnote.replace(
			"{{White}}",
			resultAnnotations.extractedAnnotationsWhite
		);
		litnote = litnote.replace(
			"{{Gray}}",
			resultAnnotations.extractedAnnotationsGray
		);
		litnote = litnote.replace(
			"{{Cyan}}",
			resultAnnotations.extractedAnnotationsCyan
		);
		litnote = litnote.replace(
			"{{Orange}}",
			resultAnnotations.extractedAnnotationsOrange
		);
		litnote = litnote.replace(
			"{{Magenta}}",
			resultAnnotations.extractedAnnotationsMagenta
		);
		litnote = litnote.replace(
			"{{CustomHex}}",
			resultAnnotations.extractedAnnotationsCustomHex
		);
		litnote = litnote.replace(
			"{{Images}}",
			resultAnnotations.extractedImages
		);

		let extractedKeywords = resultAnnotations.extractedKeywords;
		if (extractedKeywords == undefined) {
			extractedKeywords = [];
		}

		// Join the tags in the metadata with the tags extracted in the text and replace them in the text
		litnote = replaceTagList(
			selectedEntry,
			extractedKeywords,
			litnote,
			this.settings.multipleFieldsDivider
		);

		//delete the missing fields in the metadata
		const missingFieldSetting = this.settings.missingfield;
		litnote = replaceMissingFields(
			litnote,
			missingFieldSetting,
			this.settings.missingfieldreplacement
		);
		if (existing !== null && this.settings.saveManualEdits !== "Overwrite Entire Note") {
			try {
				litnote = this.compareOldNewNote(existing, litnote, authorKey);
			} catch (error) {
				throw new Error(noteTitleFull + ": " + (error instanceof Error ? error.message : String(error)));
			}
		}

		//Export the file
		bugout.log("NoteTitleFull: " + noteTitleFull);
		bugout.log("Final Note: " + litnote);
		bugout.log(this.settings);
		if (this.settings.debugMode === true) {
			bugout.downloadLog();
		}
		await this.writeNote(noteTitleFull, litnote, existing);
		if (this.settings.pdfCopyOnNoteCreate === true) {
			await this.syncReferencePdfsOnNoteCreate(selectedEntry);
		}
		new Notice(`Imported ${selectedEntry.citationKey}!`);
	}


	async writeNote(path: string, content: string, original?: string | null) {
		const notePath = vaultRelativePath(path);
		const folder = notePath.split("/").slice(0, -1).join("/");
		if (folder && !await this.app.vault.adapter.exists(folder)) await this.app.vault.adapter.mkdir(folder);
		const existing = this.app.vault.getAbstractFileByPath(notePath);
		const conflict = () => new Error("Note changed during import. Please retry: " + notePath);
		if (existing instanceof TFile) {
			await this.app.vault.process(existing, current => {
				if (original !== undefined && original !== current) throw conflict();
				return content;
			});
		} else {
			if (typeof original === "string") throw conflict();
			await this.app.vault.create(notePath, content);
		}
	}

	async updateCurrentNote() {
		const currentFile = this.app.workspace.getActiveFile();
		if (!currentFile) { new Notice("Open a literature note first"); return; }
		const data = await this.loadBibData();
		if (!data) return;
		const citeKey = parseCiteKeyFromNoteName(currentFile.name, this.settings.exportTitle + ".md");
		const exactEntry = this.buildLibraryEntries(data).find(entry => entry.notePathShort === currentFile.path);
		const entry = exactEntry?.rawEntry || data.items.find(item => item.citationKey === citeKey);
		if (!entry) { new Notice("Cannot find this note in the library"); return; }
		await this.createNote(entry, data);
	}

	runTask(task: Promise<unknown>): void {
		void task.catch((error: unknown) => new Notice(error instanceof Error ? error.message : "Operation failed"));
	}

}

// Helper functions for Zotero Lib View
function discoverLibraryFieldNames(data: BibData): string[] {
	if (data == null || !Array.isArray(data.items)) return [];
	const fields = new Set<string>();
	for (const item of data.items) {
		if (item == null || typeof item !== "object") continue;
		for (const key of Object.keys(item)) {
			if (EXCLUDED_DYNAMIC_LIBRARY_FIELDS.has(key)) continue;
			fields.add(key);
		}
	}
	return Array.from(fields).sort((a, b) => a.localeCompare(b));
}

function discoverLibrarySubFields(data: BibData): Record<string, string[]> {
	const result = new Map<string, Set<string>>();
	for (const item of data.items) {
		for (const [key, value] of Object.entries(item)) {
			const candidate: unknown = Array.isArray(value) ? (value as unknown[])[0] : value;
			if (!isRecord(candidate)) continue;
			const fields = result.get(key) || new Set<string>();
			Object.keys(candidate).forEach(field => fields.add(field));
			result.set(key, fields);
		}
	}
	return Object.fromEntries(Array.from(result, ([key, fields]) => [key, Array.from(fields).sort()]));
}
function collectLibrarySearchValues(value: unknown, results: string[]) {
	if (value == null) return;
	if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
		results.push(String(value));
		return;
	}
	if (Array.isArray(value)) {
		(value as unknown[]).forEach(item => collectLibrarySearchValues(item, results));
		return;
	}
	if (isRecord(value)) {
		Object.values(value).forEach(item => collectLibrarySearchValues(item, results));
	}
}

function normalizeDivider(divider: string): string {
	if (divider && divider.slice(-1) !== " ") return divider + " ";
	return divider || "; ";
}

function normalizeItemTypeForLibrary(itemType: string): string {
	switch (itemType) {
		case "journalArticle": return "Article";
		case "book": return "Book";
		case "bookSection": return "Chapter";
		case "conferencePaper": return "Conference";
		case "thesis": return "Thesis";
		case "webpage": return "Web";
		case "report": return "Report";
		default: return itemType ? itemType.charAt(0).toUpperCase() + itemType.slice(1) : "";
	}
}

function normalizeYearForLibrary(date: string): string {
	if (!date) return "";
	const match = date.match(/\d{4}/);
	return match ? match[0] : "";
}

function getTagsForLibraryEntry(entry: Reference): string[] {
	if (!entry.tags || !Array.isArray(entry.tags)) return [];
	return entry.tags.map(t => t.tag).filter(t => !!t);
}

function getParentCollectionsForLibraryEntry(entry: Reference, data: BibData, divider: string): string {
	return getCollectionNameListForLibraryEntry(entry, data, divider, true).join(divider);
}

function getCollectionNameListForLibraryEntry(entry: Reference, data: BibData, divider: string, parentsOnly: boolean): string[] {
	const selectedID = entry.itemID == null ? "" : String(entry.itemID);
	const selectedKey = entry.itemKey == null ? "" : String(entry.itemKey);
	const exportedCollections = data?.collections;
	const directCollections = Array.isArray(entry.collections)
		? entry.collections.map(item => formatLibraryFieldValue(item, divider)).filter(Boolean)
		: formatLibraryFieldValue(entry.collections, divider)
			.split(divider.trim() || ";")
			.map(item => item.trim())
			.filter(Boolean);
	if ((selectedID === "" && selectedKey === "") || exportedCollections == null) {
		return parentsOnly ? [] : directCollections;
	}

	const collections = Object.values(exportedCollections);
	const collectionsByKey = new Map<string, Collection>();
	collections.forEach((collection: Collection) => {
		if (collection?.key != null) collectionsByKey.set(String(collection.key), collection);
	});

	const matchedCollections = collections
		.filter((collection: Collection) => {
			if (!Array.isArray(collection?.items)) return false;
			const normalizedItems = collection.items.map((item: unknown) => String(item));
			return (selectedID !== "" && normalizedItems.includes(selectedID)) ||
				(selectedKey !== "" && normalizedItems.includes(selectedKey));
		});

	const selectedCollections = new Map<string, Collection>();
	const addCollection = (collection: Collection) => {
		if (collection == null) return;
		const key = collection.key != null ? String(collection.key) : String(collection.name || "");
		if (key !== "") selectedCollections.set(key, collection);
	};

	matchedCollections.forEach((collection: Collection) => {
		if (!parentsOnly) addCollection(collection);
		let parentKey = collection?.parent == null ? "" : String(collection.parent);
		const seenParentKeys = new Set<string>();
		while (parentKey !== "") {
			if (seenParentKeys.has(parentKey)) break;
			seenParentKeys.add(parentKey);
			const parentCollection = collectionsByKey.get(parentKey);
			if (parentCollection == null) break;
			addCollection(parentCollection);
			parentKey = parentCollection.parent == null ? "" : String(parentCollection.parent);
		}
	});

	const collectionNames = Array.from(selectedCollections.values())
		.map((collection: Collection) => collection?.name)
		.filter((name: unknown): name is string => typeof name === "string" && name.trim() !== "")
		.sort((first, second) => first.localeCompare(second));

	return collectionNames.length > 0 ? collectionNames : parentsOnly ? [] : directCollections;
}

function formatPrimaryCreatorListForLibrary(creators: Creator[], divider: string, nameFormat: string): string {
	if (!creators || creators.length === 0) return "";
	const list = creators.filter(c => c.creatorType === "author" || c.creatorType === "editor").map(c => {
		if (c.name) return c.name;
		let name = nameFormat;
		name = name.replace("{{lastName}}", c.lastName || "");
		name = name.replace("{{firstName}}", c.firstName || "");
		return name.trim();
	});
	if (list.length === 0) return "";
	if (list.length === 1) return list[0];
	if (list.length === 2) return list[0] + divider + list[1];
	return list[0] + " et al.";
}

function formatLibraryFieldValue(value: unknown, divider: string, mappingProperty?: string): string {
	if (value == null) return "";
	if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
		let str = String(value);
		if (typeof value === "string") {
			str = str.replace(/<\/?[^>]+(>|$)/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
		}
		return str.trim();
	}
	if (Array.isArray(value)) {
		return (value as unknown[]).map(item => formatLibraryFieldValue(item, divider, mappingProperty)).filter(item => item !== "").join(divider);
	}
	if (isRecord(value)) {
		if (typeof value.firstName === "string" || typeof value.lastName === "string") {
			return [value.firstName || "", value.lastName || ""].join(" ").trim();
		}
		if (mappingProperty && (typeof value[mappingProperty] === "string" || typeof value[mappingProperty] === "number")) {
			return formatLibraryFieldValue(value[mappingProperty], divider, mappingProperty);
		}
		const candidateKeys = ["note", "path", "tag", "name", "title", "label", "key", "citationKey", "itemKey", "uri", "url"];
		for (const key of candidateKeys) {
			if (typeof value[key] === "string" || typeof value[key] === "number") {
				return formatLibraryFieldValue(value[key], divider, mappingProperty);
			}
		}
		try {
			return JSON.stringify(value);
		} catch {
			return "";
		}
	}
	return "";
}

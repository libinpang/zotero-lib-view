import type ZoteroLibraryPlugin from "./main";
import { App, Modal, Notice, setIcon } from "obsidian";
import {
	executePdfSyncPlan,
	formatByteSize,
	formatShortTimestamp,
	inspectPdfAttachmentsForReferences,
	shortHash,
	type PdfAttachmentSourceKind,
	type PdfInspectionResult,
	type PdfSyncAction,
	type PdfSyncStatus,
	type VaultPdfIndex,
} from "./pdf-sync";
import type { Reference } from "./types";

type ModalFilterTab = "all" | "missing" | "inconsistent" | "consistent" | "unresolved";

export interface PdfSyncModalOptions {
	references?: Reference[];
	scopeLabel?: string;
}

function sourceKindLabel(kind: PdfAttachmentSourceKind): string {
	switch (kind) {
		case "storage": return "Zotero Storage";
		case "linked-file": return "Linked File";
		case "linked-url": return "Linked URL";
		case "local-api": return "Local API";
	}
}

function statusMeta(status: PdfSyncStatus): { label: string; tone: string } {
	switch (status) {
		case "missing": return { label: "Ready to Copy", tone: "missing" };
		case "identical": return { label: "Consistent", tone: "consistent" };
		case "identical-elsewhere": return { label: "In Vault (Other Path)", tone: "consistent" };
		case "linked-in-vault": return { label: "Linked in Vault", tone: "linked" };
		case "different": return { label: "Inconsistent", tone: "conflict" };
		case "different-elsewhere": return { label: "Name Conflict (Differs)", tone: "conflict" };
		case "unresolved": return { label: "Unresolved", tone: "error" };
	}
}

function matchesTab(item: PdfInspectionResult, tab: ModalFilterTab): boolean {
	if (tab === "all") return true;
	if (tab === "missing") return item.status === "missing";
	if (tab === "inconsistent") return item.status === "different" || item.status === "different-elsewhere";
	if (tab === "consistent") {
		return item.status === "identical" || item.status === "identical-elsewhere" || item.status === "linked-in-vault";
	}
	return item.status === "unresolved";
}

function availableActionsForItem(item: PdfInspectionResult): Array<{ value: PdfSyncAction; label: string }> | null {
	if (item.status === "missing") {
		return [
			{ value: "copy", label: item.deferredDownload ? "Download & Copy" : "Copy to Vault" },
			{ value: "skip", label: "Skip" },
		];
	}
	if (item.status === "different") {
		return [
			{ value: "skip", label: "Skip (Keep Vault)" },
			{ value: "overwrite", label: "Overwrite Vault" },
			{ value: "keep-both", label: "Keep Both" },
		];
	}
	if (item.status === "different-elsewhere") {
		return [
			{ value: "skip", label: "Skip" },
			{ value: "keep-both", label: "Copy to Target Path" },
			{ value: "overwrite", label: "Overwrite Existing Path" },
		];
	}
	if (item.status === "identical-elsewhere") {
		return [
			{ value: "skip", label: "Skip (Already in Vault)" },
			{ value: "copy", label: "Also Copy to Target" },
		];
	}
	if (
		item.status === "linked-in-vault" &&
		item.existingVaultPath &&
		item.existingVaultPath.toLowerCase() !== item.targetPath.toLowerCase()
	) {
		return [
			{ value: "skip", label: "Skip (Linked in Vault)" },
			{ value: "copy", label: "Copy to Target Path" },
		];
	}
	return null;
}

function defaultCheckedActionForItem(
	item: PdfInspectionResult,
	rememberedAction?: PdfSyncAction,
): PdfSyncAction {
	const options = availableActionsForItem(item);
	if (!options) return "skip";
	if (rememberedAction && rememberedAction !== "skip" && options.some(o => o.value === rememberedAction)) {
		return rememberedAction;
	}
	if (item.recommendedAction !== "skip" && options.some(o => o.value === item.recommendedAction)) {
		return item.recommendedAction;
	}
	const firstActive = options.find(o => o.value !== "skip");
	return firstActive ? firstActive.value : "skip";
}

export class PdfSyncModal extends Modal {
	private plugin: ZoteroLibraryPlugin;
	private options: PdfSyncModalOptions;
	private results: PdfInspectionResult[] = [];
	private vaultIndex: VaultPdfIndex | null = null;
	private activeTab: ModalFilterTab = "all";
	private searchQuery = "";
	private busy = false;
	private cancelSignal: { aborted: boolean } = { aborted: false };
	private isClosed = false;
	private rememberedActions = new Map<string, PdfSyncAction>();
	private lastToggledVisibleIndex: number | null = null;

	private progressEl: HTMLElement | null = null;
	private progressTextEl: HTMLElement | null = null;
	private summaryEl: HTMLElement | null = null;
	private controlsEl: HTMLElement | null = null;
	private selectionBarEl: HTMLElement | null = null;
	private listEl: HTMLElement | null = null;
	private applyBtnEl: HTMLButtonElement | null = null;
	private recheckBtnEl: HTMLButtonElement | null = null;

	constructor(app: App, plugin: ZoteroLibraryPlugin, options: PdfSyncModalOptions = {}) {
		super(app);
		this.plugin = plugin;
		this.options = options;
	}

	onOpen(): void {
		this.isClosed = false;
		this.modalEl.addClass("zotero-pdf-sync-modal");
		this.renderShell();
		this.plugin.runTask(this.runInspection());
	}

	onClose(): void {
		this.isClosed = true;
		this.cancelSignal.aborted = true;
		this.contentEl.empty();
	}

	private renderShell(): void {
		const { contentEl } = this;
		contentEl.empty();

		const header = contentEl.createDiv({ cls: "zotero-pdf-sync-header" });
		const titleRow = header.createDiv({ cls: "zotero-pdf-sync-title-row" });
		setIcon(titleRow.createSpan({ cls: "zotero-pdf-sync-icon" }), "file-text");
		titleRow.createEl("h2", { text: "Zotero PDF Sync & Consistency Check" });

		const folderLabel = (this.plugin.settings.pdfCopyFolder || "").trim() || "(Vault root)";
		const formatLabel = (this.plugin.settings.pdfFileNameFormat || "{{citeKey}}").trim() || "{{citeKey}}";
		const scopeLabel = this.options.scopeLabel || (this.options.references
			? `${this.options.references.length} ${this.options.references.length === 1 ? "reference" : "references"}`
			: "Entire Zotero Library");
		header.createDiv({
			cls: "zotero-pdf-sync-subtitle",
			text: `Scope: ${scopeLabel} · Target folder: ${folderLabel} · Filename: ${formatLabel}.pdf`,
		});

		this.progressEl = contentEl.createDiv({ cls: "zotero-pdf-sync-progress" });
		this.progressTextEl = this.progressEl.createSpan({ text: "Preparing PDF check…" });
		const cancelBtn = this.progressEl.createEl("button", { text: "Cancel", attr: { type: "button" } });
		cancelBtn.addEventListener("click", () => {
			this.cancelSignal.aborted = true;
		});

		this.summaryEl = contentEl.createDiv({ cls: "zotero-pdf-sync-summary" });
		this.controlsEl = contentEl.createDiv({ cls: "zotero-pdf-sync-controls" });
		this.selectionBarEl = contentEl.createDiv({ cls: "zotero-pdf-sync-selection-bar" });
		this.listEl = contentEl.createDiv({ cls: "zotero-pdf-sync-list" });

		const footer = contentEl.createDiv({ cls: "zotero-pdf-sync-footer" });
		const leftFooter = footer.createDiv({ cls: "zotero-pdf-sync-footer-left" });
		this.recheckBtnEl = leftFooter.createEl("button", { text: "Re-check", attr: { type: "button" } });
		this.recheckBtnEl.addEventListener("click", () => {
			if (!this.busy) {
				this.plugin.runTask(this.runInspection());
			}
		});

		const rightFooter = footer.createDiv({ cls: "zotero-pdf-sync-footer-right" });
		const closeBtn = rightFooter.createEl("button", { text: "Close", attr: { type: "button" } });
		closeBtn.addEventListener("click", () => this.close());

		this.applyBtnEl = rightFooter.createEl("button", {
			text: "Copy / Sync Selected (0)",
			cls: "mod-cta",
			attr: { type: "button" },
		});
		this.applyBtnEl.disabled = true;
		this.applyBtnEl.addEventListener("click", () => {
			if (!this.busy) {
				this.plugin.runTask(this.runExecution());
			}
		});
	}

	private setBusy(busy: boolean, message = ""): void {
		this.busy = busy;
		if (this.progressEl) {
			this.progressEl.hidden = !busy;
		}
		if (this.progressTextEl && message) {
			this.progressTextEl.setText(message);
		}
		if (this.recheckBtnEl) {
			this.recheckBtnEl.disabled = busy;
		}
		this.updateApplyButton();
	}

	private getVisibleItems(): PdfInspectionResult[] {
		const q = this.searchQuery.trim().toLowerCase();
		return this.results.filter(item => {
			if (!matchesTab(item, this.activeTab)) return false;
			if (!q) return true;
			const haystack = `${item.citeKey} ${item.title} ${item.attachmentTitle} ${item.targetPath} ${item.existingVaultPath || ""} ${item.sourceDisplay}`.toLowerCase();
			return haystack.includes(q);
		});
	}

	private isItemActionable(item: PdfInspectionResult): boolean {
		return availableActionsForItem(item) !== null;
	}

	private isItemSelected(item: PdfInspectionResult): boolean {
		return item.selectedAction !== "skip";
	}

	private setItemSelected(item: PdfInspectionResult, selected: boolean): void {
		if (!this.isItemActionable(item)) return;
		if (selected) {
			const nextAction = defaultCheckedActionForItem(item, this.rememberedActions.get(item.id));
			item.selectedAction = nextAction;
			if (nextAction !== "skip") {
				this.rememberedActions.set(item.id, nextAction);
			}
		} else {
			if (item.selectedAction !== "skip") {
				this.rememberedActions.set(item.id, item.selectedAction);
			}
			item.selectedAction = "skip";
		}
	}

	private countPendingActions(): number {
		return this.results.filter(item => item.selectedAction !== "skip").length;
	}

	private updateApplyButton(): void {
		if (!this.applyBtnEl) return;
		const count = this.countPendingActions();
		this.applyBtnEl.setText(count > 0 ? `Copy / Sync Selected (${count})` : "Select PDFs to Copy");
		this.applyBtnEl.disabled = this.busy || count === 0;
	}

	private async runInspection(): Promise<void> {
		this.cancelSignal = { aborted: false };
		this.lastToggledVisibleIndex = null;
		this.rememberedActions.clear();
		this.setBusy(true, "Loading Zotero library…");
		try {
			let references = this.options.references;
			if (!references) {
				const data = await this.plugin.loadBibData(false);
				if (!data) {
					if (!this.isClosed) {
						this.results = [];
						this.setBusy(false);
						this.renderResults();
					}
					return;
				}
				references = data.items;
			}

			const { results, vaultIndex } = await inspectPdfAttachmentsForReferences(
				this.app,
				references,
				this.plugin.settings,
				{
					signal: this.cancelSignal,
					onProgress: (completed, total, label) => {
						if (this.isClosed) return;
						this.setBusy(true, `Checking PDF attachments (${completed}/${total}): ${label}`);
					},
				},
			);
			if (this.isClosed) return;
			this.results = results;
			this.vaultIndex = vaultIndex;
			this.setBusy(false);
			this.renderResults();
		} catch (error) {
			if (!this.isClosed) {
				this.setBusy(false);
				const detail = error instanceof Error ? error.message : String(error);
				new Notice(`PDF check failed: ${detail}`);
			}
		}
	}

	private async runExecution(): Promise<void> {
		if (!this.vaultIndex) return;
		const pendingCount = this.countPendingActions();
		if (pendingCount === 0) return;

		this.cancelSignal = { aborted: false };
		this.setBusy(true, `Copying PDF attachments (0/${pendingCount})…`);
		try {
			const summary = await executePdfSyncPlan(
				this.app,
				this.results,
				this.vaultIndex,
				{
					signal: this.cancelSignal,
					onProgress: (completed, total, label) => {
						if (this.isClosed) return;
						this.setBusy(true, `Copying PDF attachments (${completed}/${total}): ${label}`);
					},
				},
			);
			if (this.isClosed) return;
			this.setBusy(false);
			this.renderResults();

			const parts: string[] = [];
			if (summary.copied > 0) parts.push(`${summary.copied} copied`);
			if (summary.overwritten > 0) parts.push(`${summary.overwritten} overwritten`);
			if (summary.keptBoth > 0) parts.push(`${summary.keptBoth} saved as new copy`);
			if (summary.alreadyIdentical > 0) parts.push(`${summary.alreadyIdentical} already consistent`);
			if (summary.linkedInVault > 0) parts.push(`${summary.linkedInVault} linked in vault`);
			if (summary.failed > 0) parts.push(`${summary.failed} failed`);
			new Notice(`PDF Sync complete: ${parts.join(", ") || "no changes"}.`);
			await this.plugin.refreshLibraryViews();
		} catch (error) {
			if (!this.isClosed) {
				this.setBusy(false);
				const detail = error instanceof Error ? error.message : String(error);
				new Notice(`PDF copy failed: ${detail}`);
			}
		}
	}

	private setAllConflictsAction(action: PdfSyncAction): void {
		for (const item of this.results) {
			if (item.status === "different" || item.status === "different-elsewhere") {
				item.selectedAction = action;
				if (action !== "skip") {
					this.rememberedActions.set(item.id, action);
				}
			}
		}
		this.renderSelectionAndList();
	}

	private renderResults(): void {
		this.renderSummary();
		this.renderControls();
		this.renderSelectionAndList();
	}

	private renderSelectionAndList(): void {
		this.renderSelectionBar();
		this.renderList();
		this.updateApplyButton();
	}

	private renderSummary(): void {
		if (!this.summaryEl) return;
		this.summaryEl.empty();

		const counts = {
			missing: this.results.filter(r => r.status === "missing").length,
			inconsistent: this.results.filter(r => r.status === "different" || r.status === "different-elsewhere").length,
			consistent: this.results.filter(r =>
				r.status === "identical" || r.status === "identical-elsewhere" || r.status === "linked-in-vault",
			).length,
			unresolved: this.results.filter(r => r.status === "unresolved").length,
		};

		const cards: Array<{ tab: ModalFilterTab; label: string; count: number; tone: string }> = [
			{ tab: "missing", label: "Ready to Copy", count: counts.missing, tone: "missing" },
			{ tab: "inconsistent", label: "Inconsistent", count: counts.inconsistent, tone: "conflict" },
			{ tab: "consistent", label: "In Vault & Consistent", count: counts.consistent, tone: "consistent" },
			{ tab: "unresolved", label: "Unresolved", count: counts.unresolved, tone: "error" },
		];

		for (const card of cards) {
			const el = this.summaryEl.createEl("button", {
				cls: `zotero-pdf-sync-stat is-${card.tone}${this.activeTab === card.tab ? " is-active" : ""}`,
				attr: { type: "button" },
			});
			el.createDiv({ cls: "zotero-pdf-sync-stat-value", text: String(card.count) });
			el.createDiv({ cls: "zotero-pdf-sync-stat-label", text: card.label });
			el.addEventListener("click", () => {
				this.activeTab = this.activeTab === card.tab ? "all" : card.tab;
				this.lastToggledVisibleIndex = null;
				this.renderResults();
			});
		}
	}

	private renderControls(): void {
		if (!this.controlsEl) return;
		this.controlsEl.empty();

		const tabsWrap = this.controlsEl.createDiv({ cls: "zotero-pdf-sync-tabs" });
		const tabs: Array<{ id: ModalFilterTab; label: string }> = [
			{ id: "all", label: `All (${this.results.length})` },
			{ id: "missing", label: "Missing" },
			{ id: "inconsistent", label: "Inconsistent" },
			{ id: "consistent", label: "Consistent" },
			{ id: "unresolved", label: "Unresolved" },
		];
		for (const tab of tabs) {
			const btn = tabsWrap.createEl("button", {
				cls: `zotero-pdf-sync-tab${this.activeTab === tab.id ? " is-active" : ""}`,
				text: tab.label,
				attr: { type: "button" },
			});
			btn.addEventListener("click", () => {
				this.activeTab = tab.id;
				this.lastToggledVisibleIndex = null;
				this.renderResults();
			});
		}

		const searchInput = this.controlsEl.createEl("input", {
			cls: "zotero-pdf-sync-search",
			type: "search",
			placeholder: "Filter by cite key, title, path…",
			attr: { "aria-label": "Filter PDF check results" },
		});
		searchInput.value = this.searchQuery;
		searchInput.addEventListener("input", () => {
			this.searchQuery = searchInput.value;
			this.lastToggledVisibleIndex = null;
			this.renderSelectionAndList();
		});

		const hasConflicts = this.results.some(r => r.status === "different" || r.status === "different-elsewhere");
		if (hasConflicts) {
			const bulkWrap = this.controlsEl.createDiv({ cls: "zotero-pdf-sync-bulk" });
			bulkWrap.createSpan({ cls: "zotero-pdf-sync-bulk-label", text: "Inconsistent PDFs:" });
			const bulkActions: Array<{ label: string; action: PdfSyncAction }> = [
				{ label: "Skip All", action: "skip" },
				{ label: "Overwrite All", action: "overwrite" },
				{ label: "Keep Both", action: "keep-both" },
			];
			for (const entry of bulkActions) {
				const btn = bulkWrap.createEl("button", { text: entry.label, attr: { type: "button" } });
				btn.addEventListener("click", () => this.setAllConflictsAction(entry.action));
			}
		}
	}

	private renderSelectionBar(): void {
		if (!this.selectionBarEl) return;
		this.selectionBarEl.empty();

		const totalActionable = this.results.filter(item => this.isItemActionable(item));
		if (this.results.length === 0 || totalActionable.length === 0) {
			this.selectionBarEl.hidden = true;
			return;
		}
		this.selectionBarEl.hidden = false;

		const visibleItems = this.getVisibleItems();
		const visibleActionable = visibleItems.filter(item => this.isItemActionable(item));
		const visibleSelectedCount = visibleActionable.filter(item => this.isItemSelected(item)).length;
		const totalSelectedCount = this.countPendingActions();

		const leftWrap = this.selectionBarEl.createEl("label", { cls: "zotero-pdf-sync-select-all" });
		const masterCheckbox = leftWrap.createEl("input", {
			type: "checkbox",
			attr: { "aria-label": "Select all visible PDF attachments" },
		});
		masterCheckbox.disabled = visibleActionable.length === 0;
		masterCheckbox.checked = visibleActionable.length > 0 && visibleSelectedCount === visibleActionable.length;
		masterCheckbox.indeterminate = visibleSelectedCount > 0 && visibleSelectedCount < visibleActionable.length;
		masterCheckbox.addEventListener("change", () => {
			const shouldSelect = masterCheckbox.checked;
			for (const item of visibleActionable) {
				this.setItemSelected(item, shouldSelect);
			}
			this.renderSelectionAndList();
		});

		const countText = visibleItems.length === this.results.length
			? `Selected ${totalSelectedCount} of ${totalActionable.length} (Shift+click for range)`
			: `Selected ${totalSelectedCount} total · ${visibleSelectedCount}/${visibleActionable.length} shown`;
		leftWrap.createSpan({ cls: "zotero-pdf-sync-select-count", text: countText });

		const actionsWrap = this.selectionBarEl.createDiv({ cls: "zotero-pdf-sync-selection-actions" });

		const selectVisibleBtn = actionsWrap.createEl("button", {
			text: visibleItems.length === this.results.length ? "Select All" : "Select Visible",
			attr: { type: "button" },
		});
		selectVisibleBtn.disabled = visibleActionable.length === 0 || visibleSelectedCount === visibleActionable.length;
		selectVisibleBtn.addEventListener("click", () => {
			for (const item of visibleActionable) {
				this.setItemSelected(item, true);
			}
			this.renderSelectionAndList();
		});

		const missingCount = this.results.filter(item => item.status === "missing").length;
		if (missingCount > 0) {
			const selectMissingBtn = actionsWrap.createEl("button", {
				text: "Missing Only",
				attr: { type: "button" },
			});
			selectMissingBtn.addEventListener("click", () => {
				for (const item of this.results) {
					this.setItemSelected(item, item.status === "missing");
				}
				this.renderSelectionAndList();
			});
		}

		const clearBtn = actionsWrap.createEl("button", {
			text: "Clear Selection",
			attr: { type: "button" },
		});
		clearBtn.disabled = totalSelectedCount === 0;
		clearBtn.addEventListener("click", () => {
			for (const item of this.results) {
				this.setItemSelected(item, false);
			}
			this.renderSelectionAndList();
		});
	}

	private renderList(): void {
		const listEl = this.listEl;
		if (!listEl) return;
		listEl.empty();

		if (this.results.length === 0) {
			listEl.createDiv({
				cls: "zotero-pdf-sync-empty",
				text: "No PDF attachments were found for the selected Zotero reference(s).",
			});
			return;
		}

		const visible = this.getVisibleItems();
		if (visible.length === 0) {
			listEl.createDiv({
				cls: "zotero-pdf-sync-empty",
				text: "No PDF attachments match the current filter.",
			});
			return;
		}

		visible.forEach((item, visibleIndex) => {
			const options = availableActionsForItem(item);
			const actionable = options !== null;
			const selected = actionable && this.isItemSelected(item);

			const row = listEl.createDiv({
				cls: `zotero-pdf-sync-item is-${statusMeta(item.status).tone}${selected ? " is-selected" : ""}`,
			});

			const checkboxWrap = row.createDiv({ cls: "zotero-pdf-sync-checkbox-wrap" });
			const checkbox = checkboxWrap.createEl("input", {
				type: "checkbox",
				attr: {
					"aria-label": `Select ${item.citeKey || item.attachmentTitle}`,
				},
			});
			checkbox.checked = selected;
			checkbox.disabled = !actionable;
			if (actionable) {
				checkbox.addEventListener("click", (event: MouseEvent) => {
					const nextChecked = checkbox.checked;
					if (event.shiftKey && this.lastToggledVisibleIndex !== null) {
						const start = Math.min(this.lastToggledVisibleIndex, visibleIndex);
						const end = Math.max(this.lastToggledVisibleIndex, visibleIndex);
						for (let idx = start; idx <= end; idx++) {
							this.setItemSelected(visible[idx], nextChecked);
						}
					} else {
						this.setItemSelected(item, nextChecked);
					}
					this.lastToggledVisibleIndex = visibleIndex;
					this.renderSelectionAndList();
				});
			}

			const mainCol = row.createDiv({ cls: "zotero-pdf-sync-item-main" });

			const topLine = mainCol.createDiv({ cls: "zotero-pdf-sync-item-top" });
			topLine.createSpan({ cls: "zotero-pdf-sync-citekey", text: item.citeKey || "(No CiteKey)" });
			topLine.createSpan({ cls: "zotero-pdf-sync-title", text: item.title });

			const badges = topLine.createDiv({ cls: "zotero-pdf-sync-badges" });
			badges.createSpan({ cls: "zotero-pdf-sync-source-badge", text: sourceKindLabel(item.sourceKind) });
			const meta = statusMeta(item.status);
			badges.createSpan({ cls: `zotero-pdf-sync-status-badge is-${meta.tone}`, text: meta.label });

			const pathsBlock = mainCol.createDiv({ cls: "zotero-pdf-sync-paths" });
			const zoteroMetaParts = [
				item.sourceSize !== undefined ? formatByteSize(item.sourceSize) : "",
				item.sourceMtimeMs ? formatShortTimestamp(item.sourceMtimeMs) : "",
				item.sourceSha256 ? `sha256:${shortHash(item.sourceSha256)}` : "",
			].filter(Boolean);
			const zoteroLine = pathsBlock.createDiv({ cls: "zotero-pdf-sync-path-line" });
			zoteroLine.createSpan({ cls: "zotero-pdf-sync-path-label", text: "Zotero:" });
			zoteroLine.createSpan({ cls: "zotero-pdf-sync-path-value", text: item.sourceDisplay || "—" });
			if (zoteroMetaParts.length > 0) {
				zoteroLine.createSpan({ cls: "zotero-pdf-sync-path-meta", text: `(${zoteroMetaParts.join(" · ")})` });
			}

			const vaultPathDisplay = item.existingVaultPath || item.targetPath;
			const vaultMetaParts = [
				item.vaultSize !== undefined ? formatByteSize(item.vaultSize) : "",
				item.vaultMtimeMs ? formatShortTimestamp(item.vaultMtimeMs) : "",
				item.vaultSha256 ? `sha256:${shortHash(item.vaultSha256)}` : "",
			].filter(Boolean);
			if (item.status === "different" || item.status === "different-elsewhere") {
				if (item.newerSide === "zotero") vaultMetaParts.push("Zotero is newer");
				else if (item.newerSide === "vault") vaultMetaParts.push("Vault is newer");
			}
			const vaultLine = pathsBlock.createDiv({ cls: "zotero-pdf-sync-path-line" });
			vaultLine.createSpan({
				cls: "zotero-pdf-sync-path-label",
				text: item.existingVaultPath ? "Vault:" : "Target:",
			});
			vaultLine.createSpan({ cls: "zotero-pdf-sync-path-value", text: vaultPathDisplay });
			if (vaultMetaParts.length > 0) {
				vaultLine.createSpan({ cls: "zotero-pdf-sync-path-meta", text: `(${vaultMetaParts.join(" · ")})` });
			}

			mainCol.createDiv({ cls: "zotero-pdf-sync-detail", text: item.detail });
			if (item.resolutionHint) {
				mainCol.createDiv({ cls: "zotero-pdf-sync-hint", text: `Tip: ${item.resolutionHint}` });
			}
			if (item.executionState === "failed" && item.executionMessage) {
				mainCol.createDiv({ cls: "zotero-pdf-sync-error", text: `Error: ${item.executionMessage}` });
			}

			const actionCol = row.createDiv({ cls: "zotero-pdf-sync-item-action" });
			if (options) {
				const select = actionCol.createEl("select", {
					attr: { "aria-label": `Action for ${item.citeKey || item.attachmentTitle}` },
				});
				for (const opt of options) {
					select.createEl("option", { text: opt.label, attr: { value: opt.value } });
				}
				select.value = item.selectedAction;
				select.addEventListener("change", () => {
					const nextAction = select.value as PdfSyncAction;
					item.selectedAction = nextAction;
					if (nextAction !== "skip") {
						this.rememberedActions.set(item.id, nextAction);
					}
					this.renderSelectionAndList();
				});
			} else {
				const readonlyText = item.executionState === "copied"
					? "Copied"
					: item.executionState === "overwritten"
						? "Overwritten"
						: item.executionState === "kept-both"
							? "Saved Copy"
							: item.status === "unresolved"
								? "Unavailable"
								: "Up to date";
				actionCol.createSpan({ cls: "zotero-pdf-sync-readonly-action", text: readonlyText });
			}
		});
	}
}

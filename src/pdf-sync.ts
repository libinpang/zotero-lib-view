import { App, Platform, TFile, normalizePath, requestUrl } from "obsidian";
import { extractAttachmentKeyFromAddress } from "./bib-data";
import { DEFAULT_ZOTERO_LOCAL_API_URL } from "./constants";
import { loadNodeCrypto, loadNodeFs, loadNodeOs, loadNodePath } from "./node-builtins";
import { noteNameFields } from "./note-names";
import {
	desktopNodeHttpGetBinary,
	normalizeLocalApiBaseUrl,
	type BinaryHttpGetOptions,
	type LocalApiBinaryResponse,
} from "./sources/zotero-local-api";
import { decodeFileUriToPath } from "./sources/zotero-normalizer";
import { resolveSqliteDatabasePaths } from "./sources/zotero-sqlite";
import type {
	PdfConflictPolicy,
	Reference,
	ReferenceAttachment,
	ZoteroLibrarySettings,
} from "./types";
import { vaultRelativePath } from "./utils";

export type PdfAttachmentSourceKind = "storage" | "linked-file" | "linked-url" | "local-api";

export type PdfSyncStatus =
	| "missing"
	| "identical"
	| "identical-elsewhere"
	| "linked-in-vault"
	| "different"
	| "different-elsewhere"
	| "unresolved";

export type PdfSyncAction = "copy" | "overwrite" | "keep-both" | "skip";

export type PdfMatchReason =
	| "target-path"
	| "linked-inside-vault"
	| "filename-and-hash"
	| "content-hash"
	| "filename-different"
	| "none";

export interface PdfInspectionResult {
	id: string;
	citeKey: string;
	title: string;
	reference: Reference;
	attachment: ReferenceAttachment;
	attachmentKey: string;
	attachmentTitle: string;
	sourceKind: PdfAttachmentSourceKind;
	sourceDisplay: string;
	sourceLocalPath?: string;
	sourceUrl?: string;
	sourceSize?: number;
	sourceMtimeMs?: number;
	sourceSha256?: string;
	sourceBytes?: Uint8Array;
	deferredDownload?: boolean;
	targetPath: string;
	existingVaultPath?: string;
	vaultSize?: number;
	vaultMtimeMs?: number;
	vaultSha256?: string;
	newerSide?: "zotero" | "vault" | "equal" | "unknown";
	status: PdfSyncStatus;
	matchReason: PdfMatchReason;
	recommendedAction: PdfSyncAction;
	selectedAction: PdfSyncAction;
	detail: string;
	resolutionHint?: string;
	executionState?: "copied" | "overwritten" | "kept-both" | "skipped" | "failed";
	executionPath?: string;
	executionMessage?: string;
}

export interface PdfSyncExecutionSummary {
	copied: number;
	overwritten: number;
	keptBoth: number;
	skipped: number;
	alreadyIdentical: number;
	linkedInVault: number;
	failed: number;
	errors: Array<{ citeKey: string; targetPath: string; message: string }>;
	results: PdfInspectionResult[];
}

export interface VaultPdfIndex {
	files: TFile[];
	byPath: Map<string, TFile>;
	byLowerPath: Map<string, TFile>;
	byLowerName: Map<string, TFile[]>;
	bySize: Map<number, TFile[]>;
	hashCache: Map<string, string>;
}

export type BinaryHttpFetcher = (
	url: string,
	options?: BinaryHttpGetOptions,
) => Promise<LocalApiBinaryResponse>;

export interface PdfSyncEnvironment {
	isDesktop?: boolean;
	vaultBasePath?: string;
	detectedBaseAttachmentPath?: string;
	binaryHttpGet?: BinaryHttpFetcher;
	preferImmediateUrlCheck?: boolean;
	signal?: { aborted: boolean };
	onProgress?: (completed: number, total: number, currentLabel: string) => void;
}

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

export function isValidPdfBuffer(bytes: Uint8Array): boolean {
	if (!bytes || bytes.byteLength < PDF_MAGIC.length) return false;
	const limit = Math.min(bytes.byteLength - PDF_MAGIC.length + 1, 1024);
	for (let i = 0; i < limit; i++) {
		let matched = true;
		for (let j = 0; j < PDF_MAGIC.length; j++) {
			if (bytes[i + j] !== PDF_MAGIC[j]) {
				matched = false;
				break;
			}
		}
		if (matched) return true;
	}
	return false;
}

function urlLooksLikePdf(rawUrl: string): boolean {
	const trimmed = (rawUrl || "").trim();
	if (!trimmed) return false;
	try {
		const parsed = new URL(trimmed);
		const pathname = decodeURIComponent(parsed.pathname).toLowerCase();
		if (pathname.endsWith(".pdf")) return true;
		const host = parsed.hostname.toLowerCase();
		if ((host === "arxiv.org" || host.endsWith(".arxiv.org")) && pathname.startsWith("/pdf/")) {
			return true;
		}
		if (/\/pdf\/[^/]+$/i.test(pathname)) return true;
		if (parsed.searchParams.get("type")?.toLowerCase() === "pdf") return true;
	} catch {
		if (/\.pdf(?:[?#]|$)/i.test(trimmed)) return true;
	}
	return false;
}

function pathLooksLikePdf(rawPath: string): boolean {
	const trimmed = (rawPath || "").trim();
	if (!trimmed) return false;
	const withoutPrefix = trimmed.replace(/^(?:storage|attachments):/i, "");
	return /\.pdf(?:[?#]|$)/i.test(withoutPrefix);
}

export function isPdfAttachment(attachment: ReferenceAttachment | null | undefined): boolean {
	if (!attachment) return false;
	if (attachment.itemType && attachment.itemType !== "attachment") return false;
	const contentType = (attachment.contentType || "").trim().toLowerCase();
	if (contentType === "application/pdf" || contentType === "application/x-pdf") {
		return true;
	}
	if (
		pathLooksLikePdf(attachment.path || "") ||
		pathLooksLikePdf(attachment.rawPath || "") ||
		pathLooksLikePdf(attachment.filename || "")
	) {
		return true;
	}
	const url = (attachment.url || "").trim();
	if (url && urlLooksLikePdf(url)) {
		return true;
	}
	if (attachment.linkMode === "linked_url" && url && /^https?:\/\//i.test(url)) {
		const title = (attachment.title || "").toLowerCase();
		if (/\bpdf\b/.test(title) || title.endsWith(".pdf")) {
			return true;
		}
	}
	return false;
}

export function getPdfAttachments(reference: Reference): ReferenceAttachment[] {
	const list = Array.isArray(reference.attachments) ? reference.attachments : [];
	const seen = new Set<string>();
	const result: ReferenceAttachment[] = [];
	for (const att of list) {
		if (!isPdfAttachment(att)) continue;
		const key = att.key || extractAttachmentKeyFromAddress(att.select, att.uri);
		const dedupKey = key || `${att.path || ""}|${att.rawPath || ""}|${att.url || ""}|${att.title || ""}`;
		if (seen.has(dedupKey)) continue;
		seen.add(dedupKey);
		result.push(att);
	}
	return result;
}

export function formatByteSize(bytes?: number): string {
	if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "—";
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatShortTimestamp(mtimeMs?: number): string {
	if (typeof mtimeMs !== "number" || !Number.isFinite(mtimeMs) || mtimeMs <= 0) return "—";
	const date = new Date(mtimeMs);
	if (Number.isNaN(date.getTime())) return "—";
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function shortHash(sha256?: string): string {
	return sha256 ? sha256.slice(0, 8) : "";
}

export async function computeSha256Hex(bytes: Uint8Array, isDesktop = Platform.isDesktop): Promise<string> {
	if (isDesktop) {
		try {
			const cryptoMod = await loadNodeCrypto();
			return cryptoMod.createHash("sha256").update(bytes).digest("hex");
		} catch {
			// Fall through to Web Crypto
		}
	}
	const subtle = globalThis.crypto?.subtle;
	if (!subtle) {
		throw new Error("SHA-256 hashing is unavailable in this environment.");
	}
	const copied = new Uint8Array(bytes.byteLength);
	copied.set(bytes);
	const digest = await subtle.digest("SHA-256", copied.buffer);
	return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

export function parseZoteroBaseAttachmentPathFromPrefs(prefsContent: string): string {
	if (!prefsContent) return "";
	const matches = prefsContent.matchAll(
		/user_pref\(\s*["']extensions\.zotero\.baseAttachmentPath["']\s*,\s*("(?:\\.|[^"\\])*")\s*\)\s*;/g,
	);
	let lastValue = "";
	for (const match of matches) {
		try {
			const parsed: unknown = JSON.parse(match[1]);
			if (typeof parsed === "string" && parsed.trim()) {
				lastValue = parsed.trim();
			}
		} catch {
			// Ignore malformed pref lines
		}
	}
	return lastValue;
}

function parseProfilesIniPaths(iniContent: string, baseDir: string, joinPath: (...segs: string[]) => string): string[] {
	const results: string[] = [];
	const installDefaults: string[] = [];
	const defaultProfiles: string[] = [];
	const otherProfiles: string[] = [];

	let section = "";
	let currentPath = "";
	let currentIsRelative = true;
	let currentIsDefault = false;

	const flushProfile = () => {
		if (!section.startsWith("Profile") || !currentPath) return;
		const resolved = currentIsRelative ? joinPath(baseDir, currentPath) : currentPath;
		if (currentIsDefault) defaultProfiles.push(resolved);
		else otherProfiles.push(resolved);
	};

	for (const rawLine of iniContent.split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line || line.startsWith("#") || line.startsWith(";")) continue;
		const sectionMatch = line.match(/^\[([^\]]+)\]$/);
		if (sectionMatch) {
			flushProfile();
			section = sectionMatch[1];
			currentPath = "";
			currentIsRelative = true;
			currentIsDefault = false;
			continue;
		}
		const eqIndex = line.indexOf("=");
		if (eqIndex <= 0) continue;
		const key = line.slice(0, eqIndex).trim();
		const value = line.slice(eqIndex + 1).trim();
		if (section.startsWith("Install") && key === "Default" && value) {
			installDefaults.push(joinPath(baseDir, value));
		} else if (section.startsWith("Profile")) {
			if (key === "Path") currentPath = value;
			else if (key === "IsRelative") currentIsRelative = value !== "0";
			else if (key === "Default") currentIsDefault = value === "1";
		}
	}
	flushProfile();

	for (const candidate of [...installDefaults, ...defaultProfiles, ...otherProfiles]) {
		if (!results.includes(candidate)) results.push(candidate);
	}
	return results;
}

export async function detectZoteroBaseAttachmentPath(isDesktop = Platform.isDesktop): Promise<string> {
	if (!isDesktop) return "";
	try {
		const fs = await loadNodeFs();
		const os = await loadNodeOs();
		const path = await loadNodePath();
		const home = os.homedir();
		const appData = typeof process !== "undefined" ? (process.env.APPDATA || "") : "";

		const profileRoots = [
			path.join(home, "Library", "Application Support", "Zotero"),
			...(appData ? [path.join(appData, "Zotero", "Zotero")] : []),
			path.join(home, ".zotero", "zotero"),
		];

		for (const root of profileRoots) {
			if (!fs.existsSync(root)) continue;
			const candidateProfileDirs: string[] = [];
			const iniPath = path.join(root, "profiles.ini");
			if (fs.existsSync(iniPath)) {
				try {
					const rawIni = await fs.promises.readFile(iniPath);
					const iniText = new TextDecoder().decode(Uint8Array.from(rawIni));
					candidateProfileDirs.push(...parseProfilesIniPaths(iniText, root, (...s) => path.join(...s)));
				} catch {
					// Continue to directory scan
				}
			}

			const profilesSubDir = path.join(root, "Profiles");
			if (fs.existsSync(profilesSubDir) && typeof fs.promises.readdir === "function") {
				try {
					const entries = await fs.promises.readdir(profilesSubDir);
					for (const entry of entries) {
						const full = path.join(profilesSubDir, entry);
						if (!candidateProfileDirs.includes(full)) candidateProfileDirs.push(full);
					}
				} catch {
					// Ignore readdir errors
				}
			}

			for (const profileDir of candidateProfileDirs) {
				const prefsPath = path.join(profileDir, "prefs.js");
				if (!fs.existsSync(prefsPath)) continue;
				try {
					const rawPrefs = await fs.promises.readFile(prefsPath);
					const prefsText = new TextDecoder().decode(Uint8Array.from(rawPrefs));
					const detected = parseZoteroBaseAttachmentPathFromPrefs(prefsText);
					if (detected) return detected;
				} catch {
					// Ignore unreadable prefs.js
				}
			}
		}
	} catch {
		// Best-effort auto-detection
	}
	return "";
}

export function getVaultBasePath(app: App): string {
	const adapter: unknown = app?.vault?.adapter;
	if (adapter !== null && typeof adapter === "object" && "getBasePath" in adapter) {
		const getBasePath = (adapter as { getBasePath?: unknown }).getBasePath;
		if (typeof getBasePath === "function") {
			const resolved: unknown = (getBasePath as () => unknown).call(adapter);
			if (typeof resolved === "string") {
				return resolved.replace(/[\\/]+$/, "");
			}
		}
	}
	return "";
}

function sanitizePdfStem(raw: string): string {
	return raw
		.replace(/[\u0000-\u001f\u007f]/g, "")
		.replace(/[/\\?%*:|"<>]/g, "")
		.replace(/\s+/g, " ")
		.replace(/^[.\s]+|[.\s]+$/g, "")
		.slice(0, 180);
}

export function extractOriginalPdfStem(attachment: ReferenceAttachment): string {
	const candidates: string[] = [];
	if (attachment.filename) candidates.push(attachment.filename);
	if (attachment.path) {
		const cleaned = attachment.path.replace(/^(?:storage|attachments):/i, "");
		if (!/^https?:\/\//i.test(cleaned)) {
			candidates.push(cleaned.split(/[\\/]/).pop() || "");
		}
	}
	if (attachment.rawPath) {
		const cleaned = attachment.rawPath.replace(/^(?:storage|attachments):/i, "");
		candidates.push(cleaned.split(/[\\/]/).pop() || "");
	}
	if (attachment.url) {
		try {
			const parsed = new URL(attachment.url);
			const segment = decodeURIComponent(parsed.pathname.split("/").pop() || "");
			if (segment) candidates.push(segment);
		} catch {
			// Ignore malformed URLs
		}
	}
	if (attachment.title) candidates.push(attachment.title);

	for (const candidate of candidates) {
		const stripped = candidate.trim().replace(/\.pdf$/i, "");
		const safe = sanitizePdfStem(stripped);
		if (safe && safe.toLowerCase() !== "pdf" && safe.toLowerCase() !== "full text pdf") {
			return safe;
		}
	}
	return "";
}

export function buildPlannedPdfPath(
	reference: Reference,
	attachment: ReferenceAttachment,
	options: {
		pdfCopyFolder: string;
		pdfFileNameFormat: string;
		indexInReference: number;
		totalInReference: number;
	},
): string {
	const nameFields = noteNameFields(reference);
	const key = reference.citationKey || reference.citeKey || reference.itemKey || "";
	const originalStem = extractOriginalPdfStem(attachment);
	const format = (options.pdfFileNameFormat || "{{citeKey}}").trim() || "{{citeKey}}";

	const values: Record<string, string> = {
		citeKey: key,
		citekey: key,
		citationKey: key,
		citationkey: key,
		fileName: originalStem || key,
		filename: originalStem || key,
		originalName: originalStem || key,
		originalname: originalStem || key,
		title: reference.title || "",
		author: nameFields.authorKey,
		authors: nameFields.authorKey,
		authorInitials: nameFields.authorKeyInitials,
		authorsInitials: nameFields.authorKeyInitials,
		authorFullName: nameFields.authorKeyFullName,
		authorsFullName: nameFields.authorKeyFullName,
		year: nameFields.year,
		date: nameFields.year,
	};

	const usesFileNameToken = /\{\{(?:fileName|filename|originalName|originalname)\}\}/.test(format);
	const rendered = format
		.replace(/\.pdf$/i, "")
		.replace(/\{\{(\w+)\}\}/g, (token: string, field: string) =>
			Object.prototype.hasOwnProperty.call(values, field) ? values[field] || "" : token,
		);

	let stem = sanitizePdfStem(rendered);
	if (!stem) {
		const attKey = attachment.key || extractAttachmentKeyFromAddress(attachment.select, attachment.uri);
		stem = sanitizePdfStem(originalStem || key || attKey || "attachment") || "attachment";
	}

	if (options.totalInReference > 1 && options.indexInReference > 0 && !usesFileNameToken) {
		stem = sanitizePdfStem(`${stem}-${options.indexInReference + 1}`);
	}

	const folder = (options.pdfCopyFolder || "").trim().replace(/^\/+|\/+$/g, "");
	const rawTarget = folder ? `${folder}/${stem}.pdf` : `${stem}.pdf`;
	return vaultRelativePath(rawTarget);
}

export function buildVaultPdfIndex(app: App): VaultPdfIndex {
	const allFiles: TFile[] = typeof app?.vault?.getFiles === "function" ? app.vault.getFiles() : [];
	const pdfFiles = allFiles.filter(file => /\.pdf$/i.test(file.path));

	const byPath = new Map<string, TFile>();
	const byLowerPath = new Map<string, TFile>();
	const byLowerName = new Map<string, TFile[]>();
	const bySize = new Map<number, TFile[]>();

	for (const file of pdfFiles) {
		const normalized = normalizePath(file.path);
		byPath.set(normalized, file);
		byLowerPath.set(normalized.toLowerCase(), file);

		const lowerName = file.name.toLowerCase();
		const nameList = byLowerName.get(lowerName);
		if (nameList) nameList.push(file);
		else byLowerName.set(lowerName, [file]);

		const size = file.stat?.size;
		if (typeof size === "number" && Number.isFinite(size) && size >= 0) {
			const sizeList = bySize.get(size);
			if (sizeList) sizeList.push(file);
			else bySize.set(size, [file]);
		}
	}

	return {
		files: pdfFiles,
		byPath,
		byLowerPath,
		byLowerName,
		bySize,
		hashCache: new Map<string, string>(),
	};
}

function registerFileInVaultIndex(index: VaultPdfIndex, file: TFile, sha256?: string, byteSize?: number): void {
	const normalized = normalizePath(file.path);
	const existing = index.byPath.get(normalized);
	if (!existing) {
		index.files.push(file);
		index.byPath.set(normalized, file);
		index.byLowerPath.set(normalized.toLowerCase(), file);
		const lowerName = file.name.toLowerCase();
		const nameList = index.byLowerName.get(lowerName);
		if (nameList) {
			if (!nameList.includes(file)) nameList.push(file);
		} else {
			index.byLowerName.set(lowerName, [file]);
		}
	}
	const size = typeof byteSize === "number" && Number.isFinite(byteSize) && byteSize >= 0
		? byteSize
		: file.stat?.size;
	if (typeof size === "number" && Number.isFinite(size) && size >= 0) {
		const sizeList = index.bySize.get(size);
		if (sizeList) {
			if (!sizeList.includes(file)) sizeList.push(file);
		} else {
			index.bySize.set(size, [file]);
		}
	}
	if (sha256) {
		index.hashCache.set(normalized, sha256);
	} else {
		index.hashCache.delete(normalized);
	}
}

export function findExistingVaultPdfForReference(
	app: App,
	reference: Reference,
	settings: Pick<ZoteroLibrarySettings, "pdfCopyFolder" | "pdfFileNameFormat">,
): TFile | null {
	const pdfs = getPdfAttachments(reference);
	for (let i = 0; i < pdfs.length; i++) {
		const planned = buildPlannedPdfPath(reference, pdfs[i], {
			pdfCopyFolder: settings.pdfCopyFolder,
			pdfFileNameFormat: settings.pdfFileNameFormat,
			indexInReference: i,
			totalInReference: pdfs.length,
		});
		const exact = app.vault.getAbstractFileByPath(planned);
		if (exact instanceof TFile && /\.pdf$/i.test(exact.path)) {
			return exact;
		}
	}
	return null;
}

async function readVaultFileBytes(app: App, file: TFile): Promise<Uint8Array> {
	if (typeof app.vault.readBinary === "function") {
		const buf = await app.vault.readBinary(file);
		return new Uint8Array(buf);
	}
	const adapter = app.vault.adapter as { readBinary?: (path: string) => Promise<ArrayBuffer> };
	if (typeof adapter.readBinary === "function") {
		const buf = await adapter.readBinary(file.path);
		return new Uint8Array(buf);
	}
	throw new Error(`Vault adapter cannot read binary file "${file.path}".`);
}

async function getVaultFileHash(
	app: App,
	file: TFile,
	index: VaultPdfIndex,
	isDesktop: boolean,
): Promise<{ sha256: string; size: number; mtimeMs: number }> {
	const normalized = normalizePath(file.path);
	const cached = index.hashCache.get(normalized);
	if (cached) {
		return {
			sha256: cached,
			size: file.stat?.size ?? 0,
			mtimeMs: file.stat?.mtime ?? 0,
		};
	}
	const bytes = await readVaultFileBytes(app, file);
	const sha256 = await computeSha256Hex(bytes, isDesktop);
	index.hashCache.set(normalized, sha256);
	return {
		sha256,
		size: bytes.byteLength,
		mtimeMs: file.stat?.mtime ?? 0,
	};
}

function classifySourceKind(attachment: ReferenceAttachment): PdfAttachmentSourceKind {
	if (attachment.linkMode === "linked_url") return "linked-url";
	if (attachment.linkMode === "linked_file") return "linked-file";
	if (attachment.linkMode === "imported_file" || attachment.linkMode === "imported_url") return "storage";

	const rawPath = (attachment.rawPath || attachment.path || "").trim();
	const url = (attachment.url || "").trim();
	if (rawPath.startsWith("attachments:")) return "linked-file";
	if (rawPath.startsWith("storage:") || /[\\/]storage[\\/][A-Za-z0-9]+[\\/]/i.test(rawPath)) {
		return "storage";
	}
	if (/^https?:\/\//i.test(rawPath)) {
		return /\/api\/users\/\d+\/items\/[A-Za-z0-9]+\/file/i.test(rawPath) ? "local-api" : "linked-url";
	}
	if (!rawPath && /^https?:\/\//i.test(url)) return "linked-url";
	if (rawPath) return "linked-file";
	return "storage";
}

async function expandHomePathDesktop(rawPath: string): Promise<string> {
	const os = await loadNodeOs();
	const path = await loadNodePath();
	const trimmed = (rawPath || "").trim();
	if (!trimmed) return "";
	if (trimmed === "~") return os.homedir();
	if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
		return path.join(os.homedir(), trimmed.slice(2));
	}
	return path.resolve(trimmed);
}

function normalizeForComparison(filePath: string): string {
	return filePath.replace(/\\/g, "/").replace(/\/+$/, "");
}

function computeVaultRelativeIfInside(
	candidateRealPath: string,
	vaultRealPath: string,
): string | null {
	if (!candidateRealPath || !vaultRealPath) return null;
	const normCandidate = normalizeForComparison(candidateRealPath);
	const normVault = normalizeForComparison(vaultRealPath);
	const isCaseInsensitive = typeof process !== "undefined" && (process.platform === "darwin" || process.platform === "win32");
	const cmpCandidate = isCaseInsensitive ? normCandidate.toLowerCase() : normCandidate;
	const cmpVault = isCaseInsensitive ? normVault.toLowerCase() : normVault;
	if (cmpCandidate === cmpVault) return null;
	if (!cmpCandidate.startsWith(cmpVault + "/")) return null;
	const relative = normCandidate.slice(normVault.length + 1);
	try {
		return vaultRelativePath(relative);
	} catch {
		return null;
	}
}

async function resolveZoteroStorageDir(settings: ZoteroLibrarySettings): Promise<string> {
	const path = await loadNodePath();
	const manual = (settings.zoteroStoragePathManual || "").trim();
	if (manual) {
		const expanded = await expandHomePathDesktop(manual);
		const lower = expanded.replace(/[\\/]+$/, "").toLowerCase();
		if (lower.endsWith("/zotero") || lower.endsWith("\\zotero")) {
			return path.join(expanded, "storage");
		}
		return expanded;
	}
	const { zoteroDataDir } = await resolveSqliteDatabasePaths(settings.zoteroDataDir);
	return path.join(zoteroDataDir, "storage");
}

interface ResolvedLocalSource {
	localPath: string;
	realPath: string;
	size: number;
	mtimeMs: number;
	vaultRelativePath: string | null;
}

async function resolveLocalPdfSource(
	attachment: ReferenceAttachment,
	attachmentKey: string,
	settings: ZoteroLibrarySettings,
	vaultBasePath: string,
	detectedBaseAttachmentPath: string,
): Promise<ResolvedLocalSource | null> {
	const fs = await loadNodeFs();
	const path = await loadNodePath();

	const candidates: string[] = [];
	const pushCandidate = (candidate: string) => {
		const trimmed = (candidate || "").trim();
		if (!trimmed) return;
		if (!candidates.includes(trimmed)) candidates.push(trimmed);
	};

	const rawPath = (attachment.rawPath || "").trim();
	const attPath = (attachment.path || "").trim();
	const attUrl = (attachment.url || "").trim();
	const filename = (attachment.filename || "").trim();

	const configuredLinkedBase = (settings.zoteroLinkedAttachmentBaseDir || "").trim()
		? await expandHomePathDesktop(settings.zoteroLinkedAttachmentBaseDir)
		: "";
	const autoLinkedBase = detectedBaseAttachmentPath
		? await expandHomePathDesktop(detectedBaseAttachmentPath)
		: "";
	const storageDir = await resolveZoteroStorageDir(settings);
	const zoteroDataDir = path.dirname(storageDir);

	const addPrefixedCandidates = (value: string) => {
		if (!value) return;
		if (/^file:\/\//i.test(value)) {
			pushCandidate(decodeFileUriToPath(value));
			return;
		}
		if (value.startsWith("storage:")) {
			const rel = value.slice("storage:".length).replace(/^[/\\]+/, "");
			if (rel && attachmentKey) {
				pushCandidate(path.join(storageDir, attachmentKey, rel));
			}
			return;
		}
		if (value.startsWith("attachments:")) {
			const relSegments = value
				.slice("attachments:".length)
				.replace(/\\/g, "/")
				.replace(/^\/+/, "")
				.split("/")
				.filter(Boolean);
			if (relSegments.length > 0) {
				if (configuredLinkedBase) pushCandidate(path.join(configuredLinkedBase, ...relSegments));
				if (autoLinkedBase) pushCandidate(path.join(autoLinkedBase, ...relSegments));
				if (vaultBasePath) pushCandidate(path.join(vaultBasePath, ...relSegments));
				pushCandidate(path.join(zoteroDataDir, ...relSegments));
			}
			return;
		}
		if (/^https?:\/\//i.test(value)) {
			return;
		}
		const isAbs = typeof path.isAbsolute === "function"
			? path.isAbsolute(value)
			: /^(?:\/|[A-Za-z]:[\\/]|\\\\)/.test(value);
		if (isAbs) {
			pushCandidate(value);
		} else {
			if (vaultBasePath) pushCandidate(path.join(vaultBasePath, value));
			if (configuredLinkedBase) pushCandidate(path.join(configuredLinkedBase, value));
			if (autoLinkedBase) pushCandidate(path.join(autoLinkedBase, value));
			if (attachmentKey) pushCandidate(path.join(storageDir, attachmentKey, path.basename(value)));
		}
	};

	addPrefixedCandidates(attPath);
	if (rawPath && rawPath !== attPath) {
		addPrefixedCandidates(rawPath);
	}
	if (/^file:\/\//i.test(attUrl)) {
		pushCandidate(decodeFileUriToPath(attUrl));
	}
	if (attachmentKey && filename) {
		pushCandidate(path.join(storageDir, attachmentKey, filename));
	}
	if (attachmentKey && !filename) {
		// Check if Zotero storage directory for this attachment key contains a single PDF file
		const attDir = path.join(storageDir, attachmentKey);
		if (fs.existsSync(attDir) && typeof fs.promises.readdir === "function") {
			try {
				const entries = await fs.promises.readdir(attDir);
				const pdf = entries.find(name => /\.pdf$/i.test(name));
				if (pdf) pushCandidate(path.join(attDir, pdf));
			} catch {
				// Ignore unreadable storage directory
			}
		}
	}

	let vaultRealPath = "";
	if (vaultBasePath) {
		try {
			vaultRealPath = typeof fs.promises.realpath === "function"
				? await fs.promises.realpath(vaultBasePath)
				: path.resolve(vaultBasePath);
		} catch {
			vaultRealPath = path.resolve(vaultBasePath);
		}
	}

	for (const candidate of candidates) {
		try {
			if (!fs.existsSync(candidate)) continue;
			const stat = typeof fs.promises.stat === "function"
				? await fs.promises.stat(candidate)
				: fs.statSync(candidate);
			if (!stat.isFile()) continue;
			let realPath = path.resolve(candidate);
			if (typeof fs.promises.realpath === "function") {
				try {
					realPath = await fs.promises.realpath(candidate);
				} catch {
					// Keep path.resolve fallback
				}
			}
			return {
				localPath: candidate,
				realPath,
				size: stat.size,
				mtimeMs: stat.mtimeMs,
				vaultRelativePath: computeVaultRelativeIfInside(realPath, vaultRealPath),
			};
		} catch {
			// Try next candidate
		}
	}

	return null;
}

async function fetchBinaryUrl(
	url: string,
	isDesktop: boolean,
	customFetcher?: BinaryHttpFetcher,
): Promise<LocalApiBinaryResponse> {
	if (customFetcher) {
		return customFetcher(url);
	}
	if (isDesktop) {
		return desktopNodeHttpGetBinary(url);
	}
	const response = await requestUrl({
		url,
		method: "GET",
		headers: {
			Accept: "application/pdf, application/octet-stream;q=0.9, */*;q=0.8",
		},
		throw: false,
	});
	const headers: Record<string, string> = {};
	for (const [key, value] of Object.entries(response.headers || {})) {
		headers[key.toLowerCase()] = value;
	}
	return {
		status: response.status,
		data: new Uint8Array(response.arrayBuffer),
		headers,
		finalUrl: url,
	};
}

function normalizeCandidatePdfUrl(rawUrl: string): string {
	const trimmed = (rawUrl || "").trim();
	try {
		const parsed = new URL(trimmed);
		const host = parsed.hostname.toLowerCase();
		if (host === "arxiv.org" || host.endsWith(".arxiv.org")) {
			const absMatch = parsed.pathname.match(/^\/abs\/([^/]+?)(?:\.pdf)?$/i);
			if (absMatch) {
				return `https://arxiv.org/pdf/${absMatch[1]}.pdf`;
			}
		}
	} catch {
		// Return original trimmed string
	}
	return trimmed;
}

function determineNewerSide(sourceMtimeMs?: number, vaultMtimeMs?: number): "zotero" | "vault" | "equal" | "unknown" {
	if (
		typeof sourceMtimeMs !== "number" || !Number.isFinite(sourceMtimeMs) || sourceMtimeMs <= 0 ||
		typeof vaultMtimeMs !== "number" || !Number.isFinite(vaultMtimeMs) || vaultMtimeMs <= 0
	) {
		return "unknown";
	}
	const diff = sourceMtimeMs - vaultMtimeMs;
	if (Math.abs(diff) < 2000) return "equal";
	return diff > 0 ? "zotero" : "vault";
}

function defaultActionForConflict(policy: PdfConflictPolicy): PdfSyncAction {
	if (policy === "overwrite") return "overwrite";
	if (policy === "keep-both") return "keep-both";
	return "skip";
}

function findVaultFileAtPath(index: VaultPdfIndex, targetPath: string): TFile | null {
	const normalized = normalizePath(targetPath);
	return index.byPath.get(normalized) || index.byLowerPath.get(normalized.toLowerCase()) || null;
}

function collectFilenameCandidatesInVault(
	index: VaultPdfIndex,
	targetPath: string,
	attachment: ReferenceAttachment,
	citeKey: string,
): TFile[] {
	const names = new Set<string>();
	const targetName = targetPath.split("/").pop();
	if (targetName) names.add(targetName.toLowerCase());
	const originalStem = extractOriginalPdfStem(attachment);
	if (originalStem) names.add(`${originalStem}.pdf`.toLowerCase());
	if (attachment.filename) names.add(attachment.filename.toLowerCase());
	if (citeKey) names.add(`${citeKey}.pdf`.toLowerCase());

	const found: TFile[] = [];
	const seenPaths = new Set<string>();
	for (const name of names) {
		const matches = index.byLowerName.get(name);
		if (!matches) continue;
		for (const file of matches) {
			if (seenPaths.has(file.path)) continue;
			seenPaths.add(file.path);
			found.push(file);
		}
	}
	return found;
}

interface RemotePdfFetchResult {
	ok: boolean;
	bytes?: Uint8Array;
	finalUrl?: string;
	reason?: string;
}

async function fetchPdfFromRemoteUrl(
	url: string,
	isDesktop: boolean,
	customFetcher?: BinaryHttpFetcher,
): Promise<RemotePdfFetchResult> {
	const normalizedUrl = normalizeCandidatePdfUrl(url);
	try {
		const response = await fetchBinaryUrl(normalizedUrl, isDesktop, customFetcher);
		if (response.status < 200 || response.status >= 300) {
			return { ok: false, reason: `HTTP ${response.status} while downloading ${normalizedUrl}` };
		}
		if (!isValidPdfBuffer(response.data)) {
			const contentType = response.headers["content-type"] || "unknown content type";
			return {
				ok: false,
				reason: `Downloaded content is not a valid PDF (${contentType}; may require browser login or paywall access).`,
			};
		}
		return { ok: true, bytes: response.data, finalUrl: response.finalUrl || normalizedUrl };
	} catch (error) {
		return {
			ok: false,
			reason: error instanceof Error ? error.message : String(error),
		};
	}
}

async function inspectSinglePdfAttachment(params: {
	app: App;
	reference: Reference;
	attachment: ReferenceAttachment;
	indexInReference: number;
	totalInReference: number;
	settings: ZoteroLibrarySettings;
	vaultIndex: VaultPdfIndex;
	isDesktop: boolean;
	vaultBasePath: string;
	detectedBaseAttachmentPath: string;
	binaryHttpGet?: BinaryHttpFetcher;
	preferImmediateUrlCheck: boolean;
	usedTargetPaths: Set<string>;
	localApiProbeState: { unavailable: boolean };
}): Promise<PdfInspectionResult> {
	const {
		app,
		reference,
		attachment,
		indexInReference,
		totalInReference,
		settings,
		vaultIndex,
		isDesktop,
		vaultBasePath,
		detectedBaseAttachmentPath,
		binaryHttpGet,
		preferImmediateUrlCheck,
		usedTargetPaths,
		localApiProbeState,
	} = params;

	const citeKey = reference.citationKey || reference.citeKey || reference.itemKey || "";
	const attachmentKey = attachment.key || extractAttachmentKeyFromAddress(attachment.select, attachment.uri);
	const attachmentTitle = attachment.title || extractOriginalPdfStem(attachment) || `${citeKey || "attachment"}.pdf`;

	let targetPath = buildPlannedPdfPath(reference, attachment, {
		pdfCopyFolder: settings.pdfCopyFolder,
		pdfFileNameFormat: settings.pdfFileNameFormat,
		indexInReference,
		totalInReference,
	});

	// Avoid target collisions within the same batch
	let suffix = 2;
	const baseTargetWithoutExt = targetPath.replace(/\.pdf$/i, "");
	while (usedTargetPaths.has(targetPath.toLowerCase())) {
		targetPath = `${baseTargetWithoutExt}-${suffix}.pdf`;
		suffix++;
	}
	usedTargetPaths.add(targetPath.toLowerCase());

	let sourceKind = classifySourceKind(attachment);
	const id = `${citeKey || reference.itemKey || "item"}::${attachmentKey || indexInReference}::${targetPath}`;

	const baseResult = (): Omit<PdfInspectionResult, "status" | "matchReason" | "recommendedAction" | "selectedAction" | "detail"> => ({
		id,
		citeKey,
		title: reference.title || citeKey,
		reference,
		attachment,
		attachmentKey,
		attachmentTitle,
		sourceKind,
		sourceDisplay: attachment.path || attachment.rawPath || attachment.url || attachmentTitle,
		targetPath,
	});

	let sourceBytes: Uint8Array | undefined;
	let sourceSize: number | undefined;
	let sourceMtimeMs: number | undefined;
	let sourceSha256: string | undefined;
	let sourceLocalPath: string | undefined;
	let sourceUrl: string | undefined;
	let sourceVaultRelativePath: string | null = null;
	let sourceDisplay = attachment.path || attachment.rawPath || attachment.url || attachmentTitle;

	const loadLocalBytes = async (): Promise<Uint8Array> => {
		if (sourceBytes) return sourceBytes;
		if (!sourceLocalPath) throw new Error("Local PDF path is unavailable.");
		const fs = await loadNodeFs();
		const raw = await fs.promises.readFile(sourceLocalPath);
		sourceBytes = Uint8Array.from(raw);
		sourceSize = sourceBytes.byteLength;
		return sourceBytes;
	};

	const ensureSourceHash = async (): Promise<string> => {
		if (sourceSha256) return sourceSha256;
		const bytes = await loadLocalBytes();
		sourceSha256 = await computeSha256Hex(bytes, isDesktop);
		return sourceSha256;
	};

	// 1. Try resolving a local file on desktop (covers imported storage files + linked files + attachments: relative paths + file:// URIs)
	if (isDesktop && sourceKind !== "linked-url") {
		const local = await resolveLocalPdfSource(
			attachment,
			attachmentKey,
			settings,
			vaultBasePath,
			detectedBaseAttachmentPath,
		);
		if (local) {
			sourceLocalPath = local.localPath;
			sourceSize = local.size;
			sourceMtimeMs = local.mtimeMs;
			sourceVaultRelativePath = local.vaultRelativePath;
			sourceDisplay = local.localPath;
		}
	}

	// 2. If not resolved locally, try Zotero Local API /file endpoint when applicable
	// (handles storage files & relative linked attachments resolved directly by Zotero!)
	const shouldTryLocalApi =
		Boolean(attachmentKey) &&
		!localApiProbeState.unavailable &&
		(
			settings.dataSource === "zotero-local-api" ||
			/\/api\/users\/\d+\/items\/[A-Za-z0-9]+\/file/i.test(attachment.path || "") ||
			(isDesktop && (attachment.rawPath || attachment.path || "").trim().startsWith("attachments:"))
		);
	const rawLocalApiFileUrl = shouldTryLocalApi
		? `${normalizeLocalApiBaseUrl(settings.zoteroLocalApiUrl || DEFAULT_ZOTERO_LOCAL_API_URL)}/api/users/0/items/${attachmentKey}/file`
		: "";

	if (!sourceLocalPath && sourceKind !== "linked-url" && rawLocalApiFileUrl) {
		const fetched = await fetchPdfFromRemoteUrl(rawLocalApiFileUrl, isDesktop, binaryHttpGet);
		if (fetched.ok && fetched.bytes) {
			sourceKind = "local-api";
			sourceUrl = fetched.finalUrl || rawLocalApiFileUrl;
			sourceDisplay = sourceUrl;
			sourceBytes = fetched.bytes;
			sourceSize = fetched.bytes.byteLength;
			sourceSha256 = await computeSha256Hex(fetched.bytes, isDesktop);
		} else if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|timed out/i.test(fetched.reason || "")) {
			localApiProbeState.unavailable = true;
		}
	}

	// 3. Handle Linked URL attachments (linkMode === "linked_url" or http(s):// attachment URL)
	const linkedHttpUrl =
		(attachment.url && /^https?:\/\//i.test(attachment.url) ? attachment.url.trim() : "") ||
		(attachment.path && /^https?:\/\//i.test(attachment.path) && !/\/api\/users\/\d+\/items\//i.test(attachment.path)
			? attachment.path.trim()
			: "");

	if (!sourceLocalPath && !sourceBytes && linkedHttpUrl) {
		sourceKind = "linked-url";
		sourceUrl = normalizeCandidatePdfUrl(linkedHttpUrl);
		sourceDisplay = sourceUrl;

		if (!settings.pdfDownloadLinkedUrls) {
			return {
				...baseResult(),
				sourceKind,
				sourceUrl,
				sourceDisplay,
				status: "unresolved",
				matchReason: "none",
				recommendedAction: "skip",
				selectedAction: "skip",
				detail: "Linked URL attachment cannot be downloaded while 'Download Linked URL PDFs' is disabled.",
				resolutionHint: "Enable 'Download Linked URL PDFs' in Settings → PDF Attachments to download and compare linked PDF URLs.",
			};
		}

		const targetExisting = findVaultFileAtPath(vaultIndex, targetPath);
		const nameExisting = collectFilenameCandidatesInVault(vaultIndex, targetPath, attachment, citeKey);
		const needsImmediateFetch = preferImmediateUrlCheck || targetExisting !== null || nameExisting.length > 0;

		if (!needsImmediateFetch) {
			return {
				...baseResult(),
				sourceKind,
				sourceUrl,
				sourceDisplay,
				deferredDownload: true,
				status: "missing",
				matchReason: "none",
				recommendedAction: "copy",
				selectedAction: "copy",
				detail: `Not found at ${targetPath}. Ready to download from linked URL and verify PDF header & hash before saving.`,
			};
		}

		const fetched = await fetchPdfFromRemoteUrl(sourceUrl, isDesktop, binaryHttpGet);
		if (!fetched.ok || !fetched.bytes) {
			return {
				...baseResult(),
				sourceKind,
				sourceUrl,
				sourceDisplay,
				status: "unresolved",
				matchReason: "none",
				recommendedAction: "skip",
				selectedAction: "skip",
				detail: `Failed to fetch linked PDF URL: ${fetched.reason || "Unknown error"}`,
				resolutionHint: "Open the URL in a browser to download the PDF manually, or save it in Zotero as a stored/linked local file.",
			};
		}
		sourceBytes = fetched.bytes;
		sourceSize = fetched.bytes.byteLength;
		sourceSha256 = await computeSha256Hex(fetched.bytes, isDesktop);
	}

	// 4. If still unresolved, return a clear diagnostic with actionable hints
	if (!sourceLocalPath && !sourceBytes) {
		const isAttachmentsPrefix = (attachment.rawPath || attachment.path || "").trim().startsWith("attachments:");
		const hint = !isDesktop
			? "Copying local Zotero files requires the desktop app. On mobile, only Linked URL PDFs or Zotero Local API attachments can be fetched."
			: isAttachmentsPrefix
				? "This is a Zotero relative linked attachment ('attachments:...'). Set 'Zotero Linked Attachment Base Directory' in Settings → PDF Attachments (or ensure Zotero prefs.js has extensions.zotero.baseAttachmentPath)."
				: sourceKind === "linked-file"
					? "Verify that the linked file still exists on disk or configure 'Zotero Linked Attachment Base Directory' in Settings."
					: "Verify your Zotero Data Directory / Zotero Storage Folder setting, or enable Zotero Local API.";
		return {
			...baseResult(),
			sourceKind,
			sourceDisplay,
			status: "unresolved",
			matchReason: "none",
			recommendedAction: "skip",
			selectedAction: "skip",
			detail: `Source PDF could not be located (${sourceDisplay || "missing path"}).`,
			resolutionHint: hint,
		};
	}

	// 5. Special check: Linked local file ALREADY points directly inside the Obsidian Vault!
	if (sourceVaultRelativePath) {
		const targetFile = findVaultFileAtPath(vaultIndex, targetPath);
		const sameTarget = sourceVaultRelativePath.toLowerCase() === targetPath.toLowerCase();
		if (sameTarget || !targetFile) {
			return {
				...baseResult(),
				sourceKind,
				sourceLocalPath,
				sourceDisplay,
				sourceSize,
				sourceMtimeMs,
				existingVaultPath: sourceVaultRelativePath,
				vaultSize: sourceSize,
				vaultMtimeMs: sourceMtimeMs,
				newerSide: "equal",
				status: "linked-in-vault",
				matchReason: "linked-inside-vault",
				recommendedAction: "skip",
				selectedAction: "skip",
				detail: sameTarget
					? `Zotero already links directly to this Vault file (${sourceVaultRelativePath}). No copy needed.`
					: `Zotero already links directly to a PDF inside your Vault (${sourceVaultRelativePath}). Skipping to avoid creating a duplicate.`,
			};
		}
		// Both the linked in-vault file AND a separate file at targetPath exist -> compare hashes!
		const srcHash = await ensureSourceHash();
		const targetHashInfo = await getVaultFileHash(app, targetFile, vaultIndex, isDesktop);
		if (srcHash === targetHashInfo.sha256) {
			return {
				...baseResult(),
				sourceKind,
				sourceLocalPath,
				sourceDisplay,
				sourceSize,
				sourceMtimeMs,
				sourceSha256: srcHash,
				existingVaultPath: targetFile.path,
				vaultSize: targetHashInfo.size,
				vaultMtimeMs: targetHashInfo.mtimeMs,
				vaultSha256: targetHashInfo.sha256,
				newerSide: "equal",
				status: "identical",
				matchReason: "target-path",
				recommendedAction: "skip",
				selectedAction: "skip",
				detail: `Already in Vault at ${targetFile.path} and identical (SHA-256 ${shortHash(srcHash)}). Zotero links to ${sourceVaultRelativePath}.`,
			};
		}
		const newerSide = determineNewerSide(sourceMtimeMs, targetHashInfo.mtimeMs);
		const conflictAction = defaultActionForConflict(settings.pdfConflictPolicy);
		return {
			...baseResult(),
			sourceKind,
			sourceLocalPath,
			sourceDisplay,
			sourceSize,
			sourceMtimeMs,
			sourceSha256: srcHash,
			existingVaultPath: targetFile.path,
			vaultSize: targetHashInfo.size,
			vaultMtimeMs: targetHashInfo.mtimeMs,
			vaultSha256: targetHashInfo.sha256,
			newerSide,
			status: "different",
			matchReason: "target-path",
			recommendedAction: conflictAction,
			selectedAction: conflictAction,
			detail: `Differs from Vault file ${targetFile.path} (Zotero ${formatByteSize(sourceSize)}, SHA-256 ${shortHash(srcHash)} vs Vault ${formatByteSize(targetHashInfo.size)}, SHA-256 ${shortHash(targetHashInfo.sha256)}).`,
		};
	}

	// 6. Check if a file ALREADY exists at the exact planned targetPath in Vault
	const existingAtTarget = findVaultFileAtPath(vaultIndex, targetPath);
	if (existingAtTarget) {
		const srcHash = await ensureSourceHash();
		const vaultInfo = await getVaultFileHash(app, existingAtTarget, vaultIndex, isDesktop);
		if (srcHash === vaultInfo.sha256) {
			return {
				...baseResult(),
				sourceKind,
				sourceLocalPath,
				sourceUrl,
				sourceDisplay,
				sourceSize,
				sourceMtimeMs,
				sourceSha256: srcHash,
				existingVaultPath: existingAtTarget.path,
				vaultSize: vaultInfo.size,
				vaultMtimeMs: vaultInfo.mtimeMs,
				vaultSha256: vaultInfo.sha256,
				newerSide: "equal",
				status: "identical",
				matchReason: "target-path",
				recommendedAction: "skip",
				selectedAction: "skip",
				detail: `Already in Vault at ${existingAtTarget.path} and identical (SHA-256 ${shortHash(srcHash)}).`,
			};
		}

		const newerSide = determineNewerSide(sourceMtimeMs, vaultInfo.mtimeMs);
		const conflictAction = defaultActionForConflict(settings.pdfConflictPolicy);
		return {
			...baseResult(),
			sourceKind,
			sourceLocalPath,
			sourceUrl,
			sourceDisplay,
			sourceSize,
			sourceMtimeMs,
			sourceSha256: srcHash,
			sourceBytes,
			existingVaultPath: existingAtTarget.path,
			vaultSize: vaultInfo.size,
			vaultMtimeMs: vaultInfo.mtimeMs,
			vaultSha256: vaultInfo.sha256,
			newerSide,
			status: "different",
			matchReason: "target-path",
			recommendedAction: conflictAction,
			selectedAction: conflictAction,
			detail: `Inconsistent with ${existingAtTarget.path}: Zotero (${formatByteSize(sourceSize)}, ${shortHash(srcHash)}) vs Vault (${formatByteSize(vaultInfo.size)}, ${shortHash(vaultInfo.sha256)}).`,
		};
	}

	// 7. Not at targetPath -> search elsewhere in the Vault by filename first, then by exact byte size + SHA-256!
	const filenameMatches = collectFilenameCandidatesInVault(vaultIndex, targetPath, attachment, citeKey);
	let firstFilenameDiff: { file: TFile; sha256: string; size: number; mtimeMs: number } | null = null;

	if (filenameMatches.length > 0) {
		const srcHash = await ensureSourceHash();
		for (const candidateFile of filenameMatches) {
			const vaultInfo = await getVaultFileHash(app, candidateFile, vaultIndex, isDesktop);
			if (vaultInfo.sha256 === srcHash) {
				return {
					...baseResult(),
					sourceKind,
					sourceLocalPath,
					sourceUrl,
					sourceDisplay,
					sourceSize,
					sourceMtimeMs,
					sourceSha256: srcHash,
					existingVaultPath: candidateFile.path,
					vaultSize: vaultInfo.size,
					vaultMtimeMs: vaultInfo.mtimeMs,
					vaultSha256: vaultInfo.sha256,
					newerSide: "equal",
					status: "identical-elsewhere",
					matchReason: "filename-and-hash",
					recommendedAction: "skip",
					selectedAction: "skip",
					detail: `Identical PDF already exists in Vault at ${candidateFile.path} (SHA-256 ${shortHash(srcHash)}).`,
				};
			}
			if (!firstFilenameDiff) {
				firstFilenameDiff = { file: candidateFile, ...vaultInfo };
			}
		}
	}

	// Size-indexed SHA-256 scan catches renamed duplicates anywhere in Vault with near-zero I/O!
	if (typeof sourceSize === "number" && sourceSize > 0) {
		const sameSizeFiles = vaultIndex.bySize.get(sourceSize) || [];
		if (sameSizeFiles.length > 0) {
			const srcHash = await ensureSourceHash();
			for (const candidateFile of sameSizeFiles) {
				const vaultInfo = await getVaultFileHash(app, candidateFile, vaultIndex, isDesktop);
				if (vaultInfo.sha256 === srcHash) {
					return {
						...baseResult(),
						sourceKind,
						sourceLocalPath,
						sourceUrl,
						sourceDisplay,
						sourceSize,
						sourceMtimeMs,
						sourceSha256: srcHash,
						existingVaultPath: candidateFile.path,
						vaultSize: vaultInfo.size,
						vaultMtimeMs: vaultInfo.mtimeMs,
						vaultSha256: vaultInfo.sha256,
						newerSide: "equal",
						status: "identical-elsewhere",
						matchReason: "content-hash",
						recommendedAction: "skip",
						selectedAction: "skip",
						detail: `Identical PDF already exists in Vault under another path/name: ${candidateFile.path} (SHA-256 ${shortHash(srcHash)}).`,
					};
				}
			}
		}
	}

	// If a same-named PDF exists elsewhere in Vault with different content, alert the user!
	if (firstFilenameDiff) {
		const srcHash = await ensureSourceHash();
		const newerSide = determineNewerSide(sourceMtimeMs, firstFilenameDiff.mtimeMs);
		const conflictAction = defaultActionForConflict(settings.pdfConflictPolicy);
		return {
			...baseResult(),
			sourceKind,
			sourceLocalPath,
			sourceUrl,
			sourceDisplay,
			sourceSize,
			sourceMtimeMs,
			sourceSha256: srcHash,
			sourceBytes,
			existingVaultPath: firstFilenameDiff.file.path,
			vaultSize: firstFilenameDiff.size,
			vaultMtimeMs: firstFilenameDiff.mtimeMs,
			vaultSha256: firstFilenameDiff.sha256,
			newerSide,
			status: "different-elsewhere",
			matchReason: "filename-different",
			recommendedAction: conflictAction,
			selectedAction: conflictAction,
			detail: `A same-named PDF exists at ${firstFilenameDiff.file.path} with different content: Zotero (${formatByteSize(sourceSize)}, ${shortHash(srcHash)}) vs Vault (${formatByteSize(firstFilenameDiff.size)}, ${shortHash(firstFilenameDiff.sha256)}).`,
		};
	}

	// Verify local file actually has a PDF header if not already hashed
	if (sourceLocalPath && !sourceBytes) {
		const bytes = await loadLocalBytes();
		if (!isValidPdfBuffer(bytes)) {
			return {
				...baseResult(),
				sourceKind,
				sourceLocalPath,
				sourceDisplay,
				sourceSize,
				sourceMtimeMs,
				status: "unresolved",
				matchReason: "none",
				recommendedAction: "skip",
				selectedAction: "skip",
				detail: `File at ${sourceLocalPath} does not have a valid %PDF- header.`,
				resolutionHint: "Check whether the attachment file in Zotero is corrupted or actually an HTML/placeholder file.",
			};
		}
	}

	return {
		...baseResult(),
		sourceKind,
		sourceLocalPath,
		sourceUrl,
		sourceDisplay,
		sourceSize,
		sourceMtimeMs,
		sourceSha256,
		sourceBytes,
		status: "missing",
		matchReason: "none",
		recommendedAction: "copy",
		selectedAction: "copy",
		detail: `Not in Vault yet. Ready to copy to ${targetPath} (${formatByteSize(sourceSize)}).`,
	};
}

export async function inspectPdfAttachmentsForReferences(
	app: App,
	references: Reference[],
	settings: ZoteroLibrarySettings,
	env: PdfSyncEnvironment = {},
): Promise<{ results: PdfInspectionResult[]; vaultIndex: VaultPdfIndex }> {
	const isDesktop = env.isDesktop ?? Platform.isDesktop;
	const vaultBasePath = env.vaultBasePath ?? (isDesktop ? getVaultBasePath(app) : "");
	const detectedBaseAttachmentPath =
		env.detectedBaseAttachmentPath ??
		(isDesktop && !(settings.zoteroLinkedAttachmentBaseDir || "").trim()
			? await detectZoteroBaseAttachmentPath(isDesktop)
			: "");
	const vaultIndex = buildVaultPdfIndex(app);
	const preferImmediateUrlCheck = env.preferImmediateUrlCheck ?? references.length <= 1;

	const workItems: Array<{ reference: Reference; attachment: ReferenceAttachment; indexInReference: number; totalInReference: number }> = [];
	for (const reference of references) {
		const pdfs = getPdfAttachments(reference);
		pdfs.forEach((attachment, indexInReference) => {
			workItems.push({ reference, attachment, indexInReference, totalInReference: pdfs.length });
		});
	}

	const usedTargetPaths = new Set<string>();
	const localApiProbeState = { unavailable: false };
	const results: PdfInspectionResult[] = [];
	for (let i = 0; i < workItems.length; i++) {
		if (env.signal?.aborted) break;
		const item = workItems[i];
		const label = item.reference.citationKey || item.reference.title || item.attachment.title || `PDF ${i + 1}`;
		env.onProgress?.(i, workItems.length, label);
		const inspected = await inspectSinglePdfAttachment({
			app,
			reference: item.reference,
			attachment: item.attachment,
			indexInReference: item.indexInReference,
			totalInReference: item.totalInReference,
			settings,
			vaultIndex,
			isDesktop,
			vaultBasePath,
			detectedBaseAttachmentPath,
			binaryHttpGet: env.binaryHttpGet,
			preferImmediateUrlCheck,
			usedTargetPaths,
			localApiProbeState,
		});
		results.push(inspected);
	}
	env.onProgress?.(results.length, workItems.length, "Done");

	return { results, vaultIndex };
}

async function ensureVaultFolderExists(app: App, folderPath: string): Promise<void> {
	const cleaned = folderPath.replace(/^\/+|\/+$/g, "");
	if (!cleaned) return;
	const segments = cleaned.split("/").filter(Boolean);
	let current = "";
	for (const segment of segments) {
		current = current ? `${current}/${segment}` : segment;
		if (!(await app.vault.adapter.exists(current))) {
			await app.vault.adapter.mkdir(current);
		}
	}
}

async function writeBinaryToVault(app: App, targetPath: string, bytes: Uint8Array): Promise<TFile | null> {
	const safePath = vaultRelativePath(targetPath);
	const folder = safePath.includes("/") ? safePath.slice(0, safePath.lastIndexOf("/")) : "";
	if (folder) {
		await ensureVaultFolderExists(app, folder);
	}
	const copyBuffer = new Uint8Array(bytes.byteLength);
	copyBuffer.set(bytes);
	const arrayBuffer = copyBuffer.buffer;

	const existing = app.vault.getAbstractFileByPath(safePath);
	if (existing instanceof TFile && typeof app.vault.modifyBinary === "function") {
		await app.vault.modifyBinary(existing, arrayBuffer);
		return existing;
	}
	if (!existing && typeof app.vault.createBinary === "function") {
		return await app.vault.createBinary(safePath, arrayBuffer);
	}
	await app.vault.adapter.writeBinary(safePath, arrayBuffer);
	const refreshed = app.vault.getAbstractFileByPath(safePath);
	return refreshed instanceof TFile ? refreshed : null;
}

async function allocateNonCollidingVaultPath(app: App, desiredPath: string, vaultIndex: VaultPdfIndex): Promise<string> {
	const base = desiredPath.replace(/\.pdf$/i, "");
	let candidate = `${base}-zotero.pdf`;
	let counter = 2;
	while (findVaultFileAtPath(vaultIndex, candidate) || await app.vault.adapter.exists(candidate)) {
		candidate = `${base}-zotero-${counter}.pdf`;
		counter++;
	}
	return vaultRelativePath(candidate);
}

export async function executePdfSyncPlan(
	app: App,
	items: PdfInspectionResult[],
	vaultIndex: VaultPdfIndex,
	env: PdfSyncEnvironment = {},
): Promise<PdfSyncExecutionSummary> {
	const isDesktop = env.isDesktop ?? Platform.isDesktop;
	const summary: PdfSyncExecutionSummary = {
		copied: 0,
		overwritten: 0,
		keptBoth: 0,
		skipped: 0,
		alreadyIdentical: 0,
		linkedInVault: 0,
		failed: 0,
		errors: [],
		results: items,
	};

	const actionable = items.filter(item => item.selectedAction !== "skip");
	let completedActionable = 0;

	for (const item of items) {
		if (env.signal?.aborted) break;

		if (item.selectedAction === "skip") {
			item.executionState = "skipped";
			if (item.status === "identical" || item.status === "identical-elsewhere") {
				summary.alreadyIdentical++;
			} else if (item.status === "linked-in-vault") {
				summary.linkedInVault++;
			} else {
				summary.skipped++;
			}
			continue;
		}

		env.onProgress?.(completedActionable, actionable.length, item.citeKey || item.attachmentTitle);

		try {
			let bytes = item.sourceBytes;
			if (!bytes) {
				if (item.sourceLocalPath) {
					const fs = await loadNodeFs();
					bytes = Uint8Array.from(await fs.promises.readFile(item.sourceLocalPath));
				} else if (item.sourceUrl) {
					const fetched = await fetchPdfFromRemoteUrl(item.sourceUrl, isDesktop, env.binaryHttpGet);
					if (!fetched.ok || !fetched.bytes) {
						throw new Error(fetched.reason || "Failed to download PDF.");
					}
					bytes = fetched.bytes;
				} else {
					throw new Error("No readable PDF source is available.");
				}
			}

			if (!isValidPdfBuffer(bytes)) {
				throw new Error("Source file does not contain a valid PDF header (%PDF-).");
			}

			const sha256 = item.sourceSha256 || await computeSha256Hex(bytes, isDesktop);
			item.sourceSha256 = sha256;
			item.sourceSize = bytes.byteLength;

			// For deferred linked URL downloads, double-check Vault content hashes right before writing!
			if (item.deferredDownload && item.selectedAction === "copy") {
				const sameSizeFiles = vaultIndex.bySize.get(bytes.byteLength) || [];
				let duplicateVaultPath = "";
				for (const candidateFile of sameSizeFiles) {
					const vaultInfo = await getVaultFileHash(app, candidateFile, vaultIndex, isDesktop);
					if (vaultInfo.sha256 === sha256) {
						duplicateVaultPath = candidateFile.path;
						break;
					}
				}
				if (duplicateVaultPath) {
					item.status = "identical-elsewhere";
					item.matchReason = "content-hash";
					item.existingVaultPath = duplicateVaultPath;
					item.executionState = "skipped";
					item.executionPath = duplicateVaultPath;
					item.detail = `Downloaded PDF matches existing Vault file ${duplicateVaultPath} (SHA-256 ${shortHash(sha256)}). Skipped duplicate copy.`;
					summary.alreadyIdentical++;
					completedActionable++;
					continue;
				}
			}

			let destinationPath = item.targetPath;
			let state: "copied" | "overwritten" | "kept-both" = "copied";

			if (item.selectedAction === "overwrite") {
				destinationPath = item.status === "different-elsewhere" && item.existingVaultPath
					? item.existingVaultPath
					: item.targetPath;
				state = "overwritten";
			} else if (item.selectedAction === "keep-both") {
				const baseDesired = item.status === "different-elsewhere" && !findVaultFileAtPath(vaultIndex, item.targetPath)
					? item.targetPath
					: await allocateNonCollidingVaultPath(app, item.targetPath, vaultIndex);
				destinationPath = baseDesired;
				state = "kept-both";
			}

			const writtenFile = await writeBinaryToVault(app, destinationPath, bytes);
			if (writtenFile) {
				registerFileInVaultIndex(vaultIndex, writtenFile, sha256, bytes.byteLength);
			}

			item.executionState = state;
			item.executionPath = destinationPath;
			item.existingVaultPath = destinationPath;
			item.vaultSize = bytes.byteLength;
			item.vaultSha256 = sha256;
			item.status = "identical";
			item.selectedAction = "skip";
			item.executionMessage = state === "overwritten"
				? `Overwrote ${destinationPath}`
				: state === "kept-both"
					? `Saved copy to ${destinationPath}`
					: `Copied to ${destinationPath}`;
			item.detail = `${item.executionMessage} (${formatByteSize(bytes.byteLength)}, SHA-256 ${shortHash(sha256)}).`;

			if (state === "overwritten") summary.overwritten++;
			else if (state === "kept-both") summary.keptBoth++;
			else summary.copied++;
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			item.executionState = "failed";
			item.executionMessage = message;
			summary.failed++;
			summary.errors.push({
				citeKey: item.citeKey,
				targetPath: item.targetPath,
				message,
			});
		}

		completedActionable++;
	}

	env.onProgress?.(completedActionable, actionable.length, "Done");
	return summary;
}

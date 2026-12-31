import { isRecord, normalizeAttachmentLinkMode } from "../bib-data";
import {
	loadNodeChildProcess,
	loadNodeFs,
	loadNodeOs,
	loadNodePath,
	loadNodeSqlite,
} from "../node-builtins";
import type { BibData, Creator } from "../types";
import {
	buildBibDataFromNormalized,
	decodeFileUriToPath,
	normalizeZoteroDateToIso,
	zoteroAnnotationTypeFromCode,
	type NormalizedAnnotationInput,
	type NormalizedAttachmentInput,
	type NormalizedCollectionInput,
	type NormalizedItemInput,
	type NormalizedNoteInput,
} from "./zotero-normalizer";

export interface SqliteResolvedPaths {
	zoteroDataDir: string;
	dbPath: string;
}

export interface SqliteLoadResult {
	data: BibData;
	dbPath: string;
	zoteroDataDir: string;
	fingerprint: string;
	lastModifiedIso: string;
	bbtCitationKeys: Map<string, string>;
}

type SqlRow = Record<string, unknown>;

interface SqliteQueryRunner {
	query(sql: string): Promise<SqlRow[]>;
	close(): void;
}

function asStr(value: unknown): string {
	if (typeof value === "string") return value;
	if (typeof value === "number" || typeof value === "boolean") return String(value);
	return "";
}

function asNum(value: unknown): number {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeZoteroSqliteDate(value: string): string {
	const trimmed = value.trim();
	// Zotero stores multipart date fields in itemDataValues as "<YYYY-MM-DD> <rawDate>"
	// (e.g. "2024-00-00 2024" or "2016-09-19 2016-09-19").
	const match = trimmed.match(/^\d{4}-\d{2}-\d{2}\s+(.+)$/);
	return match ? match[1].trim() : trimmed;
}

async function expandHomePath(rawPath: string): Promise<string> {
	const os = await loadNodeOs();
	const path = await loadNodePath();
	const trimmed = (rawPath || "").trim();
	if (!trimmed) {
		return path.join(os.homedir(), "Zotero");
	}
	if (trimmed === "~") {
		return os.homedir();
	}
	if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
		return path.join(os.homedir(), trimmed.slice(2));
	}
	return path.resolve(trimmed);
}

export async function resolveSqliteDatabasePaths(configuredPath: string): Promise<SqliteResolvedPaths> {
	const fs = await loadNodeFs();
	const path = await loadNodePath();
	const resolved = await expandHomePath(configuredPath);

	if (resolved.toLowerCase().endsWith(".sqlite") || resolved.toLowerCase().endsWith(".db")) {
		return {
			zoteroDataDir: path.dirname(resolved),
			dbPath: resolved,
		};
	}

	try {
		if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
			return {
				zoteroDataDir: path.dirname(resolved),
				dbPath: resolved,
			};
		}
	} catch {
		// Fall through to directory assumption
	}

	return {
		zoteroDataDir: resolved,
		dbPath: path.join(resolved, "zotero.sqlite"),
	};
}

export async function getSqliteSourceFingerprint(dbPath: string): Promise<{
	fingerprint: string;
	lastModifiedIso: string;
}> {
	const fs = await loadNodeFs();
	if (!fs.existsSync(dbPath)) {
		throw new Error(`Zotero SQLite database not found at "${dbPath}".`);
	}

	const mainStat = fs.statSync(dbPath);
	let latestMtimeMs = mainStat.mtimeMs;
	const parts = [`main:${mainStat.mtimeMs}:${mainStat.size}`];

	const walPath = `${dbPath}-wal`;
	if (fs.existsSync(walPath)) {
		const walStat = fs.statSync(walPath);
		if (walStat.mtimeMs > latestMtimeMs) latestMtimeMs = walStat.mtimeMs;
		parts.push(`wal:${walStat.mtimeMs}:${walStat.size}`);
	}

	return {
		fingerprint: parts.join("|"),
		lastModifiedIso: new Date(latestMtimeMs).toISOString(),
	};
}

async function copySqliteWithSidecars(sourceDbPath: string, targetDir: string, targetBaseName: string): Promise<string> {
	const fs = await loadNodeFs();
	const path = await loadNodePath();
	const targetDbPath = path.join(targetDir, targetBaseName);

	await fs.promises.copyFile(sourceDbPath, targetDbPath);
	for (const suffix of ["-wal", "-shm"]) {
		const sidecarSource = `${sourceDbPath}${suffix}`;
		if (fs.existsSync(sidecarSource)) {
			try {
				await fs.promises.copyFile(sidecarSource, `${targetDbPath}${suffix}`);
			} catch {
				// Best-effort copy for WAL sidecars if Zotero rotated them mid-copy
			}
		}
	}
	return targetDbPath;
}

async function createSqliteRunner(snapshotDbPath: string): Promise<SqliteQueryRunner> {
	// Primary engine: Node/Electron built-in node:sqlite (zero external dependencies, full WAL support)
	try {
		const sqliteMod = await loadNodeSqlite();
		if (typeof sqliteMod.DatabaseSync === "function") {
			const db = new sqliteMod.DatabaseSync(snapshotDbPath);
			if (typeof db.exec === "function") {
				try {
					db.exec("PRAGMA query_only = ON;");
				} catch {
					// Ignore if unsupported
				}
			}
			return {
				query(sql: string): Promise<SqlRow[]> {
					const rawRows = db.prepare(sql).all();
					return Promise.resolve(rawRows.filter(isRecord));
				},
				close(): void {
					db.close();
				},
			};
		}
	} catch {
		// Fall back to sqlite3 CLI below
	}

	// Fallback engine: sqlite3 CLI with -json output
	const childProcess = await loadNodeChildProcess();
	return {
		query(sql: string): Promise<SqlRow[]> {
			return new Promise((resolve, reject) => {
				childProcess.execFile(
					"sqlite3",
					["-json", snapshotDbPath, sql],
					{ maxBuffer: 64 * 1024 * 1024 },
					(error, stdout, stderr) => {
						if (error) {
							reject(
								new Error(
									`Failed to query Zotero SQLite database (neither node:sqlite nor sqlite3 CLI succeeded): ${stderr || error.message}`,
								),
							);
							return;
						}
						const trimmed = stdout.trim();
						if (!trimmed) {
							resolve([]);
							return;
						}
						try {
							const parsed: unknown = JSON.parse(trimmed);
							resolve(Array.isArray(parsed) ? (parsed as unknown[]).filter(isRecord) : []);
						} catch (parseErr) {
							reject(
								new Error(
									`Failed to parse sqlite3 JSON output: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}`,
								),
							);
						}
					},
				);
			});
		},
		close(): void {
			// Nothing to close for CLI execution
		},
	};
}

async function listTables(runner: SqliteQueryRunner): Promise<Set<string>> {
	const rows = await runner.query("SELECT name FROM sqlite_master WHERE type IN ('table', 'view');");
	return new Set(rows.map(r => asStr(r.name)));
}

async function readOptionalBbtCitationKeys(zoteroDataDir: string, tempDir: string): Promise<Map<string, string>> {
	const fs = await loadNodeFs();
	const path = await loadNodePath();
	const map = new Map<string, string>();
	const bbtDbPath = path.join(zoteroDataDir, "better-bibtex.sqlite");
	if (!fs.existsSync(bbtDbPath)) return map;

	let runner: SqliteQueryRunner | null = null;
	try {
		const snapshotPath = await copySqliteWithSidecars(bbtDbPath, tempDir, "better-bibtex.sqlite");
		runner = await createSqliteRunner(snapshotPath);
		const tables = await listTables(runner);
		if (!tables.has("citationkey")) return map;
		const rows = await runner.query("SELECT itemKey, citationKey FROM citationkey WHERE itemKey IS NOT NULL AND citationKey IS NOT NULL;");
		for (const row of rows) {
			const itemKey = asStr(row.itemKey).trim();
			const citationKey = asStr(row.citationKey).trim();
			if (itemKey && citationKey) {
				map.set(itemKey, citationKey);
			}
		}
	} catch {
		// BBT database is optional; ignore errors cleanly
	} finally {
		runner?.close();
	}
	return map;
}

export async function loadOptionalBbtCitationKeys(configuredPath: string): Promise<Map<string, string>> {
	const fs = await loadNodeFs();
	const os = await loadNodeOs();
	const path = await loadNodePath();
	try {
		const { zoteroDataDir } = await resolveSqliteDatabasePaths(configuredPath);
		const bbtDbPath = path.join(zoteroDataDir, "better-bibtex.sqlite");
		if (!fs.existsSync(bbtDbPath)) return new Map<string, string>();
		const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "zotero-lib-view-bbt-"));
		try {
			return await readOptionalBbtCitationKeys(zoteroDataDir, tempDir);
		} finally {
			try {
				await fs.promises.rm(tempDir, { recursive: true, force: true });
			} catch {
				// Best-effort cleanup
			}
		}
	} catch {
		return new Map<string, string>();
	}
}

function resolveAttachmentLocalPath(
	rawPath: string,
	attachmentKey: string,
	zoteroDataDir: string,
	joinPath: (...segments: string[]) => string,
	linkedAttachmentBaseDir = "",
): string {
	const trimmed = rawPath.trim();
	if (!trimmed) return "";
	if (trimmed.startsWith("storage:")) {
		const fileName = trimmed.slice("storage:".length);
		if (!fileName) return "";
		return joinPath(zoteroDataDir, "storage", attachmentKey, fileName);
	}
	if (trimmed.startsWith("attachments:")) {
		const relative = trimmed.slice("attachments:".length).replace(/^[/\\]+/, "");
		if (!relative) return "";
		if (linkedAttachmentBaseDir) {
			return joinPath(linkedAttachmentBaseDir, relative);
		}
		return trimmed;
	}
	if (trimmed.toLowerCase().startsWith("file://")) {
		return decodeFileUriToPath(trimmed);
	}
	return trimmed;
}

export async function readZoteroSqliteBibData(
	configuredPath: string,
	options?: { linkedAttachmentBaseDir?: string },
): Promise<SqliteLoadResult> {
	const fs = await loadNodeFs();
	const os = await loadNodeOs();
	const path = await loadNodePath();

	const { zoteroDataDir, dbPath } = await resolveSqliteDatabasePaths(configuredPath);
	const resolvedLinkedBaseDir = (options?.linkedAttachmentBaseDir || "").trim()
		? await expandHomePath(options?.linkedAttachmentBaseDir || "")
		: "";
	const { fingerprint, lastModifiedIso } = await getSqliteSourceFingerprint(dbPath);

	const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "zotero-lib-view-sqlite-"));
	let runner: SqliteQueryRunner | null = null;

	try {
		const snapshotPath = await copySqliteWithSidecars(dbPath, tempDir, "zotero.sqlite");
		runner = await createSqliteRunner(snapshotPath);
		const tables = await listTables(runner);

		if (!tables.has("items") || !tables.has("itemTypes")) {
			throw new Error(`The file "${dbPath}" does not appear to be a valid Zotero SQLite database.`);
		}

		let userLibraryId = 1;
		if (tables.has("libraries")) {
			const libRows = await runner.query("SELECT libraryID FROM libraries WHERE type = 'user' ORDER BY libraryID ASC LIMIT 1;");
			if (libRows.length > 0) {
				userLibraryId = asNum(libRows[0].libraryID) || 1;
			}
		}

		const hasDeletedItems = tables.has("deletedItems");
		const deletedItemsJoin = hasDeletedItems ? "LEFT JOIN deletedItems d ON d.itemID = i.itemID" : "";
		const notDeletedClause = hasDeletedItems ? "AND d.itemID IS NULL" : "";
		const fieldsTable = tables.has("fieldsCombined") ? "fieldsCombined" : "fields";

		// 1. All non-deleted items in user library
		const rawItems = await runner.query(
			`SELECT i.itemID, i.key, it.typeName AS itemType, i.dateAdded, i.dateModified, i.version
			 FROM items i
			 JOIN itemTypes it ON it.itemTypeID = i.itemTypeID
			 ${deletedItemsJoin}
			 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`,
		);

		// 2. Item metadata fields
		const fieldsByItemId = new Map<number, Record<string, string>>();
		if (tables.has("itemData") && tables.has("itemDataValues") && tables.has(fieldsTable)) {
			const fieldRows = await runner.query(
				`SELECT id.itemID, f.fieldName, v.value
				 FROM itemData id
				 JOIN items i ON i.itemID = id.itemID
				 ${deletedItemsJoin}
				 JOIN ${fieldsTable} f ON f.fieldID = id.fieldID
				 JOIN itemDataValues v ON v.valueID = id.valueID
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`,
			);
			for (const row of fieldRows) {
				const itemId = asNum(row.itemID);
				const fieldName = asStr(row.fieldName);
				if (!fieldName) continue;
				const value = fieldName === "date" ? normalizeZoteroSqliteDate(asStr(row.value)) : asStr(row.value);
				let map = fieldsByItemId.get(itemId);
				if (!map) {
					map = {};
					fieldsByItemId.set(itemId, map);
				}
				map[fieldName] = value;
			}
		}

		// 3. Creators
		const creatorsByItemId = new Map<number, Creator[]>();
		if (tables.has("itemCreators") && tables.has("creators") && tables.has("creatorTypes")) {
			const creatorRows = await runner.query(
				`SELECT ic.itemID, ct.creatorType, c.firstName, c.lastName, c.fieldMode
				 FROM itemCreators ic
				 JOIN items i ON i.itemID = ic.itemID
				 ${deletedItemsJoin}
				 JOIN creators c ON c.creatorID = ic.creatorID
				 JOIN creatorTypes ct ON ct.creatorTypeID = ic.creatorTypeID
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause}
				 ORDER BY ic.itemID ASC, ic.orderIndex ASC;`,
			);
			for (const row of creatorRows) {
				const itemId = asNum(row.itemID);
				const creatorType = asStr(row.creatorType) || "author";
				const firstName = asStr(row.firstName);
				const lastName = asStr(row.lastName);
				const fieldMode = asNum(row.fieldMode);
				const creator: Creator = fieldMode === 1
					? { creatorType, name: lastName || firstName }
					: {
						creatorType,
						...(firstName ? { firstName } : {}),
						...(lastName ? { lastName } : {}),
					};
				const list = creatorsByItemId.get(itemId);
				if (list) list.push(creator);
				else creatorsByItemId.set(itemId, [creator]);
			}
		}

		// 4. Tags
		const tagsByItemId = new Map<number, string[]>();
		if (tables.has("itemTags") && tables.has("tags")) {
			const tagRows = await runner.query(
				`SELECT it.itemID, t.name
				 FROM itemTags it
				 JOIN items i ON i.itemID = it.itemID
				 ${deletedItemsJoin}
				 JOIN tags t ON t.tagID = it.tagID
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`,
			);
			for (const row of tagRows) {
				const itemId = asNum(row.itemID);
				const name = asStr(row.name).trim();
				if (!name) continue;
				const list = tagsByItemId.get(itemId);
				if (list) list.push(name);
				else tagsByItemId.set(itemId, [name]);
			}
		}

		// 5. Collections and collection memberships
		const collections: NormalizedCollectionInput[] = [];
		const itemKeysByCollectionKey = new Map<string, string[]>();
		if (tables.has("collections")) {
			const deletedColJoin = tables.has("deletedCollections")
				? "LEFT JOIN deletedCollections dc ON dc.collectionID = c.collectionID"
				: "";
			const deletedColWhere = tables.has("deletedCollections")
				? "AND dc.collectionID IS NULL"
				: "";
			const colRows = await runner.query(
				`SELECT c.collectionID, c.key, c.collectionName, p.key AS parentKey
				 FROM collections c
				 LEFT JOIN collections p ON p.collectionID = c.parentCollectionID
				 ${deletedColJoin}
				 WHERE c.libraryID = ${userLibraryId} ${deletedColWhere};`,
			);

			if (tables.has("collectionItems")) {
				const colItemRows = await runner.query(
					`SELECT c.key AS collectionKey, i.key AS itemKey
					 FROM collectionItems ci
					 JOIN collections c ON c.collectionID = ci.collectionID
					 ${deletedColJoin}
					 JOIN items i ON i.itemID = ci.itemID
					 ${deletedItemsJoin}
					 WHERE c.libraryID = ${userLibraryId} ${deletedColWhere} ${notDeletedClause};`,
				);
				for (const row of colItemRows) {
					const collectionKey = asStr(row.collectionKey);
					const itemKey = asStr(row.itemKey);
					if (!collectionKey || !itemKey) continue;
					const list = itemKeysByCollectionKey.get(collectionKey);
					if (list) list.push(itemKey);
					else itemKeysByCollectionKey.set(collectionKey, [itemKey]);
				}
			}

			for (const row of colRows) {
				const key = asStr(row.key);
				if (!key) continue;
				collections.push({
					key,
					name: asStr(row.collectionName),
					parentKey: asStr(row.parentKey),
					itemKeys: itemKeysByCollectionKey.get(key) || [],
				});
			}
		}

		// 6. Attachments
		const attachments: NormalizedAttachmentInput[] = [];
		if (tables.has("itemAttachments")) {
			const attRows = await runner.query(
				`SELECT ia.itemID, i.key, p.key AS parentKey, ia.linkMode, ia.contentType, ia.path, i.dateAdded, i.dateModified
				 FROM itemAttachments ia
				 JOIN items i ON i.itemID = ia.itemID
				 LEFT JOIN items p ON p.itemID = ia.parentItemID
				 ${deletedItemsJoin}
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`,
			);
			for (const row of attRows) {
				const itemId = asNum(row.itemID);
				const key = asStr(row.key);
				const parentItemKey = asStr(row.parentKey);
				if (!key || !parentItemKey) continue;
				const itemFields = fieldsByItemId.get(itemId) || {};
				const rawPath = asStr(row.path).trim();
				const linkMode = normalizeAttachmentLinkMode(row.linkMode);
				const attachmentUrl = (itemFields.url || "").trim();
				const resolvedPath = resolveAttachmentLocalPath(
					rawPath,
					key,
					zoteroDataDir,
					(...segments) => path.join(...segments),
					resolvedLinkedBaseDir,
				);
				const filename = rawPath.startsWith("storage:")
					? rawPath.slice("storage:".length)
					: (resolvedPath && !resolvedPath.startsWith("attachments:") ? path.basename(resolvedPath) : "");
				attachments.push({
					key,
					parentItemKey,
					title: itemFields.title || filename || (resolvedPath ? path.basename(resolvedPath) : ""),
					path: resolvedPath,
					...(rawPath ? { rawPath } : {}),
					...(filename ? { filename } : {}),
					...(linkMode ? { linkMode } : {}),
					...(attachmentUrl ? { url: attachmentUrl } : {}),
					contentType: asStr(row.contentType),
					dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
					dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
					tags: tagsByItemId.get(itemId) || [],
					uri: `http://zotero.org/users/local/0/items/${key}`,
					select: `zotero://select/library/items/${key}`,
				});
			}
		}

		// 7. Child Notes
		const notes: NormalizedNoteInput[] = [];
		if (tables.has("itemNotes")) {
			const noteRows = await runner.query(
				`SELECT n.itemID, i.key, p.key AS parentKey, n.note, i.dateAdded, i.dateModified, i.version
				 FROM itemNotes n
				 JOIN items i ON i.itemID = n.itemID
				 LEFT JOIN items p ON p.itemID = n.parentItemID
				 ${deletedItemsJoin}
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause};`,
			);
			for (const row of noteRows) {
				const itemId = asNum(row.itemID);
				const key = asStr(row.key);
				const parentItemKey = asStr(row.parentKey);
				if (!key || !parentItemKey) continue;
				notes.push({
					key,
					parentItemKey,
					note: asStr(row.note),
					dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
					dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
					tags: tagsByItemId.get(itemId) || [],
					uri: `http://zotero.org/users/local/0/items/${key}`,
					version: asNum(row.version),
				});
			}
		}

		// 8. Native PDF Annotations
		const annotations: NormalizedAnnotationInput[] = [];
		if (tables.has("itemAnnotations")) {
			const deletedParentJoin = hasDeletedItems ? "LEFT JOIN deletedItems dp ON dp.itemID = p.itemID" : "";
			const deletedParentWhere = hasDeletedItems ? "AND dp.itemID IS NULL" : "";
			const annRows = await runner.query(
				`SELECT a.itemID, i.key, p.key AS parentKey, a.type, a.text, a.comment, a.color, a.pageLabel, a.sortIndex, a.position, i.dateAdded, i.dateModified, i.version
				 FROM itemAnnotations a
				 JOIN items i ON i.itemID = a.itemID
				 JOIN items p ON p.itemID = a.parentItemID
				 ${deletedItemsJoin}
				 ${deletedParentJoin}
				 WHERE i.libraryID = ${userLibraryId} ${notDeletedClause} ${deletedParentWhere};`,
			);
			for (const row of annRows) {
				const itemId = asNum(row.itemID);
				const key = asStr(row.key);
				const parentAttachmentKey = asStr(row.parentKey);
				if (!key || !parentAttachmentKey) continue;
				annotations.push({
					key,
					parentAttachmentKey,
					annotationType: zoteroAnnotationTypeFromCode(asNum(row.type)),
					text: asStr(row.text),
					comment: asStr(row.comment),
					color: asStr(row.color) || "#ffd400",
					pageLabel: asStr(row.pageLabel),
					sortIndex: asStr(row.sortIndex),
					position: asStr(row.position),
					dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
					dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
					tags: tagsByItemId.get(itemId) || [],
					version: asNum(row.version),
				});
			}
		}

		// 9. Optional BBT citationkey lookup for users on Zotero 6/7 with Better BibTeX
		const bbtCitationKeys = await readOptionalBbtCitationKeys(zoteroDataDir, tempDir);

		const normalizedItems: NormalizedItemInput[] = [];
		for (const row of rawItems) {
			const itemID = asNum(row.itemID);
			const itemKey = asStr(row.key);
			const itemType = asStr(row.itemType);
			if (!itemKey || !itemType) continue;
			if (itemType === "attachment" || itemType === "note" || itemType === "annotation") continue;

			normalizedItems.push({
				itemID,
				itemKey,
				itemType,
				dateAdded: normalizeZoteroDateToIso(asStr(row.dateAdded)),
				dateModified: normalizeZoteroDateToIso(asStr(row.dateModified)),
				version: asNum(row.version),
				fields: fieldsByItemId.get(itemID) || {},
				creators: creatorsByItemId.get(itemID) || [],
				tags: tagsByItemId.get(itemID) || [],
				collectionKeys: [],
				uri: `http://zotero.org/users/local/0/items/${itemKey}`,
				select: `zotero://select/library/items/${itemKey}`,
			});
		}

		const data = buildBibDataFromNormalized({
			items: normalizedItems,
			attachments,
			notes,
			annotations,
			collections,
			bbtCitationKeys,
			sourceVersion: `zotero-sqlite:${lastModifiedIso}`,
		});

		return {
			data,
			dbPath,
			zoteroDataDir,
			fingerprint,
			lastModifiedIso,
			bbtCitationKeys,
		};
	} finally {
		runner?.close();
		try {
			await fs.promises.rm(tempDir, { recursive: true, force: true });
		} catch {
			// Best-effort cleanup of temp snapshot directory
		}
	}
}

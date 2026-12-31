const assert = require("node:assert/strict");
const fs = require("node:fs");
const { builtinModules } = require("node:module");
const os = require("node:os");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const vm = require("node:vm");
const esbuild = require("esbuild");

function loadTsModule(entry) {
	const result = esbuild.buildSync({
		entryPoints: [entry],
		bundle: true,
		platform: "node",
		target: "es2018",
		supported: { "dynamic-import": false },
		format: "cjs",
		external: ["obsidian", "electron", "node:sqlite", ...builtinModules, ...builtinModules.map(name => `node:${name}`)],
		write: false,
	});
	const sandbox = {
		module: { exports: {} },
		exports: {},
		require,
		console,
		process,
		Buffer,
		URL,
		setTimeout,
		clearTimeout,
	};
	vm.runInNewContext(result.outputFiles[0].text, sandbox);
	return sandbox.module.exports;
}

const normalizer = loadTsModule("src/sources/zotero-normalizer.ts");
const localApi = loadTsModule("src/sources/zotero-local-api.ts");
const sqliteSource = loadTsModule("src/sources/zotero-sqlite.ts");

function createFixtureZoteroDir() {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zotero-sqlite-fixture-"));
	const dbPath = path.join(dir, "zotero.sqlite");
	const db = new DatabaseSync(dbPath);

	db.exec(`
		PRAGMA journal_mode = WAL;
		CREATE TABLE libraries (libraryID INTEGER PRIMARY KEY, type TEXT NOT NULL);
		CREATE TABLE itemTypes (itemTypeID INTEGER PRIMARY KEY, typeName TEXT);
		CREATE TABLE fieldsCombined (fieldID INTEGER PRIMARY KEY, fieldName TEXT NOT NULL);
		CREATE TABLE items (
			itemID INTEGER PRIMARY KEY,
			itemTypeID INT NOT NULL,
			dateAdded TEXT NOT NULL,
			dateModified TEXT NOT NULL,
			libraryID INT NOT NULL,
			key TEXT NOT NULL,
			version INT NOT NULL DEFAULT 0
		);
		CREATE TABLE deletedItems (itemID INTEGER PRIMARY KEY);
		CREATE TABLE itemDataValues (valueID INTEGER PRIMARY KEY, value TEXT);
		CREATE TABLE itemData (itemID INT, fieldID INT, valueID INT, PRIMARY KEY (itemID, fieldID));
		CREATE TABLE creatorTypes (creatorTypeID INTEGER PRIMARY KEY, creatorType TEXT);
		CREATE TABLE creators (creatorID INTEGER PRIMARY KEY, firstName TEXT, lastName TEXT, fieldMode INT);
		CREATE TABLE itemCreators (itemID INT, creatorID INT, creatorTypeID INT, orderIndex INT);
		CREATE TABLE tags (tagID INTEGER PRIMARY KEY, name TEXT NOT NULL);
		CREATE TABLE itemTags (itemID INT, tagID INT, type INT);
		CREATE TABLE collections (
			collectionID INTEGER PRIMARY KEY,
			collectionName TEXT NOT NULL,
			parentCollectionID INT,
			libraryID INT NOT NULL,
			key TEXT NOT NULL
		);
		CREATE TABLE deletedCollections (collectionID INTEGER PRIMARY KEY);
		CREATE TABLE collectionItems (collectionID INT, itemID INT, orderIndex INT);
		CREATE TABLE itemAttachments (itemID INTEGER PRIMARY KEY, parentItemID INT, linkMode INT, contentType TEXT, path TEXT);
		CREATE TABLE itemNotes (itemID INTEGER PRIMARY KEY, parentItemID INT, note TEXT, title TEXT);
		CREATE TABLE itemAnnotations (
			itemID INTEGER PRIMARY KEY,
			parentItemID INT NOT NULL,
			type INTEGER NOT NULL,
			authorName TEXT,
			text TEXT,
			comment TEXT,
			color TEXT,
			pageLabel TEXT,
			sortIndex TEXT NOT NULL,
			position TEXT NOT NULL
		);
	`);

	db.exec(`
		INSERT INTO libraries VALUES (1, 'user'), (2, 'group');
		INSERT INTO itemTypes VALUES (1, 'journalArticle'), (2, 'attachment'), (3, 'note'), (4, 'annotation'), (5, 'book');
		INSERT INTO fieldsCombined VALUES
			(1, 'title'), (2, 'date'), (3, 'publicationTitle'), (4, 'DOI'),
			(5, 'abstractNote'), (6, 'extra'), (7, 'citationKey'), (8, 'url');
		INSERT INTO creatorTypes VALUES (1, 'author'), (2, 'editor');

		-- Top-level item 1 (native citationKey)
		INSERT INTO items VALUES (10, 1, '2026-01-10 08:00:00', '2026-01-12 09:00:00', 1, 'ITEMKEY1', 12);
		-- Attachment for item 1
		INSERT INTO items VALUES (11, 2, '2026-01-10 08:01:00', '2026-01-10 08:01:00', 1, 'ATTKEY01', 12);
		INSERT INTO items VALUES (15, 2, '2026-01-10 08:05:00', '2026-01-10 08:05:00', 1, 'ATTKEY02', 12);
		INSERT INTO items VALUES (16, 2, '2026-01-10 08:06:00', '2026-01-10 08:06:00', 1, 'ATTKEY03', 12);
		-- Child note for item 1 (already contains ANN00001)
		INSERT INTO items VALUES (12, 3, '2026-01-10 08:02:00', '2026-01-11 08:02:00', 1, 'NOTEKEY1', 12);
		-- Two native PDF annotations on ATTKEY01 (one already in note, one new!)
		INSERT INTO items VALUES (13, 4, '2026-01-10 08:03:00', '2026-01-10 08:03:00', 1, 'ANN00001', 12);
		INSERT INTO items VALUES (14, 4, '2026-01-10 08:04:00', '2026-01-12 09:00:00', 1, 'ANN00002', 12);

		-- Top-level item 2 (no native citationKey -> resolves from Extra)
		INSERT INTO items VALUES (20, 5, '2026-02-01 10:00:00', '2026-02-01 10:00:00', 1, 'ITEMKEY2', 15);
		-- Top-level item 3 (resolves from better-bibtex.sqlite)
		INSERT INTO items VALUES (30, 1, '2026-02-05 10:00:00', '2026-02-05 10:00:00', 1, 'ITEMKEY3', 16);
		-- Deleted item (must be excluded)
		INSERT INTO items VALUES (40, 1, '2026-02-06 10:00:00', '2026-02-06 10:00:00', 1, 'DELITEM1', 17);
		INSERT INTO deletedItems VALUES (40);
		-- Group library item (must be excluded from user library)
		INSERT INTO items VALUES (50, 1, '2026-02-07 10:00:00', '2026-02-07 10:00:00', 2, 'GRPITEM1', 18);

		INSERT INTO itemDataValues VALUES
			(1, 'Attention Mechanisms in Practice'),
			(2, '2026-03-15 2026-03-15'),
			(3, 'Nature AI'),
			(4, '10.1000/test.1'),
			(5, 'Abstract text here.'),
			(6, 'smith2026attention'),
			(7, 'Full Text PDF'),
			(8, 'Deep Learning Book'),
			(9, '2025-00-00 2025'),
			(10, 'Citation Key: goodfellow2025book\nOther: value'),
			(11, 'BBT Mapped Paper'),
			(12, '2024'),
			(13, 'Linked Relative PDF'),
			(14, 'arXiv Linked PDF'),
			(15, 'https://arxiv.org/pdf/2601.00001.pdf');

		INSERT INTO itemData VALUES
			(10, 1, 1), (10, 2, 2), (10, 3, 3), (10, 4, 4), (10, 5, 5), (10, 7, 6),
			(11, 1, 7),
			(15, 1, 13),
			(16, 1, 14), (16, 8, 15),
			(20, 1, 8), (20, 2, 9), (20, 6, 10),
			(30, 1, 11), (30, 2, 12);

		INSERT INTO creators VALUES
			(1, 'Alice', 'Smith', 0),
			(2, '', 'Open Science Consortium', 1);
		INSERT INTO itemCreators VALUES
			(10, 1, 1, 0),
			(20, 2, 1, 0);

		INSERT INTO tags VALUES (1, 'transformers'), (2, 'important');
		INSERT INTO itemTags VALUES (10, 1, 0), (10, 2, 0);

		INSERT INTO collections VALUES
			(1, 'AI Research', NULL, 1, 'COLROOT1'),
			(2, 'Attention Papers', 1, 1, 'COLSUB01');
		INSERT INTO collectionItems VALUES (2, 10, 0);

		INSERT INTO itemAttachments VALUES
			(11, 10, 0, 'application/pdf', 'storage:smith2026.pdf'),
			(15, 20, 2, 'application/pdf', 'attachments:2025/goodfellow.pdf'),
			(16, 30, 3, 'application/pdf', NULL);
		INSERT INTO itemNotes VALUES (12, 10, '<div data-schema-version="8"><p>Manual note referencing ANN00001</p></div>', 'Manual note');
		INSERT INTO itemAnnotations VALUES
			(13, 11, 1, '', 'Already exported highlight', '', '#ffd400', '3', '00002|000000|00001', '{"pageIndex":2}'),
			(14, 11, 1, '', 'Fresh PDF highlight', 'Key insight', '#ff6666', '5', '00004|000000|00001', '{"pageIndex":4}');
	`);

	// Keep the DB handle open briefly or close after creating an optional BBT sqlite file
	db.close();

	const bbtDb = new DatabaseSync(path.join(dir, "better-bibtex.sqlite"));
	bbtDb.exec(`
		CREATE TABLE citationkey (itemKey TEXT, citationKey TEXT);
		INSERT INTO citationkey VALUES ('ITEMKEY3', 'bbt2024paper');
	`);
	bbtDb.close();

	return { dir, dbPath };
}

async function testNormalizerAndLocalApi() {
	assert.equal(normalizer.extractCitationKeyFromExtra("foo: bar\nCitation Key: customKey2026\nbaz"), "customKey2026");
	assert.equal(normalizer.resolveCitationKey({ nativeCitationKey: "native1", extra: "Citation Key: extra1", bbtCitationKey: "bbt1", itemKey: "ITEM1" }), "native1");
	assert.equal(normalizer.resolveCitationKey({ nativeCitationKey: "", extra: "Citation Key: extra1", bbtCitationKey: "bbt1", itemKey: "ITEM1" }), "extra1");
	assert.equal(normalizer.resolveCitationKey({ nativeCitationKey: "", extra: "", bbtCitationKey: "bbt1", itemKey: "ITEM1" }), "bbt1");
	assert.equal(normalizer.resolveCitationKey({ nativeCitationKey: "", extra: "", bbtCitationKey: "", itemKey: "ITEM1" }), "ITEM1");
	assert.deepEqual(
		Array.from(normalizer.getCitationKeyCandidates({ nativeCitationKey: "native1", extra: "Citation Key: extra1", bbtCitationKey: "native1", itemKey: "ITEM1" })),
		["native1", "extra1", "ITEM1"],
	);
	assert.equal(normalizer.decodeFileUriToPath("file:///Users/test/Zotero/storage/ABC/my%20paper.pdf"), "/Users/test/Zotero/storage/ABC/my paper.pdf");
	assert.equal(normalizer.decodeFileUriToPath("file:///C:/Users/test/paper.pdf"), "C:/Users/test/paper.pdf");
	assert.equal(localApi.normalizeLocalApiBaseUrl("http://127.0.0.1:23119/api/users/0/"), "http://127.0.0.1:23119");

	// Mock paginated Local API responses
	const requestedUrls = [];
	const mockHttpGet = async (url) => {
		requestedUrls.push(url);
		if (url.includes("/collections")) {
			return {
				status: 200,
				headers: { "Last-Modified-Version": "42", "Total-Results": "2" },
				text: JSON.stringify([
					{ key: "COL1", data: { key: "COL1", name: "Parent Col", parentCollection: false } },
					{ key: "COL2", data: { key: "COL2", name: "Child Col", parentCollection: "COL1" } },
				]),
			};
		}
		if (url.includes("start=0")) {
			const page0 = [
				{
					key: "TOP1",
					version: 42,
					links: { alternate: { href: "https://www.zotero.org/users/1/items/TOP1" } },
					data: {
						key: "TOP1",
						version: 42,
						itemType: "journalArticle",
						title: "API Paper One",
						date: "2026-07-01",
						citationKey: "api2026one",
						publicationTitle: "Science",
						DOI: "10.1126/test",
						creators: [{ creatorType: "author", firstName: "Jane", lastName: "Doe" }],
						tags: [{ tag: "chemistry" }],
						collections: ["COL2"],
						dateAdded: "2026-07-02T00:00:00Z",
						dateModified: "2026-07-03T00:00:00Z",
					},
				},
				{
					key: "ATT1",
					version: 42,
					links: { enclosure: { href: "file:///Users/test/Zotero/storage/ATT1/api2026one.pdf" } },
					data: {
						key: "ATT1",
						itemType: "attachment",
						parentItem: "TOP1",
						title: "PDF",
						contentType: "application/pdf",
						dateAdded: "2026-07-02T00:00:00Z",
						dateModified: "2026-07-02T00:00:00Z",
					},
				},
				{
					key: "ANN1",
					version: 42,
					data: {
						key: "ANN1",
						itemType: "annotation",
						parentItem: "ATT1",
						annotationType: "highlight",
						annotationText: "Important discovery",
						annotationComment: "Verify later",
						annotationColor: "#ffd400",
						annotationPageLabel: "4",
						annotationSortIndex: "00003|000000|00001",
						annotationPosition: "{\"pageIndex\":3}",
						dateAdded: "2026-07-02T01:00:00Z",
						dateModified: "2026-07-02T01:00:00Z",
					},
				},
				{
					key: "TOP2",
					version: 42,
					data: {
						key: "TOP2",
						itemType: "preprint",
						title: "No CiteKey Paper",
						extra: "Citation Key: extra2026",
						date: "2026",
						creators: [{ creatorType: "author", name: "Research Group" }],
						tags: [],
						collections: [],
					},
				},
			];
			return {
				status: 200,
				headers: { "Last-Modified-Version": "42", "Total-Results": String(page0.length) },
				text: JSON.stringify(page0),
			};
		}
		return { status: 200, headers: {}, text: "[]" };
	};

	const apiResult = await localApi.fetchZoteroLocalApiBibData("http://127.0.0.1:23119/", mockHttpGet);
	assert.equal(apiResult.libraryVersion, "42");
	assert.equal(apiResult.data.items.length, 2);
	const first = apiResult.data.items.find(i => i.itemKey === "TOP1");
	assert.equal(first.citationKey, "api2026one");
	assert.equal(first.attachments.length, 1);
	assert.equal(first.attachments[0].path, "/Users/test/Zotero/storage/ATT1/api2026one.pdf");
	assert.equal(first.attachments[0].select, "zotero://select/library/items/ATT1");
	assert.equal(first.notes.length, 1, "Un-exported native PDF annotation should synthesize a Zotero HTML note");
	assert.match(first.notes[0].note, /Important discovery/);
	assert.match(first.notes[0].note, /Verify later/);
	assert.deepEqual(Array.from(apiResult.data.collections.COL2.items), ["TOP1"]);
	assert.deepEqual(Array.from(apiResult.data.collections.COL1.collections), ["COL2"]);

	const second = apiResult.data.items.find(i => i.itemKey === "TOP2");
	assert.equal(second.citationKey, "extra2026");
	assert.equal(second.creators[0].name, "Research Group");

	const version = await localApi.fetchZoteroLocalApiVersion("http://127.0.0.1:23119", async () => ({
		status: 200,
		headers: { "last-modified-version": "99" },
		text: "[]",
	}));
	assert.equal(version, "99");

	const bbtFallbackMap = new Map([["TOP3", "bbt2026fallback"]]);
	const apiFallbackResult = await localApi.fetchZoteroLocalApiBibData(
		"http://127.0.0.1:23119/",
		async (url) => {
			if (url.includes("/collections")) {
				return { status: 200, headers: {}, text: "[]" };
			}
			return {
				status: 200,
				headers: {},
				text: JSON.stringify([
					{ key: "TOP3", data: { key: "TOP3", itemType: "journalArticle", title: "BBT Fallback" } },
					{ key: "TOP4", data: { key: "TOP4", itemType: "journalArticle", title: "ItemKey Fallback" } },
				]),
			};
		},
		bbtFallbackMap,
	);
	assert.equal(apiFallbackResult.data.items.find(i => i.itemKey === "TOP3").citationKey, "bbt2026fallback");
	assert.equal(apiFallbackResult.data.items.find(i => i.itemKey === "TOP4").citationKey, "TOP4");
}

async function testSqliteSource() {
	const fixture = createFixtureZoteroDir();
	try {
		const result = await sqliteSource.readZoteroSqliteBibData(fixture.dir);
		assert.equal(result.dbPath, fixture.dbPath);
		assert.equal(result.data.items.length, 3, "Should exclude deleted and group library items");

		const item1 = result.data.items.find(i => i.itemKey === "ITEMKEY1");
		assert.equal(item1.citationKey, "smith2026attention");
		assert.equal(item1.title, "Attention Mechanisms in Practice");
		assert.equal(item1.date, "2026-03-15");
		assert.equal(item1.creators[0].firstName, "Alice");
		assert.equal(item1.creators[0].lastName, "Smith");
		assert.deepEqual(Array.from(item1.zoteroTags).sort(), ["important", "transformers"]);
		assert.equal(item1.attachments.length, 1);
		assert.equal(item1.attachments[0].path, path.join(fixture.dir, "storage", "ATTKEY01", "smith2026.pdf"));
		assert.equal(item1.attachments[0].linkMode, "imported_file");
		assert.equal(item1.attachments[0].key, "ATTKEY01");
		assert.equal(item1.notes.length, 2, "Should include manual note + synthesized note for un-exported ANN00002");
		const synthetic = item1.notes.find(n => n.key === "ANNOTATIONS_ITEMKEY1");
		assert.ok(synthetic);
		assert.match(synthetic.note, /Fresh PDF highlight/);
		assert.match(synthetic.note, /Key insight/);
		assert.ok(!synthetic.note.includes("Already exported highlight"), "Must not duplicate annotations already present in notes");

		assert.deepEqual(Array.from(result.data.collections.COLSUB01.items), ["ITEMKEY1"]);
		assert.equal(result.data.collections.COLSUB01.parent, "COLROOT1");

		const item2 = result.data.items.find(i => i.itemKey === "ITEMKEY2");
		assert.equal(item2.citationKey, "goodfellow2025book");
		assert.equal(item2.date, "2025");
		assert.equal(item2.creators[0].name, "Open Science Consortium");
		assert.equal(item2.attachments[0].linkMode, "linked_file");
		assert.equal(item2.attachments[0].rawPath, "attachments:2025/goodfellow.pdf");

		const resolvedLinkedResult = await sqliteSource.readZoteroSqliteBibData(fixture.dir, {
			linkedAttachmentBaseDir: "/tmp/zotero-linked-base",
		});
		const item2Resolved = resolvedLinkedResult.data.items.find(i => i.itemKey === "ITEMKEY2");
		assert.equal(item2Resolved.attachments[0].path, path.join("/tmp/zotero-linked-base", "2025/goodfellow.pdf"));

		const item3 = result.data.items.find(i => i.itemKey === "ITEMKEY3");
		assert.equal(item3.citationKey, "bbt2024paper");
		assert.equal(item3.attachments[0].linkMode, "linked_url");
		assert.equal(item3.attachments[0].url, "https://arxiv.org/pdf/2601.00001.pdf");

		const loadedBbtMap = await sqliteSource.loadOptionalBbtCitationKeys(fixture.dir);
		assert.equal(loadedBbtMap.get("ITEMKEY3"), "bbt2024paper");
		const missingBbtMap = await sqliteSource.loadOptionalBbtCitationKeys(path.join(fixture.dir, "missing"));
		assert.equal(missingBbtMap.size, 0);
	} finally {
		fs.rmSync(fixture.dir, { recursive: true, force: true });
	}
}

(async () => {
	await testNormalizerAndLocalApi();
	await testSqliteSource();
	console.log("Passed: Zotero normalizer, Local API loader, and SQLite snapshot reader (with WAL, BBT citekeys, and native annotations).");
})().catch(error => {
	console.error(error);
	process.exitCode = 1;
});

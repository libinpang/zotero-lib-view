const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const { builtinModules } = require("node:module");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const esbuild = require("esbuild");

class TFile {
	constructor(filePath, size = 0, mtime = Date.now()) {
		this.path = filePath.replace(/\\/g, "/");
		this.name = this.path.split("/").pop();
		this.basename = this.name.replace(/\.[^.]+$/, "");
		this.stat = { size, mtime };
	}
}

const obsidian = {
	TFile,
	Platform: { isDesktop: true, isDesktopApp: true },
	normalizePath: value => path.posix.normalize(value.replace(/\\/g, "/")).replace(/\/$/, ""),
	requestUrl: async () => ({ status: 404, headers: {}, arrayBuffer: new ArrayBuffer(0) }),
};

function loadModule(entry, customRequire) {
	const result = esbuild.buildSync({
		entryPoints: [entry],
		bundle: true,
		platform: "node",
		target: "es2018",
		supported: { "dynamic-import": false },
		format: "cjs",
		external: ["obsidian", "electron", "node:sqlite", ...builtinModules, ...builtinModules.map(n => `node:${n}`)],
		write: false,
	});
	const sandbox = {
		module: { exports: {} },
		exports: {},
		require: name => {
			if (name === "obsidian") return obsidian;
			if (customRequire) return customRequire(name);
			return require(name);
		},
		console,
		process,
		Buffer,
		URL,
		Uint8Array,
		ArrayBuffer,
		TextEncoder,
		TextDecoder,
		crypto: globalThis.crypto,
		setTimeout,
		clearTimeout,
	};
	vm.runInNewContext(result.outputFiles[0].text, sandbox);
	return sandbox.module.exports;
}

const pdfSync = loadModule("src/pdf-sync.ts");
const { DEFAULT_SETTINGS } = loadModule("src/constants.ts");
const { createReference } = loadModule("src/bib-data.ts");

function makePdfBytes(tag) {
	return Buffer.from(`%PDF-1.7\n% ${tag}\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n`, "utf8");
}

function createDiskVaultApp(vaultRoot) {
	const files = new Map();

	const scanDisk = (dir, prefix = "") => {
		if (!fs.existsSync(dir)) return;
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const full = path.join(dir, entry.name);
			const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
			if (entry.isDirectory()) {
				scanDisk(full, rel);
			} else if (entry.isFile()) {
				const stat = fs.statSync(full);
				files.set(rel, new TFile(rel, stat.size, stat.mtimeMs));
			}
		}
	};
	scanDisk(vaultRoot);

	const toDisk = rel => path.join(vaultRoot, ...rel.split("/"));

	return {
		vault: {
			adapter: {
				getBasePath: () => vaultRoot,
				exists: async rel => fs.existsSync(toDisk(rel)),
				mkdir: async rel => { fs.mkdirSync(toDisk(rel), { recursive: true }); },
				readBinary: async rel => {
					const buf = fs.readFileSync(toDisk(rel));
					return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
				},
				writeBinary: async (rel, data) => {
					const full = toDisk(rel);
					fs.mkdirSync(path.dirname(full), { recursive: true });
					fs.writeFileSync(full, Buffer.from(data));
					const stat = fs.statSync(full);
					files.set(rel, new TFile(rel, stat.size, stat.mtimeMs));
				},
			},
			getFiles: () => Array.from(files.values()),
			getAbstractFileByPath: rel => files.get(rel) || null,
			readBinary: async file => {
				const buf = fs.readFileSync(toDisk(file.path));
				return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
			},
			createBinary: async (rel, data) => {
				const full = toDisk(rel);
				fs.mkdirSync(path.dirname(full), { recursive: true });
				fs.writeFileSync(full, Buffer.from(data));
				const stat = fs.statSync(full);
				const file = new TFile(rel, stat.size, stat.mtimeMs);
				files.set(rel, file);
				return file;
			},
			modifyBinary: async (file, data) => {
				const full = toDisk(file.path);
				fs.writeFileSync(full, Buffer.from(data));
				const stat = fs.statSync(full);
				file.stat = { size: stat.size, mtime: stat.mtimeMs };
			},
		},
	};
}

async function runTests() {
	// 1. prefs.js parser (macOS/Linux + Windows escaped paths + last-wins)
	const prefsSample = `
		user_pref("extensions.zotero.baseAttachmentPath", "/old/path");
		user_pref("extensions.zotero.baseAttachmentPath", "C:\\\\Users\\\\Alice\\\\Documents\\\\Papers");
	`;
	assert.equal(pdfSync.parseZoteroBaseAttachmentPathFromPrefs(prefsSample), "C:\\Users\\Alice\\Documents\\Papers");
	assert.equal(
		pdfSync.parseZoteroBaseAttachmentPathFromPrefs(`user_pref("extensions.zotero.baseAttachmentPath", "/Users/me/Zotero Papers");`),
		"/Users/me/Zotero Papers",
	);

	// 2. PDF attachment detection (storage, linked_file, linked_url arXiv, non-PDF snapshot)
	assert.equal(pdfSync.isPdfAttachment({ itemType: "attachment", contentType: "application/pdf", path: "" }), true);
	assert.equal(pdfSync.isPdfAttachment({ itemType: "attachment", path: "attachments:2026/foo.pdf" }), true);
	assert.equal(pdfSync.isPdfAttachment({ itemType: "attachment", linkMode: "linked_url", url: "https://arxiv.org/pdf/2401.12345" }), true);
	assert.equal(pdfSync.isPdfAttachment({ itemType: "attachment", linkMode: "linked_url", title: "Full Text PDF", url: "https://example.org/download?id=1" }), true);
	assert.equal(pdfSync.isPdfAttachment({ itemType: "attachment", contentType: "text/html", path: "/tmp/snapshot.html" }), false);

	// 3. Filename planning & multi-PDF disambiguation
	const sampleRef = createReference({
		citationKey: "smith2026",
		title: "Deep: Learning / Review?",
		date: "2026-03-01",
		creators: [{ creatorType: "author", firstName: "Alice", lastName: "Smith" }],
	});
	assert.equal(
		pdfSync.buildPlannedPdfPath(sampleRef, { path: "/tmp/orig.pdf" }, {
			pdfCopyFolder: "References/PDFs",
			pdfFileNameFormat: "{{citeKey}}",
			indexInReference: 0,
			totalInReference: 2,
		}),
		"References/PDFs/smith2026.pdf",
	);
	assert.equal(
		pdfSync.buildPlannedPdfPath(sampleRef, { path: "/tmp/supp.pdf" }, {
			pdfCopyFolder: "References/PDFs",
			pdfFileNameFormat: "{{citeKey}}",
			indexInReference: 1,
			totalInReference: 2,
		}),
		"References/PDFs/smith2026-2.pdf",
	);
	assert.equal(
		pdfSync.buildPlannedPdfPath(sampleRef, { path: "/tmp/My Original Paper.pdf" }, {
			pdfCopyFolder: "PDFs",
			pdfFileNameFormat: "{{fileName}}",
			indexInReference: 0,
			totalInReference: 1,
		}),
		"PDFs/My Original Paper.pdf",
	);

	// 4. Full integration scenarios on real temp filesystem
	const sandboxRoot = fs.mkdtempSync(path.join(os.tmpdir(), "zotero-pdf-sync-test-"));
	try {
		const vaultRoot = path.join(sandboxRoot, "vault");
		const zoteroDir = path.join(sandboxRoot, "zotero");
		const linkedBaseDir = path.join(sandboxRoot, "linked-papers");
		fs.mkdirSync(path.join(vaultRoot, "References", "PDFs"), { recursive: true });
		fs.mkdirSync(path.join(vaultRoot, "Archive"), { recursive: true });
		fs.mkdirSync(path.join(vaultRoot, "VaultLinked"), { recursive: true });
		fs.mkdirSync(path.join(zoteroDir, "storage", "STOR0001"), { recursive: true });
		fs.mkdirSync(path.join(zoteroDir, "storage", "STOR0002"), { recursive: true });
		fs.mkdirSync(path.join(zoteroDir, "storage", "STOR0003"), { recursive: true });
		fs.mkdirSync(path.join(zoteroDir, "storage", "STOR0004"), { recursive: true });
		fs.mkdirSync(path.join(linkedBaseDir, "2026"), { recursive: true });

		const pdfA = makePdfBytes("Paper A - missing in vault");
		const pdfB = makePdfBytes("Paper B - already identical at target");
		const pdfCZotero = makePdfBytes("Paper C - updated Zotero version with extra annotations 123456");
		const pdfCVault = makePdfBytes("Paper C - older Vault version");
		const pdfDRenamed = makePdfBytes("Paper D - renamed duplicate sitting in Archive folder");
		const pdfELinkedRel = makePdfBytes("Paper E - linked via attachments: relative path");
		const pdfFInVault = makePdfBytes("Paper F - Zotero linked_file pointing directly inside Vault");
		const pdfGUrl = makePdfBytes("Paper G - fetched from linked_url over HTTP");
		const pdfHLocalApi = makePdfBytes("Paper H - fetched via Zotero Local API /file fallback");

		const storAPath = path.join(zoteroDir, "storage", "STOR0001", "paperA.pdf");
		const storBPath = path.join(zoteroDir, "storage", "STOR0002", "paperB.pdf");
		const storCPath = path.join(zoteroDir, "storage", "STOR0003", "paperC.pdf");
		const storDPath = path.join(zoteroDir, "storage", "STOR0004", "paperD.pdf");
		const linkedEPath = path.join(linkedBaseDir, "2026", "paperE.pdf");
		const inVaultFPath = path.join(vaultRoot, "VaultLinked", "paperF.pdf");
		const symlinkFPath = path.join(sandboxRoot, "symlink-to-vault-F.pdf");

		fs.writeFileSync(storAPath, pdfA);
		fs.writeFileSync(storBPath, pdfB);
		fs.writeFileSync(storCPath, pdfCZotero);
		fs.writeFileSync(storDPath, pdfDRenamed);
		fs.writeFileSync(linkedEPath, pdfELinkedRel);
		fs.writeFileSync(inVaultFPath, pdfFInVault);
		fs.symlinkSync(inVaultFPath, symlinkFPath);

		// Pre-populate Vault files
		const vaultBPath = path.join(vaultRoot, "References", "PDFs", "paperB.pdf");
		const vaultCPath = path.join(vaultRoot, "References", "PDFs", "paperC.pdf");
		const vaultDRenamedPath = path.join(vaultRoot, "Archive", "completely-different-name.pdf");
		fs.writeFileSync(vaultBPath, pdfB);
		fs.writeFileSync(vaultCPath, pdfCVault);
		fs.writeFileSync(vaultDRenamedPath, pdfDRenamed);

		// Make Zotero's Paper C explicitly newer than Vault's Paper C
		const olderTime = new Date("2025-01-01T00:00:00Z");
		const newerTime = new Date("2026-06-01T00:00:00Z");
		fs.utimesSync(vaultCPath, olderTime, olderTime);
		fs.utimesSync(storCPath, newerTime, newerTime);

		const app = createDiskVaultApp(vaultRoot);
		const settings = {
			...DEFAULT_SETTINGS,
			dataSource: "zotero-sqlite",
			zoteroDataDir: zoteroDir,
			pdfCopyFolder: "References/PDFs",
			pdfFileNameFormat: "{{citeKey}}",
			pdfConflictPolicy: "ask",
			pdfDownloadLinkedUrls: true,
			zoteroLinkedAttachmentBaseDir: "",
		};

		const refs = [
			createReference({
				citationKey: "paperA",
				title: "Paper A",
				attachments: [{ key: "STOR0001", itemType: "attachment", linkMode: "imported_file", contentType: "application/pdf", path: storAPath, title: "Paper A PDF" }],
			}),
			createReference({
				citationKey: "paperB",
				title: "Paper B",
				attachments: [{ key: "STOR0002", itemType: "attachment", linkMode: "imported_file", contentType: "application/pdf", path: storBPath, title: "Paper B PDF" }],
			}),
			createReference({
				citationKey: "paperC",
				title: "Paper C",
				attachments: [{ key: "STOR0003", itemType: "attachment", linkMode: "imported_file", contentType: "application/pdf", path: storCPath, title: "Paper C PDF" }],
			}),
			createReference({
				citationKey: "paperD",
				title: "Paper D",
				attachments: [{ key: "STOR0004", itemType: "attachment", linkMode: "imported_file", contentType: "application/pdf", path: storDPath, title: "Paper D PDF" }],
			}),
			createReference({
				citationKey: "paperE",
				title: "Paper E (Relative Linked)",
				attachments: [{ key: "LINK0005", itemType: "attachment", linkMode: "linked_file", contentType: "application/pdf", path: "attachments:2026/paperE.pdf", rawPath: "attachments:2026/paperE.pdf", title: "Paper E PDF" }],
			}),
			createReference({
				citationKey: "paperF",
				title: "Paper F (Symlinked Into Vault)",
				attachments: [{ key: "LINK0006", itemType: "attachment", linkMode: "linked_file", contentType: "application/pdf", path: symlinkFPath, title: "Paper F PDF" }],
			}),
			createReference({
				citationKey: "paperG",
				title: "Paper G (Linked URL arXiv)",
				attachments: [{ key: "URL00007", itemType: "attachment", linkMode: "linked_url", contentType: "application/pdf", url: "https://arxiv.org/abs/2401.12345", title: "arXiv PDF" }],
			}),
			createReference({
				citationKey: "paperGHtml",
				title: "Paper G Paywall HTML",
				attachments: [{ key: "URL00008", itemType: "attachment", linkMode: "linked_url", contentType: "application/pdf", url: "https://paywall.example.org/paper.pdf", title: "Paywall PDF" }],
			}),
			createReference({
				citationKey: "paperH",
				title: "Paper H (Local API /file fallback)",
				attachments: [{ key: "API00009", itemType: "attachment", linkMode: "linked_file", contentType: "application/pdf", path: "attachments:unmapped/paperH.pdf", rawPath: "attachments:unmapped/paperH.pdf", title: "Paper H PDF" }],
			}),
		];

		const requestedUrls = [];
		const mockBinaryFetch = async (url) => {
			requestedUrls.push(url);
			if (url === "https://arxiv.org/pdf/2401.12345.pdf") {
				return { status: 200, data: new Uint8Array(pdfGUrl), headers: { "content-type": "application/pdf" }, finalUrl: url };
			}
			if (url === "https://paywall.example.org/paper.pdf") {
				return { status: 200, data: new Uint8Array(Buffer.from("<html><body>Please sign in</body></html>")), headers: { "content-type": "text/html" }, finalUrl: url };
			}
			if (url.endsWith("/api/users/0/items/API00009/file")) {
				return { status: 200, data: new Uint8Array(pdfHLocalApi), headers: { "content-type": "application/pdf" }, finalUrl: url };
			}
			return { status: 404, data: new Uint8Array(0), headers: {}, finalUrl: url };
		};

		const { results, vaultIndex } = await pdfSync.inspectPdfAttachmentsForReferences(app, refs, settings, {
			isDesktop: true,
			vaultBasePath: vaultRoot,
			detectedBaseAttachmentPath: linkedBaseDir,
			binaryHttpGet: mockBinaryFetch,
			preferImmediateUrlCheck: true,
		});

		const byKey = Object.fromEntries(results.map(r => [r.citeKey, r]));

		assert.equal(byKey.paperA.status, "missing");
		assert.equal(byKey.paperA.selectedAction, "copy");

		assert.equal(byKey.paperB.status, "identical");
		assert.equal(byKey.paperB.selectedAction, "skip");
		assert.equal(byKey.paperB.sourceSha256, crypto.createHash("sha256").update(pdfB).digest("hex"));

		assert.equal(byKey.paperC.status, "different");
		assert.equal(byKey.paperC.newerSide, "zotero");
		assert.equal(byKey.paperC.selectedAction, "skip", "ask policy defaults to safe skip until user chooses");
		assert.notEqual(byKey.paperC.sourceSha256, byKey.paperC.vaultSha256);

		assert.equal(byKey.paperD.status, "identical-elsewhere");
		assert.equal(byKey.paperD.matchReason, "content-hash");
		assert.equal(byKey.paperD.existingVaultPath, "Archive/completely-different-name.pdf");
		assert.equal(byKey.paperD.selectedAction, "skip");

		assert.equal(byKey.paperE.status, "missing");
		assert.equal(byKey.paperE.sourceKind, "linked-file");
		assert.equal(byKey.paperE.sourceLocalPath, linkedEPath);

		assert.equal(byKey.paperF.status, "linked-in-vault", "Symlink pointing inside Vault must be recognized as already linked in Vault");
		assert.equal(byKey.paperF.existingVaultPath, "VaultLinked/paperF.pdf");
		assert.equal(byKey.paperF.selectedAction, "skip");

		assert.equal(byKey.paperG.status, "missing");
		assert.equal(byKey.paperG.sourceKind, "linked-url");
		assert.equal(byKey.paperG.sourceUrl, "https://arxiv.org/pdf/2401.12345.pdf");

		assert.equal(byKey.paperGHtml.status, "unresolved", "HTML paywall page must be rejected");
		assert.match(byKey.paperGHtml.detail, /not a valid PDF/);

		assert.equal(byKey.paperH.status, "missing");
		assert.equal(byKey.paperH.sourceKind, "local-api", "Unmapped attachments: path falls back to Zotero Local API /file");

		// Choose keep-both for conflict paperC so both versions survive
		byKey.paperC.selectedAction = "keep-both";

		const summary = await pdfSync.executePdfSyncPlan(app, results, vaultIndex, {
			isDesktop: true,
			binaryHttpGet: mockBinaryFetch,
		});

		assert.equal(summary.copied, 4, "paperA, paperE, paperG, paperH should be copied");
		assert.equal(summary.keptBoth, 1, "paperC should save as keep-both copy");
		assert.equal(summary.alreadyIdentical, 2, "paperB and renamed paperD skipped as identical");
		assert.equal(summary.linkedInVault, 1, "paperF skipped as linked-in-vault");
		assert.equal(summary.failed, 0);

		assert.deepEqual(fs.readFileSync(path.join(vaultRoot, "References", "PDFs", "paperA.pdf")), pdfA);
		assert.deepEqual(fs.readFileSync(path.join(vaultRoot, "References", "PDFs", "paperE.pdf")), pdfELinkedRel);
		assert.deepEqual(fs.readFileSync(path.join(vaultRoot, "References", "PDFs", "paperG.pdf")), pdfGUrl);
		assert.deepEqual(fs.readFileSync(path.join(vaultRoot, "References", "PDFs", "paperH.pdf")), pdfHLocalApi);
		assert.deepEqual(fs.readFileSync(path.join(vaultRoot, "References", "PDFs", "paperC.pdf")), pdfCVault, "Original Vault PDF preserved on keep-both");
		assert.deepEqual(fs.readFileSync(path.join(vaultRoot, "References", "PDFs", "paperC-zotero.pdf")), pdfCZotero, "Zotero copy saved with suffix");

		// Re-inspecting paperA, paperE, paperG, paperH now reports identical!
		const recheck = await pdfSync.inspectPdfAttachmentsForReferences(
			app,
			[refs[0], refs[4], refs[6], refs[8]],
			settings,
			{
				isDesktop: true,
				vaultBasePath: vaultRoot,
				detectedBaseAttachmentPath: linkedBaseDir,
				binaryHttpGet: mockBinaryFetch,
				preferImmediateUrlCheck: true,
			},
		);
		for (const item of recheck.results) {
			assert.equal(item.status, "identical", `${item.citeKey} should now be identical after copy`);
		}

		// Test overwrite conflict policy on paperC
		const overwriteCheck = await pdfSync.inspectPdfAttachmentsForReferences(
			app,
			[refs[2]],
			{ ...settings, pdfConflictPolicy: "overwrite" },
			{ isDesktop: true, vaultBasePath: vaultRoot },
		);
		assert.equal(overwriteCheck.results[0].status, "different");
		assert.equal(overwriteCheck.results[0].selectedAction, "overwrite");
		const overwriteSummary = await pdfSync.executePdfSyncPlan(app, overwriteCheck.results, overwriteCheck.vaultIndex, { isDesktop: true });
		assert.equal(overwriteSummary.overwritten, 1);
		assert.deepEqual(fs.readFileSync(vaultCPath), pdfCZotero);

		// Test linked_url disabled setting
		const disabledUrlCheck = await pdfSync.inspectPdfAttachmentsForReferences(
			app,
			[refs[6]],
			{ ...settings, pdfDownloadLinkedUrls: false },
			{ isDesktop: true, vaultBasePath: vaultRoot, preferImmediateUrlCheck: true },
		);
		assert.equal(disabledUrlCheck.results[0].status, "unresolved");
		assert.match(disabledUrlCheck.results[0].resolutionHint, /Download Linked URL PDFs/);

		// Test mobile safety: never imports Node fs or crypto when isDesktop is false
		const mobileRequired = [];
		const mobilePdfSync = loadModule("src/pdf-sync.ts", name => {
			mobileRequired.push(name);
			throw new Error(`Mobile must not import ${name}`);
		});
		const mobileCheck = await mobilePdfSync.inspectPdfAttachmentsForReferences(
			app,
			[refs[0], refs[6]],
			settings,
			{
				isDesktop: false,
				vaultBasePath: "",
				binaryHttpGet: mockBinaryFetch,
				preferImmediateUrlCheck: true,
			},
		);
		assert.equal(mobileRequired.length, 0, "Mobile PDF sync must never import Node built-ins");
		assert.equal(mobileCheck.results[0].status, "unresolved");
		assert.match(mobileCheck.results[0].resolutionHint, /desktop app/i);
		assert.equal(mobileCheck.results[1].status, "identical", "Mobile still hashes & verifies linked URL PDFs via Web Crypto");
	} finally {
		fs.rmSync(sandboxRoot, { recursive: true, force: true });
	}

	console.log("Passed: PDF Vault existence check, SHA-256 consistency comparison, linked files (absolute, attachments:, prefs.js, symlinks/in-vault, Local API fallback), linked URLs, conflict resolution, and mobile guard.");
}

runTests().catch(error => {
	console.error(error);
	process.exitCode = 1;
});

import {
	createReference,
	extractCitationKeyFromExtra,
	getCitationKeyCandidates,
	isRecord,
	normalizeAttachmentLinkMode,
	resolveCitationKey,
} from "../bib-data";
import type { BibData, Collection, Creator, Reference, ZoteroAttachmentLinkMode } from "../types";

export { extractCitationKeyFromExtra, getCitationKeyCandidates, resolveCitationKey };

export interface NormalizedAnnotationInput {
	key: string;
	parentAttachmentKey: string;
	annotationType: string;
	text: string;
	comment: string;
	color: string;
	pageLabel: string;
	sortIndex: string;
	position: string;
	dateAdded: string;
	dateModified: string;
	tags: string[];
	version: number;
}

export interface NormalizedAttachmentInput {
	key: string;
	parentItemKey: string;
	title: string;
	path: string;
	rawPath?: string;
	filename?: string;
	linkMode?: ZoteroAttachmentLinkMode;
	url?: string;
	contentType: string;
	dateAdded: string;
	dateModified: string;
	tags: string[];
	uri: string;
	select: string;
}

export interface NormalizedNoteInput {
	key: string;
	parentItemKey: string;
	note: string;
	dateAdded: string;
	dateModified: string;
	tags: string[];
	uri: string;
	version: number;
}

export interface NormalizedCollectionInput {
	key: string;
	name: string;
	parentKey: string;
	itemKeys: string[];
}

export interface NormalizedItemInput {
	itemID: number | string;
	itemKey: string;
	itemType: string;
	dateAdded: string;
	dateModified: string;
	version: number;
	fields: Record<string, string>;
	creators: Creator[];
	tags: string[];
	collectionKeys: string[];
	uri: string;
	select: string;
}

const NON_TOP_LEVEL_TYPES = new Set(["attachment", "note", "annotation"]);

export function normalizeZoteroDateToIso(value: string): string {
	const trimmed = value.trim();
	if (!trimmed) return "";
	if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed)) {
		return trimmed.replace(" ", "T") + "Z";
	}
	return trimmed;
}

export function decodeFileUriToPath(fileUri: string): string {
	const trimmed = fileUri.trim();
	if (!trimmed) return "";
	if (!trimmed.toLowerCase().startsWith("file://")) return trimmed;
	try {
		const url = new URL(trimmed);
		let pathname = decodeURIComponent(url.pathname);
		// Windows file:///C:/path -> C:/path
		if (/^\/[A-Za-z]:\//.test(pathname)) {
			pathname = pathname.slice(1);
		}
		return pathname;
	} catch {
		return trimmed.replace(/^file:\/\//i, "");
	}
}

export function zoteroAnnotationTypeFromCode(code: number): string {
	switch (code) {
		case 1: return "highlight";
		case 2: return "note";
		case 3: return "image";
		case 4: return "ink";
		case 5: return "underline";
		case 6: return "text";
		default: return "highlight";
	}
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function buildShortCitationLabel(creators: Creator[], date: string, pageLabel: string): string {
	const authors = creators.filter(c => c.creatorType === "author");
	const list = authors.length > 0 ? authors : creators;
	let authorPart = "Unknown";
	if (list.length === 1) {
		authorPart = list[0].lastName || list[0].name || list[0].firstName || "Unknown";
	} else if (list.length === 2) {
		const a = list[0].lastName || list[0].name || list[0].firstName || "";
		const b = list[1].lastName || list[1].name || list[1].firstName || "";
		authorPart = [a, b].filter(Boolean).join(" and ") || "Unknown";
	} else if (list.length > 2) {
		const first = list[0].lastName || list[0].name || list[0].firstName || "Unknown";
		authorPart = `${first} et al.`;
	}
	const yearMatch = (date || "").match(/\d{4}/);
	const yearPart = yearMatch ? yearMatch[0] : "";
	const pagePart = pageLabel ? `p. ${pageLabel}` : "";
	return [authorPart, yearPart, pagePart].filter(Boolean).join(", ");
}

function parsePositionJson(positionRaw: string): Record<string, unknown> {
	if (!positionRaw) return { pageIndex: 0 };
	try {
		const parsed: unknown = JSON.parse(positionRaw);
		if (isRecord(parsed)) return parsed;
	} catch {
		// Fall back to default pageIndex
	}
	return { pageIndex: 0 };
}

export function synthesizeAnnotationNoteHtml(options: {
	parentItemKey: string;
	creators: Creator[];
	date: string;
	annotations: NormalizedAnnotationInput[];
	existingNotes: NormalizedNoteInput[];
}): NormalizedNoteInput | null {
	const { parentItemKey, creators, date, annotations, existingNotes } = options;
	if (annotations.length === 0) return null;

	const existingDecodedNotes = existingNotes.map(n => {
		try {
			return decodeURIComponent(n.note);
		} catch {
			return n.note;
		}
	});

	const missingAnnotations = annotations
		.filter(ann => {
			if (!ann.key) return false;
			const alreadyExported = existingDecodedNotes.some(text => text.includes(ann.key));
			return !alreadyExported;
		})
		.sort((a, b) => (a.sortIndex || "").localeCompare(b.sortIndex || "") || a.key.localeCompare(b.key));

	if (missingAnnotations.length === 0) return null;

	const paragraphs: string[] = [];
	let latestModified = "";
	let earliestAdded = "";
	const allTags = new Set<string>();

	for (const ann of missingAnnotations) {
		if (ann.dateModified && ann.dateModified > latestModified) latestModified = ann.dateModified;
		if (ann.dateAdded && (!earliestAdded || ann.dateAdded < earliestAdded)) earliestAdded = ann.dateAdded;
		for (const tag of ann.tags) {
			if (tag) allTags.add(tag);
		}

		const position = parsePositionJson(ann.position);
		const attachmentURI = `http://zotero.org/users/local/0/items/${ann.parentAttachmentKey}`;
		const annotationData: Record<string, unknown> = {
			attachmentURI,
			annotationKey: ann.key,
			color: ann.color || "#ffd400",
			pageLabel: ann.pageLabel || "",
			position,
		};
		const encodedData = encodeURIComponent(JSON.stringify(annotationData));
		const citationLabel = escapeHtml(buildShortCitationLabel(creators, date, ann.pageLabel));
		const commentPart = ann.comment.trim() ? ` ${escapeHtml(ann.comment.trim())}` : "";

		if (ann.annotationType === "image") {
			paragraphs.push(
				`<p><img data-attachment-key="${escapeHtml(ann.key)}" data-annotation="${encodedData}" /> ` +
				`<span class="citation">(<span class="citation-item">${citationLabel}</span>)</span>${commentPart}</p>`,
			);
		} else {
			const quotedText = ann.text.trim() ? `“${escapeHtml(ann.text.trim())}”` : "";
			paragraphs.push(
				`<p><span class="highlight" data-annotation="${encodedData}">${quotedText}</span> ` +
				`<span class="citation">(<span class="citation-item">${citationLabel}</span>)</span>${commentPart}</p>`,
			);
		}
	}

	const html = `<div data-schema-version="8"><h1>Annotations</h1>${paragraphs.join("\n")}</div>`;
	return {
		key: `ANNOTATIONS_${parentItemKey}`,
		parentItemKey,
		note: html,
		dateAdded: earliestAdded,
		dateModified: latestModified,
		tags: Array.from(allTags),
		uri: `http://zotero.org/users/local/0/items/${parentItemKey}`,
		version: 0,
	};
}

export function buildBibDataFromNormalized(options: {
	items: NormalizedItemInput[];
	attachments: NormalizedAttachmentInput[];
	notes: NormalizedNoteInput[];
	annotations: NormalizedAnnotationInput[];
	collections: NormalizedCollectionInput[];
	bbtCitationKeys?: Map<string, string>;
	sourceVersion?: string;
}): BibData {
	const {
		items,
		attachments,
		notes,
		annotations,
		collections: rawCollections,
		bbtCitationKeys,
		sourceVersion,
	} = options;

	const attachmentsByParent = new Map<string, NormalizedAttachmentInput[]>();
	const attachmentParentMap = new Map<string, string>();
	for (const att of attachments) {
		if (!att.parentItemKey) continue;
		attachmentParentMap.set(att.key, att.parentItemKey);
		const list = attachmentsByParent.get(att.parentItemKey);
		if (list) list.push(att);
		else attachmentsByParent.set(att.parentItemKey, [att]);
	}

	const notesByParent = new Map<string, NormalizedNoteInput[]>();
	for (const note of notes) {
		if (!note.parentItemKey) continue;
		const list = notesByParent.get(note.parentItemKey);
		if (list) list.push(note);
		else notesByParent.set(note.parentItemKey, [note]);
	}

	const annotationsByTopParent = new Map<string, NormalizedAnnotationInput[]>();
	for (const ann of annotations) {
		const topParentKey = attachmentParentMap.get(ann.parentAttachmentKey);
		if (!topParentKey) continue;
		const list = annotationsByTopParent.get(topParentKey);
		if (list) list.push(ann);
		else annotationsByTopParent.set(topParentKey, [ann]);
	}

	const collections: Record<string, Collection> = {};
	const childCollectionKeys = new Map<string, string[]>();
	for (const col of rawCollections) {
		if (col.parentKey) {
			const children = childCollectionKeys.get(col.parentKey);
			if (children) children.push(col.key);
			else childCollectionKeys.set(col.parentKey, [col.key]);
		}
	}

	const collectionItemSets = new Map<string, Set<string>>();
	for (const col of rawCollections) {
		collectionItemSets.set(col.key, new Set(col.itemKeys));
	}

	const references: Reference[] = [];
	for (const item of items) {
		if (NON_TOP_LEVEL_TYPES.has(item.itemType)) continue;

		for (const colKey of item.collectionKeys) {
			const itemSet = collectionItemSets.get(colKey);
			if (itemSet) itemSet.add(item.itemKey);
		}

		const citationKey = resolveCitationKey({
			nativeCitationKey: item.fields.citationKey,
			extra: item.fields.extra,
			bbtCitationKey: bbtCitationKeys?.get(item.itemKey),
			itemKey: item.itemKey,
		});

		const itemAttachments = attachmentsByParent.get(item.itemKey) || [];
		const itemNotes = [...(notesByParent.get(item.itemKey) || [])];
		const itemAnnotations = annotationsByTopParent.get(item.itemKey) || [];

		const synthesizedNote = synthesizeAnnotationNoteHtml({
			parentItemKey: item.itemKey,
			creators: item.creators,
			date: item.fields.date || "",
			annotations: itemAnnotations,
			existingNotes: itemNotes,
		});
		if (synthesizedNote) {
			itemNotes.push(synthesizedNote);
		}

		const record: Record<string, unknown> = {
			...item.fields,
			id: typeof item.itemID === "number" ? item.itemID : 0,
			itemID: item.itemID,
			itemKey: item.itemKey,
			citationKey,
			citeKey: citationKey,
			itemType: item.itemType,
			dateAdded: item.dateAdded,
			dateModified: item.dateModified,
			creators: item.creators,
			tags: item.tags.map(tag => ({ tag })),
			zoteroTags: item.tags,
			uri: item.uri,
			select: item.select,
			attachments: itemAttachments.map(att => ({
				key: att.key,
				dateAdded: att.dateAdded,
				dateModified: att.dateModified,
				itemType: "attachment",
				path: att.path,
				...(att.rawPath ? { rawPath: att.rawPath } : {}),
				...(att.filename ? { filename: att.filename } : {}),
				...(att.linkMode ? { linkMode: att.linkMode } : {}),
				...(att.url ? { url: att.url } : {}),
				relations: [] as string[],
				select: att.select,
				tags: att.tags,
				title: att.title,
				uri: att.uri,
				contentType: att.contentType,
			})),
			notes: itemNotes.map(note => ({
				dateAdded: note.dateAdded,
				dateModified: note.dateModified,
				itemType: "note",
				key: note.key,
				note: note.note,
				parentItem: note.parentItemKey,
				relations: [] as string[],
				tags: note.tags,
				uri: note.uri,
				version: note.version,
			})),
		};

		references.push(createReference(record));
	}

	for (const col of rawCollections) {
		const itemsArray = Array.from(collectionItemSets.get(col.key) || []);
		const parsed: Collection = {
			key: col.key,
			name: col.name,
			parent: col.parentKey,
			items: itemsArray,
			collections: childCollectionKeys.get(col.key) || [],
		};
		Object.defineProperty(collections, col.key, { value: parsed, enumerable: true });
	}

	return {
		items: references,
		collections,
		version: sourceVersion,
	};
}

function readString(record: Record<string, unknown>, key: string): string {
	const value = record[key];
	return typeof value === "string" ? value : "";
}

function readNumber(record: Record<string, unknown>, key: string): number {
	const value = record[key];
	return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function readTagsFromApi(raw: unknown): string[] {
	if (!Array.isArray(raw)) return [];
	const tags: string[] = [];
	for (const entry of raw as unknown[]) {
		if (typeof entry === "string" && entry.trim()) {
			tags.push(entry.trim());
		} else if (isRecord(entry) && typeof entry.tag === "string" && entry.tag.trim()) {
			tags.push(entry.tag.trim());
		}
	}
	return tags;
}

function readCreatorsFromApi(raw: unknown): Creator[] {
	if (!Array.isArray(raw)) return [];
	const creators: Creator[] = [];
	for (const entry of raw as unknown[]) {
		if (!isRecord(entry)) continue;
		const creatorType = readString(entry, "creatorType") || "author";
		const name = readString(entry, "name");
		const firstName = readString(entry, "firstName");
		const lastName = readString(entry, "lastName");
		if (name) {
			creators.push({ creatorType, name });
		} else {
			creators.push({
				creatorType,
				...(firstName ? { firstName } : {}),
				...(lastName ? { lastName } : {}),
			});
		}
	}
	return creators;
}

function extractEnclosurePathFromApi(entry: Record<string, unknown>, data: Record<string, unknown>): string {
	if (isRecord(entry.links) && isRecord(entry.links.enclosure)) {
		const href = readString(entry.links.enclosure, "href");
		if (href) {
			return decodeFileUriToPath(href);
		}
	}
	const rawPath = readString(data, "path");
	if (rawPath) return decodeFileUriToPath(rawPath);
	return readString(data, "filename");
}

const API_RESERVED_DATA_KEYS = new Set([
	"key",
	"version",
	"itemType",
	"creators",
	"tags",
	"collections",
	"relations",
	"dateAdded",
	"dateModified",
	"parentItem",
]);

export function buildBibDataFromLocalApiPayloads(
	rawItems: unknown[],
	rawCollections: unknown[],
	sourceVersion?: string,
	bbtCitationKeys?: Map<string, string>,
): BibData {
	const items: NormalizedItemInput[] = [];
	const attachments: NormalizedAttachmentInput[] = [];
	const notes: NormalizedNoteInput[] = [];
	const annotations: NormalizedAnnotationInput[] = [];
	const collections: NormalizedCollectionInput[] = [];

	for (const rawCol of rawCollections) {
		if (!isRecord(rawCol)) continue;
		const data = isRecord(rawCol.data) ? rawCol.data : rawCol;
		const key = readString(data, "key") || readString(rawCol, "key");
		if (!key) continue;
		const name = readString(data, "name");
		const parentRaw = data.parentCollection;
		const parentKey = typeof parentRaw === "string" ? parentRaw : "";
		collections.push({
			key,
			name,
			parentKey,
			itemKeys: [],
		});
	}

	for (const rawItem of rawItems) {
		if (!isRecord(rawItem)) continue;
		const data = isRecord(rawItem.data) ? rawItem.data : rawItem;
		const key = readString(data, "key") || readString(rawItem, "key");
		const itemType = readString(data, "itemType");
		if (!key || !itemType) continue;

		const dateAdded = normalizeZoteroDateToIso(readString(data, "dateAdded"));
		const dateModified = normalizeZoteroDateToIso(readString(data, "dateModified"));
		const version = readNumber(data, "version") || readNumber(rawItem, "version");
		const tags = readTagsFromApi(data.tags);
		const uri =
			(isRecord(rawItem.links) && isRecord(rawItem.links.alternate) && readString(rawItem.links.alternate, "href")) ||
			`http://zotero.org/users/local/0/items/${key}`;
		const select = `zotero://select/library/items/${key}`;

		if (itemType === "attachment") {
			const linkMode = normalizeAttachmentLinkMode(data.linkMode);
			const rawPath = readString(data, "path");
			const filename = readString(data, "filename");
			const attachmentUrl = readString(data, "url");
			attachments.push({
				key,
				parentItemKey: readString(data, "parentItem"),
				title: readString(data, "title") || filename,
				path: extractEnclosurePathFromApi(rawItem, data),
				...(rawPath ? { rawPath } : {}),
				...(filename ? { filename } : {}),
				...(linkMode ? { linkMode } : {}),
				...(attachmentUrl ? { url: attachmentUrl } : {}),
				contentType: readString(data, "contentType"),
				dateAdded,
				dateModified,
				tags,
				uri,
				select,
			});
			continue;
		}

		if (itemType === "note") {
			notes.push({
				key,
				parentItemKey: readString(data, "parentItem"),
				note: readString(data, "note"),
				dateAdded,
				dateModified,
				tags,
				uri,
				version,
			});
			continue;
		}

		if (itemType === "annotation") {
			annotations.push({
				key,
				parentAttachmentKey: readString(data, "parentItem"),
				annotationType: readString(data, "annotationType") || "highlight",
				text: readString(data, "annotationText"),
				comment: readString(data, "annotationComment"),
				color: readString(data, "annotationColor") || "#ffd400",
				pageLabel: readString(data, "annotationPageLabel"),
				sortIndex: readString(data, "annotationSortIndex"),
				position: readString(data, "annotationPosition"),
				dateAdded,
				dateModified,
				tags,
				version,
			});
			continue;
		}

		const fields: Record<string, string> = {};
		for (const [fieldKey, fieldValue] of Object.entries(data)) {
			if (API_RESERVED_DATA_KEYS.has(fieldKey)) continue;
			if (typeof fieldValue === "string" || typeof fieldValue === "number") {
				fields[fieldKey] = String(fieldValue);
			}
		}

		const collectionKeys = Array.isArray(data.collections)
			? (data.collections as unknown[]).filter((v): v is string => typeof v === "string" && v.length > 0)
			: [];

		items.push({
			itemID: key,
			itemKey: key,
			itemType,
			dateAdded,
			dateModified,
			version,
			fields,
			creators: readCreatorsFromApi(data.creators),
			tags,
			collectionKeys,
			uri,
			select,
		});
	}

	return buildBibDataFromNormalized({
		items,
		attachments,
		notes,
		annotations,
		collections,
		bbtCitationKeys,
		sourceVersion,
	});
}

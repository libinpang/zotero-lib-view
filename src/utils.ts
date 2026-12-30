import { noteFileName } from "./note-names";
import { App, TFile, normalizePath } from "obsidian";
//import { App, normalizePath } from "obsidian";
import {
	//Reference,
	Creator,
	CreatorArray,
	Reference,
} from "./types";

import { TEMPLATE_BRACKET_REG, TEMPLATE_REG } from "./constants";

export function replaceAllTemplates(
	entriesArray: string[],
	note: string,
	selectedEntry: Reference
) {
	let copy = note.slice();
	for (let z = 0; z < entriesArray.length; z++) {
		// 	 Identify the keyword to be replaced
		const KW = entriesArray[z];

		const KW_Brackets = "{{" + KW + "}}";
		// 	 replace the keyword in the template

		copy = replaceTemplate(
			copy,
			KW_Brackets,
			`${selectedEntry[KW as keyof Reference]}`
		);

		// fixed the type
	}
	return copy;
}

export function escapeRegExp(stringAdd: string) {
	return stringAdd.replace(/[.*+\-?^${}()|[\]\\]/g, "\\$&"); // $& means the whole matched string
}

export function replaceTemplate(
	stringAdd: string,
	find: string,
	replace: string
) {
	return stringAdd.replace(new RegExp(escapeRegExp(find), "g"), () => replace);
}

export const makeWiki = (str: string) => "[[" + str + "]]";
export const makeQuotes = (str: string) => '"' + str + '"';
export const makeTags = (str: string) => "#" + str;

export { createAuthorKey, createAuthorKeyFullName, createAuthorKeyInitials } from "./note-names";

export function removeQuoteFromStart(quote: string, annotation: string) {
	let copy = annotation.slice();
	while (copy.charAt(0) === quote) copy = copy.substring(1);
	return copy;
}
export function removeQuoteFromEnd(quote: string, annotation: string) {
	let copy = annotation.slice();
	while (copy[copy.length - 1] === quote)
		copy = copy.substring(0, copy.length - 1);
	return copy;
}

export function orderByDateModified(a: Reference, b: Reference) {
	if (a.dateModified > b.dateModified) {
		return -1;
	}
	if (a.dateModified < b.dateModified) {
		return 1;
	}
	return 0;
}

export function formatCreatorsName(creator: Creator, nameCustom: string) {
	// when the creator only has a name (no first or last name) this works just fine
	if (Object.prototype.hasOwnProperty.call(creator, "name")) {
		nameCustom = creator.name;
		nameCustom = nameCustom.trim();
		return nameCustom;
	} else if (
		Object.prototype.hasOwnProperty.call(creator, "lastName") &&
		Object.prototype.hasOwnProperty.call(creator, "firstName")
	) {
		nameCustom = nameCustom.replace("{{lastName}}", creator.lastName);
		nameCustom = nameCustom.replace("{{firstName}}", creator.firstName);
		const getInitials = function (string: string) {
			const names = string.split(' ');
			let initials = names[0].substring(0, 1).toUpperCase() + ".";

			if (names.length > 1) {
				initials += names[names.length - 1].substring(0, 1).toUpperCase() + ".";
			}
			return initials;
		};

		nameCustom = nameCustom.replace("{{firstNameInitials}}", getInitials(creator.firstName));
		nameCustom = nameCustom.trim();
		return nameCustom;
	} else if (
		Object.prototype.hasOwnProperty.call(creator, "lastName") &&
		!Object.prototype.hasOwnProperty.call(creator, "firstName")
	) {
		nameCustom = nameCustom.replace("{{lastName}}", creator.lastName);
		nameCustom = nameCustom.replace("; {{firstName}}", "");
		nameCustom = nameCustom.replace(", {{firstName}}", "");
		nameCustom = nameCustom.replace("{{firstName}}", "").replace("{{firstNameInitials}}", "");
		nameCustom = nameCustom.trim();
		return nameCustom;
	} else if (
		!Object.prototype.hasOwnProperty.call(creator, "lastName") &&
		Object.prototype.hasOwnProperty.call(creator, "firstName")
	) {
		nameCustom = nameCustom.replace("; {{lastName}}", "");
		nameCustom = nameCustom.replace(", {{lastName}}", "");
		nameCustom = nameCustom.replace("{{lastName}}", "");
		nameCustom = nameCustom.replace("{{firstName}}", creator.firstName);
		nameCustom = nameCustom.trim();
		return nameCustom;
	}
}

//Function that create an array with the creators of a given type (e.g. author, editor)
export const createCreatorList = (
	creators: CreatorArray,
	typeCreator: string,
	note: string,
	divider: string,
	nameFormat: string
) => {
	const creatorList: string[] = [];
	for (let creatorindex = 0; creatorindex < creators.length; creatorindex++) {
		const creator: Creator = creators[creatorindex]; //select the author
		if (creator.creatorType === typeCreator) {
			creatorList.push(formatCreatorsName(creator, nameFormat));
		}
	}

	const creatorListBracket = creatorList.map(makeWiki);

	const creatorListQuotes = creatorList.map(makeQuotes);

	//add a space after the divided if it is not present
	if (divider.slice(-1) !== " ") {
		divider = divider + " ";
	}

	if (creatorList.length == 0) {
		return note;
	} else {
		note = replaceTemplate(
			note,
			`[[{{${typeCreator}}}]]`,
			creatorListBracket.join(divider)
		);
		note = replaceTemplate(
			note,
			`"{{${typeCreator}}}"`,
			creatorListQuotes.join(divider)
		);
		note = replaceTemplate(
			note,
			`{{${typeCreator}}}`,
			creatorList.join(divider)
		);

		return note;
	}
};

export const createCreatorAllList = (
	creators: CreatorArray,
	note: string,
	divider: string,
	nameFormat: string
) => {
	const creatorList: string[] = [];
	for (let creatorindex = 0; creatorindex < creators.length; creatorindex++) {
		const creator: Creator = creators[creatorindex]; //select the author
		creatorList.push(formatCreatorsName(creator, nameFormat));
	}

	const creatorListBracket = creatorList.map(makeWiki);
	const creatorListQuotes = creatorList.map(makeQuotes);

	//add a space after the divided if it is not present
	if (divider.slice(-1) !== " ") {
		divider = divider + " ";
	}

	if (creatorList.length == 0) {
		return note;
	} else {
		note = replaceTemplate(
			note,
			`[[{{creator}}]]`,
			creatorListBracket.join(divider)
		);
		note = replaceTemplate(
			note,
			`"{{creator}}"`,
			creatorListQuotes.join(divider)
		);
		note = replaceTemplate(note, `{{creator}}`, creatorList.join(divider));
		note = replaceTemplate(note, `{{Creator}}`, creatorList.join(divider));


		return note;
	}
};

export function createTagList(tagList: string[], note: string) {
	if (tagList.length == 0) {
		return note;
	} else {
		const tagListBraket = tagList.map(makeWiki);
		note = replaceTemplate(
			note,
			`[[{{keywords}}]]`,
			String(tagListBraket.join("; "))
		);
		note = replaceTemplate(
			note,
			`{{keywords}}`,
			String(tagList.join("; "))
		);
		return note;
	}
}

//function to replace the missing fields in the template
export function replaceMissingFields(
	note: string,
	missingfield: string,
	missingfieldreplacement: string
) {
	let copy = note.slice();
	if (missingfield === "Replace with custom text") {
		copy = copy
			.replace(TEMPLATE_BRACKET_REG, missingfieldreplacement)
			.trim();
		copy = copy.replace(TEMPLATE_REG, missingfieldreplacement).trim();
	} else if (missingfield === "Remove (entire row)") {
		const lines = copy.split(/\r?\n/);
		// 	run function to determine where we still have double curly brackets
		for (let j = 0; j < lines.length; j++) {

			if (lines[j].match(TEMPLATE_REG)) {
				lines.splice(j, 1);
				j--;
			}
		}
		copy = lines.join("\n");
	}

	//Remove empty sections when there is no data
	copy = copy.replace("```ad-quote\n" + "title: Abstract\n" + "```\n", "");
	copy = copy.replace(
		"```ad-abstract\n" + "title: Files and Links\n" + "```\n",
		""
	);
	copy = copy.replace(
		"```ad-note\n" + "title: Tags and Collections\n" + "```\n",
		""
	);

	//Remove empty sections when there is no data
	copy = copy.replace(
		"## Abstract\n" + "\n" + "## Files and Links\n",
		"## Files and Links\n"
	);
	copy = copy.replace(
		"## Files and Links\n" + "\n" + "## Tags and Collections\n",
		"## Tags and Collections\n"
	);
	copy = copy.replace("## Tags and Collections\n" + "\n", "\n");

	return copy;
}

// Encode each path component so #, ?, %, and parentheses remain filename data.
function localFileURL(filePath: string): string {
	const normalized = filePath.replace(/\\/g, "/");
	if (/^file:\/\//i.test(normalized)) {
		try {
			return new URL(normalized).href.replace(/[()]/g, c => c === "(" ? "%28" : "%29");
		} catch { return ""; }
	}
	const encode = (value: string) => encodeURIComponent(value).replace(/[!'()*]/g,
		c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
	const encoded = normalized.split("/").map((part, index) =>
		index === 0 && /^[A-Za-z]:$/.test(part) ? part : encode(part)).join("/");
	if (normalized.startsWith("//")) return "file:" + encoded;
	if (normalized.startsWith("/")) return "file://" + encoded;
	if (/^[A-Za-z]:\//.test(normalized)) return "file:///" + encoded;
	// Relative exports must stay relative; do not invent a filesystem root.
	return encoded;
}

function attachmentLinks(reference: Reference, usePathLabel: boolean): string {
	const links: string[] = [];
	for (const attachment of reference.attachments || []) {
		if (attachment.itemType && attachment.itemType !== "attachment") continue;
		if (typeof attachment.path !== "string" || !attachment.path.trim()) continue;
		const target = localFileURL(attachment.path);
		if (!target) continue;
		const label = (usePathLabel ? attachment.path : attachment.title || attachment.path.split(/[\\/]/).pop() || "Attachment")
			.replace(/\\/g, "\\\\").replace(/([[\]])/g, "\\$1").replace(/[\r\n]+/g, " ");
		links.push(`[${label}](${target})`);
	}
	return links.join("; ");
}

export function createLocalFileLink(reference: Reference) {
	return attachmentLinks(reference, false) || "{{localFile}}";
}

export function createLocalFilePathLink(reference: Reference) {
	return attachmentLinks(reference, true) || "{{localFilePathLink}}";
}

// Preserve the historical filePath placeholder (select the attachment in Zotero).
export function createAttachmentSelectLink(reference: Reference) {
	return (reference.attachments || [])
		.filter(a => (!a.itemType || a.itemType === "attachment") && a.select)
		.map(a => `[${(a.title || "Attachment").replace(/([[\]])/g, "\\$1")}](${encodeURI(a.select)})`)
		.join("; ") || "{{filePath}}";
}

export function attachmentTemplateFields(reference: Reference) {
	const localFile = createLocalFileLink(reference);
	return {
		...reference,
		file: reference.file || (localFile === "{{localFile}}" ? "{{file}}" : localFile),
		localFile,
		localFilePathLink: createLocalFilePathLink(reference),
		filePath: createAttachmentSelectLink(reference),
		zoteroReaderLink: createZoteroReaderPathLink(reference),
		zoteroReaderLinkYamlList: createZoteroReaderPathLinkYamlList(reference),
	};
}


export function createZoteroReaderPathLink(reference: Reference) {
	const selected = createAttachmentSelectLink(reference);
	return selected === "{{filePath}}" ? "{{zoteroReaderLink}}"
		: selected.replace(/zotero:\/\/select\//g, "zotero://open-pdf/");
}

// Properties store URI strings; Markdown labels belong in zoteroReaderLink instead.
export function createZoteroReaderPathLinkYamlList(reference: Reference): string {
	const readerURIs = new Set<string>();
	for (const attachment of reference.attachments || []) {
		if (!attachment || (attachment.itemType && attachment.itemType !== "attachment")) continue;
		if (typeof attachment.select !== "string" || !attachment.select.trim()) continue;
		try {
			const uri = new URL(attachment.select.trim());
			if (uri.protocol !== "zotero:" || !["select", "open-pdf"].includes(uri.host)) continue;
			if (uri.username || uri.password) continue;
			if (!/^\/(?:library|groups\/\d+)\/items\/[A-Za-z0-9]+$/.test(uri.pathname)) continue;
			// Replace only the action, preserving group IDs, item keys, and query parameters.
			readerURIs.add(uri.href.replace(/^zotero:\/\/select\//, "zotero://open-pdf/"));
		} catch {
			// Ignore malformed attachment addresses instead of emitting empty links.
		}
	}
	// Indentation also keeps an empty list valid below a YAML property name.
	return readerURIs.size
		? Array.from(readerURIs, uri => `  - ${JSON.stringify(uri)}`).join("\n")
		: "  []";
}

export function createNoteTitle(
	selectedEntry: Reference,
	exportTitle: string,
	exportPath: string
) {
	return vaultRelativePath(exportPath + "/" + noteFileName(selectedEntry, exportTitle));
}

export function replaceTagList(
	selectedEntry: Reference,
	arrayExtractedKeywords: string[],
	metadata: string,
	divider: string
) {
	// Copy the keywords extracted by Zotero and store them in an array
	selectedEntry.zoteroTags = [];
	if (selectedEntry.tags.length > 0) {
		for (
			let indexTag = 0;
			indexTag < selectedEntry.tags.length;
			indexTag++
		) {
			selectedEntry.zoteroTags.push(selectedEntry.tags[indexTag].tag);
		}
	}

	//add a space after the divided if it is not present
	if (divider.slice(-1) !== " ") {
		divider = divider + " ";
	}

	//Create three arrays for the tags from the metadata, tags exported from the text and tags combined
	const tagsZotero = selectedEntry.zoteroTags.sort();
	const tagsPDF = arrayExtractedKeywords.sort();
	const tagsCombined = tagsZotero.concat(tagsPDF).sort();

	//metadata = createTagList(selectedEntry.zoteroTags, metadata)

	//Replace in the text the tags extracted by Zotero
	if (tagsZotero.length > 0) {
		const tagsZoteroBracket = tagsZotero.map(makeWiki);
		metadata = replaceTemplate(
			metadata,
			`[[{{keywordsZotero}}]]`,
			String(tagsZoteroBracket.join(divider))
		);
		const tagsZoteroQuotes = tagsZotero.map(makeQuotes);
		metadata = replaceTemplate(
			metadata,
			`"{{keywordsZotero}}"`,
			String(tagsZoteroQuotes.join(divider))
		);
		const tagsZoteroTags = tagsZotero.map(makeTags);
		metadata = replaceTemplate(
			metadata,
			`#{{keywordsZotero}}`,
			String(tagsZoteroTags.join(divider))
		);

		metadata = replaceTemplate(
			metadata,
			`{{keywordsZotero}}`,
			String(tagsZotero.join(divider))
		);
	}

	//Replace in the text the tags extracted from the PDF
	if (tagsPDF.length > 0) {
		const tagsPDFBracket = tagsPDF.map(makeWiki);
		metadata = replaceTemplate(
			metadata,
			`[[{{keywordsPDF}}]]`,
			String(tagsPDFBracket.join(divider))
		);
		const tagsPDFQuotes = tagsPDF.map(makeQuotes);
		metadata = replaceTemplate(
			metadata,
			`"{{keywordsPDF}}"`,
			String(tagsPDFQuotes.join(divider))
		);
		const tagsPDFTags = tagsPDF.map(makeTags);
		metadata = replaceTemplate(
			metadata,
			`#{{keywordsPDF}}`,
			String(tagsPDFTags.join(divider))
		);
		metadata = replaceTemplate(
			metadata,
			`{{keywordsPDF}}`,
			String(tagsPDF.join(divider))
		);
	}

	//Replace in the text the tags extracted from the PDF combined with those extracted from the metadata
	if (tagsCombined.length > 0) {
		const tagsCombinedBracket = tagsCombined.map(makeWiki);
		metadata = replaceTemplate(
			metadata,
			`[[{{keywords}}]]`,
			String(tagsCombinedBracket.join(divider))
		);
		metadata = replaceTemplate(
			metadata,
			`[[{{keywordsAll}}]]`,
			String(tagsCombinedBracket.join(divider))
		);

		const tagsCombinedQuotes = tagsCombined.map(makeQuotes);
		metadata = replaceTemplate(
			metadata,
			`"{{keywordsAll}}"`,
			String(tagsCombinedQuotes.join(divider))
		);

		metadata = replaceTemplate(
			metadata,
			`"{{keywords}}"`,
			String(tagsCombinedQuotes.join(divider))
		);

		const tagsCombinedTags = tagsCombined.map(makeTags);
		metadata = replaceTemplate(
			metadata,
			`#{{keywordsAll}}`,
			String(tagsCombinedTags.join(divider))
		);

		metadata = replaceTemplate(
			metadata,
			`#{{keywords}}`,
			String(tagsCombinedTags.join(divider))
		);
		metadata = replaceTemplate(
			metadata,
			`{{keywordsAll}}`,
			String(tagsCombined.join(divider))
		);

		metadata = replaceTemplate(
			metadata,
			`{{keywords}}`,
			String(tagsCombined.join(divider))
		);
		metadata = replaceTemplate(
			metadata,
			`{{keywordsYamlWikiList}}`,
			String(tagsCombined.map((tag) => `- "${makeWiki(tag)}"`).join("\n"))
		);
	}

	if (selectedEntry.zoteroTags.length == 0) {
		metadata = metadata.replace("# Tags\n", "");
		metadata = metadata.replace("## Tags\n", "");
		metadata = metadata.replace("### Tags\n", "");
	}
	return metadata;
}

export async function openSelectedNote(app: App, selectedEntry: Reference, exportTitle: string, exportPath: string) {
 const file = app.vault.getAbstractFileByPath(createNoteTitle(selectedEntry, exportTitle, exportPath));
 if (file instanceof TFile) await app.workspace.getLeaf(false).openFile(file);
}

export function parseCiteKeyFromNoteName(noteName: string, format: string): string | null {
 const token = /\{\{(?:citekey|citationkey)\}\}/i.exec(format);
 if (!token) return null;
 const surroundingPattern = (part: string) => part.split(/\{\{[^}]+\}\}/).map(escapeRegExp).join(".*?");
 const before = surroundingPattern(format.slice(0, token.index));
 const after = surroundingPattern(format.slice(token.index + token[0].length));
 return new RegExp(`^${before}(.+?)${after}$`).exec(noteName)?.[1] ?? null;
}

// Reject paths that could escape the vault when read by an adapter.
export function vaultRelativePath(path: string): string {
 const relative = path.replace(/\\/g, "/").replace(/^\/+/, "");
 if (/^[A-Za-z]:/.test(relative) || relative.split("/").includes("..")) throw new Error("Path must stay inside the vault");
 return normalizePath(relative);
}

// Preserve the old percent decoder, including %uXXXX and malformed escapes.
export function decodeLegacyEscapes(value: string): string {
 return value.replace(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (_match: string, unicode: string | undefined, byte: string | undefined) =>
  String.fromCharCode(parseInt(unicode ?? byte ?? "0", 16)));
}

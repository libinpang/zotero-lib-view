import type { CreatorArray, Reference } from "./types";

function creatorKey(creators: CreatorArray, style: "short" | "full" | "initials"): string {
	const authors = creators.filter(person => person.creatorType === "author");
	const primary = authors.length ? authors : creators.filter(person => person.creatorType === "editor");
	const names = primary.map(({ name, lastName, firstName }, index) => {
		if (name) return name;
		if (!lastName || !firstName) return lastName || firstName || "";
		if (style === "initials") return `${lastName}, ${firstName[0]}.`;
		if (style === "full") return index === 0 ? `${lastName}, ${firstName}` : `${firstName} ${lastName}`;
		return lastName;
	}).filter(Boolean);
	if (names.length > 3) return names[0] + " et al.";
	if (names.length < 2) return names[0] || "";
	return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

export const createAuthorKey = (creators: CreatorArray) => creatorKey(creators, "short");
export const createAuthorKeyFullName = (creators: CreatorArray) => creatorKey(creators, "full");
export const createAuthorKeyInitials = (creators: CreatorArray) => creatorKey(creators, "initials");

export function noteNameFields(entry: Reference) {
	return {
		authorKey: createAuthorKey(entry.creators),
		authorKeyInitials: createAuthorKeyInitials(entry.creators),
		authorKeyFullName: createAuthorKeyFullName(entry.creators),
		year: Array.from(new Set((entry.date || "").match(/\d{4}/g) || [])).join(",") || entry.year || "",
	};
}

export function noteFileName(selectedEntry: Reference, exportTitle: string): string {
	const key = selectedEntry.citationKey || selectedEntry.citeKey || selectedEntry.itemKey || "";
	const values: Record<string, string> = {
		citeKey: key, citekey: key, citationKey: key, citationkey: key,
		title: selectedEntry.title,
		author: selectedEntry.authorKey, authors: selectedEntry.authorKey,
		authorInitials: selectedEntry.authorKeyInitials, authorsInitials: selectedEntry.authorKeyInitials,
		authorFullName: selectedEntry.authorKeyFullName, authorsFullName: selectedEntry.authorKeyFullName,
		year: selectedEntry.year, date: selectedEntry.year,
	};
	const name = exportTitle.replace(/\{\{(\w+)\}\}/g, (token: string, field: string) =>
		Object.prototype.hasOwnProperty.call(values, field) ? values[field] || "" : token);
	return name.replace(/[/\\?%*:|"<>]/g, "") + ".md";
}

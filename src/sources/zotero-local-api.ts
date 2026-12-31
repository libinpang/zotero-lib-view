import { DEFAULT_ZOTERO_LOCAL_API_URL } from "../constants";
import { loadNodeHttpTransport } from "../node-builtins";
import type { BibData } from "../types";
import { buildBibDataFromLocalApiPayloads } from "./zotero-normalizer";

export interface LocalApiHttpResponse {
	status: number;
	text: string;
	headers: Record<string, string>;
}

export type LocalApiHttpGet = (url: string) => Promise<LocalApiHttpResponse>;

export interface LocalApiLoadResult {
	data: BibData;
	baseUrl: string;
	libraryVersion: string;
}

const DEFAULT_PAGE_LIMIT = 100;

export function normalizeLocalApiBaseUrl(rawUrl: string): string {
	const trimmed = (rawUrl || "").trim();
	const candidate = trimmed || DEFAULT_ZOTERO_LOCAL_API_URL;
	const withoutTrailing = candidate.replace(/\/+$/, "");
	return withoutTrailing.replace(/\/api(?:\/users\/\d+)?$/i, "");
}

function getHeaderCaseInsensitive(headers: Record<string, string>, targetName: string): string {
	const lowered = targetName.toLowerCase();
	for (const [key, value] of Object.entries(headers)) {
		if (key.toLowerCase() === lowered) return value;
	}
	return "";
}

async function fetchPaginatedJsonArray(
	endpointUrl: string,
	httpGet: LocalApiHttpGet,
): Promise<{ rows: unknown[]; libraryVersion: string }> {
	const rows: unknown[] = [];
	let start = 0;
	let libraryVersion = "";

	while (true) {
		const separator = endpointUrl.includes("?") ? "&" : "?";
		const pageUrl = `${endpointUrl}${separator}limit=${DEFAULT_PAGE_LIMIT}&start=${start}`;
		const response = await httpGet(pageUrl);

		if (response.status < 200 || response.status >= 300) {
			throw new Error(
				`Zotero Local API returned HTTP ${response.status} for ${pageUrl}. ` +
				`Make sure Zotero 7+ is running and "Allow other applications on this computer to communicate with Zotero" is enabled in Settings -> Advanced.`,
			);
		}

		const headerVersion = getHeaderCaseInsensitive(response.headers, "Last-Modified-Version");
		if (headerVersion) libraryVersion = headerVersion;

		let parsed: unknown;
		try {
			parsed = JSON.parse(response.text);
		} catch {
			throw new Error(`Invalid JSON received from Zotero Local API at ${pageUrl}`);
		}

		if (!Array.isArray(parsed)) {
			throw new Error(`Unexpected response payload from Zotero Local API at ${pageUrl}`);
		}

		rows.push(...(parsed as unknown[]));

		const totalHeader = getHeaderCaseInsensitive(response.headers, "Total-Results");
		const totalResults = totalHeader ? Number(totalHeader) : Number.NaN;
		if (parsed.length < DEFAULT_PAGE_LIMIT) {
			break;
		}
		if (Number.isFinite(totalResults) && rows.length >= totalResults) {
			break;
		}
		start += parsed.length;
	}

	return { rows, libraryVersion };
}

export async function fetchZoteroLocalApiVersion(
	rawBaseUrl: string,
	httpGet: LocalApiHttpGet,
): Promise<string | null> {
	const baseUrl = normalizeLocalApiBaseUrl(rawBaseUrl);
	const probeUrl = `${baseUrl}/api/users/0/items?limit=1`;
	const response = await httpGet(probeUrl);
	if (response.status < 200 || response.status >= 300) {
		throw new Error(
			`Zotero Local API returned HTTP ${response.status} for ${probeUrl}. ` +
			`Make sure Zotero 7+ is running and local API access is enabled in Zotero Settings -> Advanced.`,
		);
	}
	const version = getHeaderCaseInsensitive(response.headers, "Last-Modified-Version");
	return version || null;
}

export async function fetchZoteroLocalApiBibData(
	rawBaseUrl: string,
	httpGet: LocalApiHttpGet,
	bbtCitationKeys?: Map<string, string>,
): Promise<LocalApiLoadResult> {
	const baseUrl = normalizeLocalApiBaseUrl(rawBaseUrl);
	const [collectionsResult, itemsResult] = await Promise.all([
		fetchPaginatedJsonArray(`${baseUrl}/api/users/0/collections`, httpGet),
		fetchPaginatedJsonArray(`${baseUrl}/api/users/0/items`, httpGet),
	]);

	const libraryVersion = itemsResult.libraryVersion || collectionsResult.libraryVersion || "";
	const data = buildBibDataFromLocalApiPayloads(
		itemsResult.rows,
		collectionsResult.rows,
		libraryVersion ? `zotero-local-api:${libraryVersion}` : "zotero-local-api",
		bbtCitationKeys,
	);

	return {
		data,
		baseUrl,
		libraryVersion,
	};
}

export async function desktopNodeHttpGet(url: string): Promise<LocalApiHttpResponse> {
	const parsed = new URL(url);
	const isHttps = parsed.protocol === "https:";
	const transport = await loadNodeHttpTransport(isHttps);
	const hostnameLower = parsed.hostname.toLowerCase();
	const forceIpv4 = hostnameLower === "localhost" || hostnameLower === "127.0.0.1";

	return await new Promise<LocalApiHttpResponse>((resolve, reject) => {
		const req = transport.request(
			{
				protocol: parsed.protocol,
				hostname: parsed.hostname,
				port: parsed.port || (isHttps ? 443 : 80),
				path: `${parsed.pathname}${parsed.search}`,
				method: "GET",
				...(forceIpv4 ? { family: 4 } : {}),
				headers: {
					Accept: "application/json",
					"Zotero-API-Version": "3",
				},
				timeout: 15000,
			},
			res => {
				let body = "";
				res.setEncoding("utf8");
				res.on("data", (chunk: string | Uint8Array) => {
					body += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
				});
				res.on("end", () => {
					const headers: Record<string, string> = {};
					for (const [key, value] of Object.entries(res.headers)) {
						if (typeof value === "string") {
							headers[key] = value;
						} else if (Array.isArray(value)) {
							headers[key] = value.join(", ");
						}
					}
					resolve({
						status: res.statusCode ?? 0,
						text: body,
						headers,
					});
				});
			},
		);

		req.on("timeout", () => {
			req.destroy(new Error("Request timed out after 15s"));
		});

		req.on("error", error => {
			const detail = error instanceof Error ? error.message : String(error);
			reject(
				new Error(
					`Could not connect to Zotero Local API at ${url} (${detail}). ` +
					`Ensure Zotero 7+ is open and "Allow other applications on this computer to communicate with Zotero" is enabled in Settings -> Advanced.`,
				),
			);
		});

		req.end();
	});
}

export interface LocalApiBinaryResponse {
	status: number;
	data: Uint8Array;
	headers: Record<string, string>;
	finalUrl: string;
}

export interface BinaryHttpGetOptions {
	maxRedirects?: number;
	maxBytes?: number;
	timeoutMs?: number;
	headers?: Record<string, string>;
}

const DEFAULT_BINARY_MAX_REDIRECTS = 5;
const DEFAULT_BINARY_MAX_BYTES = 200 * 1024 * 1024;
const DEFAULT_BINARY_TIMEOUT_MS = 30000;

export async function desktopNodeHttpGetBinary(
	url: string,
	options: BinaryHttpGetOptions = {},
): Promise<LocalApiBinaryResponse> {
	const maxRedirects = options.maxRedirects ?? DEFAULT_BINARY_MAX_REDIRECTS;
	const maxBytes = options.maxBytes ?? DEFAULT_BINARY_MAX_BYTES;
	const timeoutMs = options.timeoutMs ?? DEFAULT_BINARY_TIMEOUT_MS;
	const extraHeaders = options.headers ?? {};

	let currentUrl = url;
	for (let hop = 0; hop <= maxRedirects; hop++) {
		const parsed = new URL(currentUrl);
		if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
			throw new Error(`Unsupported protocol for PDF download: ${parsed.protocol}`);
		}
		const isHttps = parsed.protocol === "https:";
		const transport = await loadNodeHttpTransport(isHttps);
		const hostnameLower = parsed.hostname.toLowerCase();
		const isLocalhost = hostnameLower === "localhost" || hostnameLower === "127.0.0.1";

		const result = await new Promise<LocalApiBinaryResponse>((resolve, reject) => {
			let settled = false;
			const finishError = (err: Error) => {
				if (settled) return;
				settled = true;
				reject(err);
			};
			const req = transport.request(
				{
					protocol: parsed.protocol,
					hostname: parsed.hostname,
					port: parsed.port || (isHttps ? 443 : 80),
					path: `${parsed.pathname}${parsed.search}`,
					method: "GET",
					...(isLocalhost ? { family: 4 } : {}),
					headers: {
						Accept: "application/pdf, application/octet-stream;q=0.9, */*;q=0.8",
						...(isLocalhost ? { "Zotero-API-Version": "3" } : {}),
						...extraHeaders,
					},
					timeout: timeoutMs,
				},
				res => {
					const status = res.statusCode ?? 0;
					const headers: Record<string, string> = {};
					for (const [key, value] of Object.entries(res.headers)) {
						if (typeof value === "string") {
							headers[key.toLowerCase()] = value;
						} else if (Array.isArray(value)) {
							headers[key.toLowerCase()] = value.join(", ");
						}
					}
					if (status >= 300 && status < 400 && headers.location) {
						res.resume?.();
						if (!settled) {
							settled = true;
							resolve({ status, data: new Uint8Array(0), headers, finalUrl: currentUrl });
						}
						return;
					}
					const chunks: Uint8Array[] = [];
					let totalBytes = 0;
					res.on("data", (chunk: string | Uint8Array) => {
						const bytes = typeof chunk === "string"
							? new TextEncoder().encode(chunk)
							: new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
						totalBytes += bytes.byteLength;
						if (totalBytes > maxBytes) {
							req.destroy(new Error(`PDF download exceeded limit of ${Math.round(maxBytes / (1024 * 1024))} MB`));
							return;
						}
						chunks.push(bytes);
					});
					res.on("error", err => finishError(err instanceof Error ? err : new Error(String(err))));
					res.on("end", () => {
						if (settled) return;
						settled = true;
						const merged = new Uint8Array(totalBytes);
						let offset = 0;
						for (const part of chunks) {
							merged.set(part, offset);
							offset += part.byteLength;
						}
						resolve({ status, data: merged, headers, finalUrl: currentUrl });
					});
				},
			);

			req.on("timeout", () => {
				req.destroy(new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`));
			});

			req.on("error", error => {
				finishError(error instanceof Error ? error : new Error(String(error)));
			});

			req.end();
		});

		if (result.status >= 300 && result.status < 400 && result.headers.location) {
			if (hop === maxRedirects) {
				throw new Error(`Too many redirects (>${maxRedirects}) while downloading ${url}`);
			}
			currentUrl = new URL(result.headers.location, currentUrl).href;
			continue;
		}
		return result;
	}

	throw new Error(`Failed to download ${url}`);
}

export async function nodeFetchHttpGet(url: string): Promise<LocalApiHttpResponse> {
	return desktopNodeHttpGet(url);
}

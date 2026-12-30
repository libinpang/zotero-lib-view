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
				res.on("data", (chunk: string) => {
					body += chunk;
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

export async function nodeFetchHttpGet(url: string): Promise<LocalApiHttpResponse> {
	return desktopNodeHttpGet(url);
}

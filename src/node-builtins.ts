export interface NodeStatsLike {
	mtimeMs: number;
	size: number;
	isFile(): boolean;
}

export interface NodeFsWatcherLike {
	on(event: string, listener: (...args: unknown[]) => void): void;
	close(): void;
}

export interface NodeFsModuleLike {
	existsSync(targetPath: string): boolean;
	statSync(targetPath: string): NodeStatsLike;
	readdirSync?(targetPath: string): string[];
	watch(
		filename: string,
		listener: (eventType: string, filename: string | null) => void,
	): NodeFsWatcherLike;
	promises: {
		readFile(targetPath: string): Promise<ArrayLike<number>>;
		stat?(targetPath: string): Promise<NodeStatsLike>;
		realpath?(targetPath: string): Promise<string>;
		readdir?(targetPath: string): Promise<string[]>;
		copyFile(src: string, dest: string): Promise<void>;
		mkdtemp(prefix: string): Promise<string>;
		rm(targetPath: string, options?: { recursive?: boolean; force?: boolean }): Promise<void>;
	};
}

export interface NodePathModuleLike {
	basename(targetPath: string, ext?: string): string;
	dirname(targetPath: string): string;
	extname?(targetPath: string): string;
	isAbsolute?(targetPath: string): boolean;
	relative?(from: string, to: string): string;
	join(...segments: string[]): string;
	resolve(...segments: string[]): string;
}

export interface NodeCryptoHashLike {
	update(data: Uint8Array): NodeCryptoHashLike;
	digest(encoding: "hex"): string;
}

export interface NodeCryptoModuleLike {
	createHash(algorithm: string): NodeCryptoHashLike;
}

export interface NodeOsModuleLike {
	homedir(): string;
	tmpdir(): string;
}

export interface NodeChildProcessModuleLike {
	execFile(
		file: string,
		args: string[],
		options: { maxBuffer?: number },
		callback: (error: Error | null, stdout: string, stderr: string) => void,
	): void;
}

export interface NodeHttpIncomingMessageLike {
	statusCode?: number;
	headers: Record<string, string | string[] | undefined>;
	setEncoding(encoding: string): void;
	on(event: "data", listener: (chunk: string | Uint8Array) => void): void;
	on(event: "end", listener: () => void): void;
	on(event: "error", listener: (error: Error) => void): void;
	resume?(): void;
}

export interface NodeHttpClientRequestLike {
	on(event: "timeout", listener: () => void): void;
	on(event: "error", listener: (error: Error) => void): void;
	destroy(error?: Error): void;
	end(): void;
}

export interface NodeHttpRequestOptionsLike {
	protocol: string;
	hostname: string;
	port: string | number;
	path: string;
	method: string;
	family?: number;
	headers: Record<string, string>;
	timeout?: number;
}

export interface NodeHttpTransportModuleLike {
	request(
		options: NodeHttpRequestOptionsLike,
		callback: (res: NodeHttpIncomingMessageLike) => void,
	): NodeHttpClientRequestLike;
}

export interface NodeSqliteStatementLike {
	all(...params: unknown[]): unknown[];
}

export interface NodeSqliteDatabaseLike {
	exec?(sql: string): void;
	prepare(sql: string): NodeSqliteStatementLike;
	close(): void;
}

export interface NodeSqliteModuleLike {
	DatabaseSync?: new (location: string) => NodeSqliteDatabaseLike;
}

async function loadNodeBuiltin<T>(moduleName: string): Promise<T> {
	const loaded: unknown = await import(moduleName);
	return loaded as T;
}

export function loadNodeFs(): Promise<NodeFsModuleLike> {
	return loadNodeBuiltin<NodeFsModuleLike>("fs");
}

export function loadNodePath(): Promise<NodePathModuleLike> {
	return loadNodeBuiltin<NodePathModuleLike>("path");
}

export function loadNodeOs(): Promise<NodeOsModuleLike> {
	return loadNodeBuiltin<NodeOsModuleLike>("os");
}

export function loadNodeCrypto(): Promise<NodeCryptoModuleLike> {
	return loadNodeBuiltin<NodeCryptoModuleLike>("crypto");
}

export function loadNodeChildProcess(): Promise<NodeChildProcessModuleLike> {
	return loadNodeBuiltin<NodeChildProcessModuleLike>("child_process");
}

export function loadNodeHttpTransport(isHttps: boolean): Promise<NodeHttpTransportModuleLike> {
	return loadNodeBuiltin<NodeHttpTransportModuleLike>(isHttps ? "https" : "http");
}

export function loadNodeSqlite(): Promise<NodeSqliteModuleLike> {
	return loadNodeBuiltin<NodeSqliteModuleLike>("node:sqlite");
}

export function loadElectronShell() {
	return loadNodeBuiltin<{ shell: { openPath(path: string): Promise<string> } }>("electron");
}

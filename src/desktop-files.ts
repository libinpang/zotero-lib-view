import { App, Notice, Platform } from "obsidian";
import { loadNodeFs, loadElectronShell } from "./node-builtins";
import { vaultRelativePath } from "./utils";

// Only Zotero's external image directory requires desktop filesystem access.
export async function copyExternalImage(app: App, source: string, destination: string): Promise<boolean> {
    if (!Platform.isDesktop) {
        new Notice("Copying images from Zotero storage requires the desktop app");
        return false;
    }
    const path = vaultRelativePath(destination);
    if (await app.vault.adapter.exists(path)) return true;
    const fs = await loadNodeFs();
    const bytes = await fs.promises.readFile(source);
    const folder = path.split("/").slice(0, -1).join("/");
    if (folder && !await app.vault.adapter.exists(folder)) await app.vault.adapter.mkdir(folder);
    await app.vault.adapter.writeBinary(path, Uint8Array.from(bytes).buffer);
    return true;
}

export async function openExternalPdf(path: string): Promise<boolean> {
    if (!Platform.isDesktop) return false;
    if (/^file:\/\//i.test(path)) {
        const url = new URL(path);
        if (url.hostname) return false;
        path = decodeURIComponent(url.pathname).replace(/^\/([A-Za-z]:\/)/, "$1");
    }
    if (!/^(?:\/(?!\/)|[a-z]:\/)/i.test(path) || !/\.pdf$/i.test(path)) return false;
    const fs = await loadNodeFs();
    if (!fs.existsSync(path) || !fs.statSync(path).isFile()) return false;
    const { shell } = await loadElectronShell();
    const error = await shell.openPath(path);
    if (error) throw new Error(error);
    return true;
}

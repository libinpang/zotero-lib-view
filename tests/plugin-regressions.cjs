const assert = require('node:assert/strict');
const fs = require('node:fs');
const { builtinModules } = require('node:module');
const vm = require('node:vm');
const path = require('node:path');
const esbuild = require('esbuild');
let externalPdf;
const notices = [];
const requiredModules = [];
let mockRequestUrl = async () => ({ status: 200, text: '[]', headers: {} });
class TFile { constructor(name) { this.path = name; this.name = name.split('/').pop(); this.basename = this.name.replace(/\.md$/, ''); } }
const obsidian = {
    setIcon() {}, Plugin: class {}, ItemView: class {}, Modal: class {}, FuzzySuggestModal: class {}, PluginSettingTab: class {},
    MarkdownView: class {}, TFile, Notice: class { constructor(message) { notices.push(message); } },
    Platform: {isDesktop: false, isDesktopApp: false}, normalizePath: value => path.posix.normalize(value).replace(/\/$/, ''),
    requestUrl: async opts => mockRequestUrl(opts),
};
function bundle(entry) {
    const result = esbuild.buildSync({entryPoints: [entry], bundle: true, target: 'es2018', supported: {'dynamic-import': false}, format: 'cjs', external: ['obsidian', 'electron', 'node:sqlite', ...builtinModules, ...builtinModules.map(name => `node:${name}`)], write: false});
    const sandbox = {module: {exports: {}}, exports: {}, URL, Event, Uint8Array, window: {clearTimeout() {}}, require: name => {
        requiredModules.push(name);
        if (name === 'obsidian') return obsidian;
        if (name === 'electron' && obsidian.Platform.isDesktop) return {shell: {openPath: async path => {externalPdf = path; return '';}}};
        if (name === 'fs' && obsidian.Platform.isDesktop) return {existsSync: () => true, statSync: () => ({isFile: () => true}), promises: {readFile: async () => Buffer.from([1, 2, 3])}};
        throw new Error('Unexpected module on mobile: ' + name);
    }};
    vm.runInNewContext(result.outputFiles[0].text, sandbox);
    return sandbox.module.exports;
}
const {default: Plugin, ZoteroLibraryView} = bundle('src/main.ts');
const {DEFAULT_SETTINGS} = bundle('src/constants.ts');
const {parseBibData, createReference, createAnnotationElements} = bundle('src/bib-data.ts');
const {copyExternalImage} = bundle('src/desktop-files.ts');
const {createNoteTitle, parseCiteKeyFromNoteName, decodeLegacyEscapes, vaultRelativePath, createAuthorKey} = bundle('src/utils.ts');
const {ReferenceSuggestModal} = bundle('src/modal.ts');
const input = {
    items: [{citationKey: 'Smith-2024.a', title: 'Title', date: '2024-01-01', volume: 'S1', tags: ['topic'], creators: [{creatorType: 'author', firstName: 'Alice', lastName: 'Smith'}], notes: null, attachments: null, custom: {label: 'Custom field'}}],
    collections: {ROOT: {name: 'Parent', items: [], parent: ''}, CHILD: {name: 'Child', items: [7], parent: 'ROOT'}},
};
const data = parseBibData(JSON.stringify(input));
assert.equal(data.items[0].volume, 'S1');
assert.equal(createAuthorKey(createReference({creators: [{creatorType: 'author', firstName: 'Alice'}]}).creators), 'Alice');
assert.equal(data.items[0].tags[0].tag, 'topic');
assert.equal(data.items[0].notes.length, 0);
assert.equal(data.items[0].attachments.length, 0);
assert.equal(data.items[0].custom.label, 'Custom field');
assert.equal(data.collections.CHILD.items[0], '7');
assert.throws(() => parseBibData('{"items":{}}'), /items array/);
assert.equal(parseBibData('{"items":[null,42,{}, {"citationKey":"ok"}]}').items.length, 1);
const fallbackBib = parseBibData(
    JSON.stringify({
        items: [
            { itemKey: 'I1', citationKey: 'native1', extra: 'Citation Key: extra1', title: 'Native Wins' },
            { itemKey: 'I2', extra: 'Citation Key: extra2', title: 'Extra Wins' },
            { itemKey: 'I3', title: 'BBT Wins' },
            { itemKey: 'I4', title: 'ItemKey Wins' },
        ],
    }),
    new Map([['I2', 'bbt2'], ['I3', 'bbt3']]),
);
assert.deepEqual(Array.from(fallbackBib.items.map(i => i.citationKey)), ['native1', 'extra2', 'bbt3', 'I4']);
assert.equal(createNoteTitle(createReference({ itemKey: 'I4' }), '@{{citeKey}}', 'notes'), 'notes/@I4.md');
const dupYearPlugin = new Plugin();
dupYearPlugin.settings = { ...DEFAULT_SETTINGS, exportPath: 'notes', exportTitle: '@{{year}}' };
dupYearPlugin.app = { vault: { getAbstractFileByPath: () => null } };
const dupYearEntries = dupYearPlugin.buildLibraryEntries({
    items: [createReference({ citationKey: 'wan2024', date: '2024-00-00 2024' })],
    collections: {},
});
assert.equal(dupYearEntries[0].notePathShort, 'notes/@2024.md');
assert.equal(parseBibData('{"items":[],"collections":{"__proto__":{"name":"Safe"}}}').collections.__proto__.name, 'Safe');
assert.equal(vaultRelativePath('notes\\sub\\a.md'), 'notes/sub/a.md');
assert.throws(() => vaultRelativePath('notes/../../outside.md'), /inside the vault/);
assert.throws(() => vaultRelativePath('C:\\outside.md'), /inside the vault/);
assert.equal(createNoteTitle(createReference({citationKey: 'Smith-2024.a', title: 'A/B'}), '@{{citeKey}}-{{title}}', 'notes'), 'notes/@Smith-2024.a-AB.md');
assert.equal(parseCiteKeyFromNoteName('@Smith-2024.a.md', '@{{citeKey}}.md'), 'Smith-2024.a');
assert.equal(parseCiteKeyFromNoteName('Smith-2024.a_Title.md', '{{citeKey}}_{{title}}.md'), 'Smith-2024.a');
assert.equal(parseCiteKeyFromNoteName('other.txt', '@{{citeKey}}.md'), null);
assert.equal(decodeLegacyEscapes('%u4E2D%20%FF%ZZ'), '中 \u00ff%ZZ');

(async () => {
    const plugin = new Plugin();
    const files = new Map();
    const content = new Map();
    const directories = new Set();
    let binary;
    plugin.settings = {...DEFAULT_SETTINGS, exportPath: 'notes', exportTitle: '@{{citeKey}}', saveManualEdits: 'Overwrite Entire Note'};
    plugin.app = {
        vault: {
            adapter: {exists: async name => files.has(name) || directories.has(name), read: async name => content.get(name), mkdir: async name => directories.add(name), writeBinary: async (_name, bytes) => { binary = bytes; }},
            getAbstractFileByPath: name => files.get(name),
            create: async (name, text) => { const file = new TFile(name); files.set(name, file); content.set(name, text); return file; },
            modify: async (file, text) => content.set(file.path, text),
            process: async (file, transform) => content.set(file.path, transform(content.get(file.path))),
        },
        workspace: {getActiveFile: () => null, getLeavesOfType: () => []},
    };
    plugin.loadData = async () => ({
        lastUpdateDate: '2026-01-01T00:00:00Z',
        imagesCopy: false,
        exportPath: 42,
        libraryViewColumns: ['Title|title'],
        libraryViewColumnWidths: {'title|Title': 385.4, Year: 12, Invalid: 'wide', Negative: -10},
        fieldPropertyMapping: {custom: 'label', ignored: 42},
    });
    await plugin.loadSettings();
    assert.equal(plugin.settings.lastUpdateDate.toISOString(), '2026-01-01T00:00:00.000Z');
    assert.equal(plugin.settings.exportPath, DEFAULT_SETTINGS.exportPath);
    assert.equal(plugin.settings.fieldPropertyMapping.custom, 'label');
    assert.equal(plugin.settings.fieldPropertyMapping.ignored, undefined);
    assert.deepEqual({...plugin.settings.libraryViewColumnWidths}, {Title: 385, Year: 56});
    assert.deepEqual({...DEFAULT_SETTINGS.libraryViewColumnWidths}, {});
    plugin.settings = {...DEFAULT_SETTINGS, exportPath: 'notes', exportTitle: '@{{citeKey}}', saveManualEdits: 'Overwrite Entire Note'};
    data.items[0].itemID = 7;
    const entries = plugin.buildLibraryEntries(data);
    assert.equal(entries[0].notePathShort, 'notes/@Smith-2024.a.md');
    assert.equal(entries[0].collections, 'Child; Parent');
    assert.equal(entries[0].parentCollections, 'Parent');
    await plugin.createNote(data.items[0], data);
    assert.ok(content.get('notes/@Smith-2024.a.md').includes('Title'));
    assert.ok(content.get('notes/@Smith-2024.a.md').includes('**CiteKey**: Smith-2024.a'));
    plugin.settings.templateType = 'Properties';
    await plugin.createNote(data.items[0], data);
    const propsNote = content.get('notes/@Smith-2024.a.md');
    assert.ok(propsNote.startsWith('---\nCategory: Zotero Library\n'));
    assert.ok(propsNote.includes('Citation Key: Smith-2024.a'));
    assert.ok(propsNote.includes('- "[[Child]]"'));
    plugin.settings.templateType = DEFAULT_SETTINGS.templateType;
    await plugin.createNote(data.items[0], data);
    content.set('notes/@Smith-2024.a.md', '- **CiteKey**: {{citekey}}');
    await plugin.createNote(data.items[0], data);
    assert.ok(content.get('notes/@Smith-2024.a.md').includes('**CiteKey**: Smith-2024.a'));
    assert.ok(notices.includes('Imported Smith-2024.a!'));
    assert.ok(directories.has('notes'));
    const existing = files.get('notes/@Smith-2024.a.md');
    await plugin.writeNote(existing.path, 'Updated');
    assert.equal(files.get(existing.path), existing, 'Update existing files through vault.process');
    await assert.rejects(plugin.writeNote(existing.path, 'discard', 'stale'), /changed during import/);
    assert.equal(content.get(existing.path), 'Updated');

    const authors = bundle('src/note-names.ts');
    const editors = ['A', 'B', 'C', 'D'].map(lastName => ({creatorType: 'editor', lastName}));
    for (const key of [authors.createAuthorKey, authors.createAuthorKeyInitials, authors.createAuthorKeyFullName]) {
        assert.equal(key(editors), 'A et al.');
    }
    assert.equal(authors.createAuthorKeyFullName([
        {creatorType: 'author', firstName: 'John', lastName: 'Smith'},
        {creatorType: 'author', name: 'Research Group'},
        {creatorType: 'author', firstName: 'Amy', lastName: 'Wu'},
    ]), 'Smith, John, Research Group and Amy Wu');

    await plugin.writeNote('root.md', 'existing');
    assert.deepEqual([...directories], ['notes'], 'A root file must not create a phantom directory');
    const originalSettings = plugin.settings;
    plugin.settings = {...originalSettings, saveManualEdits: 'Select Section', saveManualEditsStart: 'START', saveManualEditsEnd: 'END'};
    const merge = (old, next) => plugin.compareOldNewNote(old, next, 'A (Group');
    assert.equal(merge('prior START manual END tail', 'new START generated END after'), 'new START manual END after');
    for (const invalid of ['START manual', 'manual END', 'END START']) {
        assert.throws(() => merge(invalid, 'START END'), /markers/);
        assert.throws(() => merge('START END', invalid), /markers/);
    }
    await assert.rejects(plugin.createNote(data.items[0], data), /markers/);
    assert.equal(content.get(existing.path), 'Updated');
    plugin.settings.saveManualEditsEnd = '';
    assert.equal(merge('START manual', 'new START generated'), 'new START manual');

    plugin.settings = {...originalSettings, exportTitle: '{{author}}-{{year}}', lastUpdateDate: new Date(0)};
    const item = key => createReference({...input.items[0], citationKey: key, dateModified: '2025-01-01'});
    const conflict = {items: [item('a'), item('b')], collections: {}};
    plugin.saveSettings = async () => {};
    await assert.rejects(plugin.updateLibraryEntries(conflict), /path conflict/);
    await assert.rejects(plugin.createNote(conflict.items[0], conflict), /path conflict/);
    assert.equal(plugin.settings.lastUpdateDate.getTime(), 0);
    assert.equal(files.has('notes/Smith-2024.md'), false);
    await plugin.writeNote('notes/Smith-2024.md', '---\nCitation Key: someoneElse\n---\n');
    const batch = {items: [item('a')], collections: {}};
    await assert.rejects(plugin.updateLibraryEntries(batch), /belongs to someoneElse/);
    await plugin.writeNote('notes/Smith-2024.md', 'original');
    assert.deepEqual([...await plugin.updateLibraryEntries(batch)], ['a']);
    assert.ok(content.get('notes/Smith-2024.md').includes('Title'));
    plugin.settings = originalSettings;

    const events = {};
    let refreshes = 0;
    plugin.registerEvent = () => {};
    plugin.app.vault.on = (event, callback) => {events[event] = callback;};
    plugin.scheduleLibraryViewRefresh = () => {refreshes++;};
    plugin.registerBibFileWatcher();
    events.rename(new TFile('archive/test.md'), 'notes/test.md');
    events.rename(new TFile('notes/test.md'), 'archive/test.md');
    events.rename(new TFile('notes/new.md'), 'notes/test.md');
    events.modify(new TFile('archive/test.md'));
    assert.equal(refreshes, 3);
    plugin.settings.exportPath = '';
    events.create(new TFile('test.md'));
    assert.equal(refreshes, 4);
    plugin.settings.exportPath = 'notes';

    const local = item('local');
    local.attachments = [{path: 'papers/local.pdf', contentType: 'application/pdf'}];
    const library = {items: [local, item('second')], collections: {}};
    const localPdf = new TFile('papers/local.pdf');
    files.set(localPdf.path, localPdf);
    let openedPdf;
    plugin.openFileReusingLeaf = async file => {openedPdf = file;};
    const entry = plugin.buildLibraryEntries(library).find(row => row.citeKey === 'local');
    assert.equal(entry.pdfLink, '');
    await plugin.openLibraryPdf(entry);
    assert.equal(openedPdf, localPdf);
    delete plugin.openFileReusingLeaf;
    await require('./library-view.cjs')(plugin, ZoteroLibraryView, library);

    plugin.noteElements = [createAnnotationElements({highlightText: 'Previous import'})];
    plugin.keyWordArray = ['old'];
    const empty = await plugin.extractAnnotation(createReference(), 'notes/empty.md');
    assert.equal(empty.noteElements.length, 0, 'Do not reuse annotations from the previous reference');
    assert.equal(empty.extractedKeywords.length, 0);
    await plugin.updateCurrentNote();
    assert.ok(notices.includes('Open a literature note first'));

    plugin.app.vault.create = async () => { throw new Error('Write failed'); };
    const noticeCount = notices.length;
    await assert.rejects(plugin.createNote(createReference({citationKey: 'failure'}), {items: [], collections: {}}), /Write failed/);
    assert.equal(notices.length, noticeCount, 'A failed write must not report successful import');

    const before = requiredModules.length;
    assert.equal(await copyExternalImage(plugin.app, '/Zotero/storage/ABC/image.png', 'images/ABC.png'), false);
    assert.equal(requiredModules.length, before, 'Mobile must never import fs');
    plugin.settings.dataSource = 'zotero-sqlite';
    assert.equal(await plugin.loadBibData(true), undefined, 'Mobile must refuse direct SQLite load cleanly');
    assert.equal(requiredModules.length, before, 'Mobile SQLite guard must never import Node modules');
    plugin.settings.dataSource = 'zotero-local-api';
    mockRequestUrl = async ({ url }) => {
        if (url.includes('/collections')) {
            return { status: 200, headers: { 'Last-Modified-Version': '10' }, text: JSON.stringify([{ key: 'C1', data: { key: 'C1', name: 'API Col', parentCollection: false } }]) };
        }
        return {
            status: 200,
            headers: { 'Last-Modified-Version': '10', 'Total-Results': '1' },
            text: JSON.stringify([{ key: 'K1', version: 10, data: { key: 'K1', itemType: 'journalArticle', title: 'Live API Paper', citationKey: 'api2026', date: '2026', collections: ['C1'], creators: [{ creatorType: 'author', firstName: 'Ada', lastName: 'Lovelace' }], tags: [{ tag: 'api' }] } }]),
        };
    };
    const apiData = await plugin.loadBibData(true);
    assert.equal(apiData.items.length, 1);
    assert.equal(apiData.items[0].citationKey, 'api2026');
    const apiEntries = plugin.buildLibraryEntries(apiData);
    assert.equal(apiEntries[0].collections, 'API Col');
    plugin.settings.dataSource = 'bib-json';

    obsidian.Platform.isDesktop = true;
    obsidian.Platform.isDesktopApp = true;
    await plugin.openLibraryPdf({...entry, pdfPath: 'file:///Users/test/A%20B.pdf'});
    assert.equal(externalPdf, '/Users/test/A B.pdf');
    assert.equal(await copyExternalImage(plugin.app, '/Zotero/storage/ABC/image.png', 'images/ABC.png'), true);
    assert.deepEqual([...new Uint8Array(binary)], [1, 2, 3]);
    obsidian.Platform.isDesktop = false;
    obsidian.Platform.isDesktopApp = false;

    const selection = new ReferenceSuggestModal({}, plugin);
    let finish;
    let opened = false;
    selection.data = data;
    selection.app = {vault: {getAbstractFileByPath: () => existing}, workspace: {getLeaf: () => ({openFile: async () => {opened = true;}})}};
    plugin.createNote = () => new Promise(resolve => { finish = resolve; });
    let selectionTask;
    plugin.runTask = task => { selectionTask = task; };
    selection.onChooseItem(data.items[0]);
    assert.equal(opened, false);
    finish();
    await selectionTask;
    assert.equal(opened, true, 'Open the note after its write finishes');

    let detached = false;
    plugin.app.workspace.detachLeavesOfType = () => { detached = true; };
    plugin.onunload();
    assert.equal(detached, false, 'Unloading must preserve panel placement');
    const leaf = {};
    let leafArgs;
    plugin.findOpenLeafForFile = () => leaf;
    plugin.app.workspace.revealLeaf = async () => {};
    plugin.app.workspace.setActiveLeaf = (...args) => {leafArgs = args;};
    await plugin.openFileReusingLeaf(existing);
    assert.equal(leafArgs.length, 2);
    assert.equal(leafArgs[1].focus, true);

    console.log('Passed: validated libraries, vault imports, failed writes, mobile/desktop image guards, awaited selection, and panel placement.');
})().catch(error => {console.error(error); process.exitCode = 1;});

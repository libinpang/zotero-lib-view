const assert = require('assert/strict');
const esbuild = require('esbuild');
const vm = require('vm');
const result = esbuild.buildSync({entryPoints: ['src/utils.ts'], bundle: true, platform: 'node', format: 'cjs', external: ['obsidian'], write: false});
const sandbox = {exports: {}, module: {exports: {}}, URL, require: name => name === 'obsidian' ? {normalizePath: x => x} : require(name)};
vm.runInNewContext(result.outputFiles[0].text, sandbox);
const {attachmentTemplateFields, replaceAllTemplates, replaceMissingFields} = sandbox.module.exports;
const reference = {file: 'original $& export', attachments: [
  {path: '/Users/me/论文 #1 (draft)?.pdf', title: 'Paper [PDF] $&', itemType: 'attachment', select: 'zotero://select/library/items/ABC'},
  {path: 'C:\\Papers\\a b.pdf', title: 'Windows'},
  {path: '\\\\server\\share\\a.pdf', title: 'Network'},
  {title: 'Web attachment', itemType: 'attachment'},
]};
const original = JSON.stringify(reference);
const fields = attachmentTemplateFields(reference);
const render = (template, values = fields) => replaceAllTemplates(Object.keys(values), template, values);
assert.equal(render('{{file}}'), 'original $& export');
assert.ok(fields.localFile.includes('[Paper \\[PDF\\] $&](file:///Users/me/%E8%AE%BA%E6%96%87%20%231%20%28draft%29%3F.pdf)'));
assert.ok(fields.localFile.includes('(file:///C:/Papers/a%20b.pdf)'));
assert.ok(fields.localFile.includes('(file://server/share/a.pdf)'));
assert.ok(!fields.localFile.includes('Web attachment'));
assert.ok(fields.localFilePathLink.includes('/Users/me/论文 #1 (draft)?.pdf]'));
assert.ok(fields.filePath.includes('zotero://select/library/items/ABC'));
assert.ok(fields.zoteroReaderLink.includes('zotero://open-pdf/library/items/ABC'));
assert.equal(render('{{localFile}}\n{{localFile}}'), fields.localFile + '\n' + fields.localFile);
assert.equal(JSON.stringify(reference), original);
const fallback = attachmentTemplateFields({attachments: [{path: '/a.pdf'}]});
assert.equal(fallback.file, fallback.localFile);
for (const input of [{}, {attachments: []}, {attachments: [{title: 'No local file'}]}]) {
  const empty = attachmentTemplateFields(input);
  const output = render('{{file}}\n{{localFile}}\n{{localFilePathLink}}', empty);
  assert.equal(replaceMissingFields(output, 'Remove (entire row)', ''), '');
}
assert.equal(attachmentTemplateFields({attachments: [{path: 'files/a b.pdf'}]}).localFile, '[a b.pdf](files/a%20b.pdf)');
assert.equal(attachmentTemplateFields({attachments: [{path: '/100%.pdf'}]}).localFile, '[100%.pdf](file:///100%25.pdf)');
console.log('Attachment template regression checks passed.');

// Parse the rendered YAML mapping of string lists strictly (validating indentation, keys, empty lists, and quoted scalars).
function parseYamlStringListMapping(source) {
  const result = {};
  const lines = source.split(/\r?\n/);
  let currentKey = null;
  for (const rawLine of lines) {
    if (rawLine.trim() === '') continue;
    const keyMatch = rawLine.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (keyMatch) {
      currentKey = keyMatch[1];
      const inlineValue = keyMatch[2].trim();
      if (inlineValue === '') {
        result[currentKey] = [];
      } else if (inlineValue === '[]') {
        result[currentKey] = [];
      } else {
        throw new Error(`Unexpected inline YAML value for ${currentKey}: ${inlineValue}`);
      }
      continue;
    }
    if (currentKey === null) throw new Error(`Unexpected YAML line before key: ${rawLine}`);
    const emptyBlockMatch = rawLine.match(/^\s+\[\]\s*$/);
    if (emptyBlockMatch) {
      if (result[currentKey].length !== 0) throw new Error(`Unexpected [] after items for ${currentKey}`);
      continue;
    }
    const itemMatch = rawLine.match(/^\s+-\s+(.*)$/);
    if (!itemMatch) throw new Error(`Invalid YAML list item: ${rawLine}`);
    const scalar = itemMatch[1].trim();
    if (!scalar.startsWith('"') || !scalar.endsWith('"')) {
      throw new Error(`Expected double-quoted YAML scalar: ${scalar}`);
    }
    result[currentKey].push(JSON.parse(scalar));
  }
  return result;
}
const {createZoteroReaderPathLinkYamlList} = sandbox.module.exports;
const readerReference = {attachments: [
  {itemType: 'attachment', title: 'A "quoted" title \\ [PDF]\nnext line', select: 'zotero://select/library/items/ABCD1234'},
  {itemType: 'attachment', title: 'Snapshot', select: 'zotero://select/groups/12345/items/EFGH5678', contentType: 'text/html'},
  {title: 'Already a reader URI', select: 'zotero://open-pdf/library/items/IJKL9012?page=2'},
  {title: 'Duplicate', select: 'zotero://select/library/items/ABCD1234'},
  {itemType: 'note', select: 'zotero://select/library/items/NOTE1234'},
  {title: 'No address'},
  {select: ''}, {select: '   '}, {select: 'not a URL'},
  {select: 'https://example.com/library/items/ABCD1234'},
  {select: 'zotero://select/library/items/'},
  {select: 'zotero://select/library/collections/ABCD1234'},
  {select: 'zotero://select/groups/not-a-number/items/ABCD1234'},
]};
const readerOriginal = JSON.stringify(readerReference);
const readerFields = attachmentTemplateFields(readerReference);
const propertyTemplate = 'readerLinks:\n{{zoteroReaderLinkYamlList}}\ncopy:\n{{zoteroReaderLinkYamlList}}\n';
const output = render(propertyTemplate, readerFields);
const parsed = parseYamlStringListMapping(output);
const expectedURIs = [
  'zotero://open-pdf/library/items/ABCD1234',
  'zotero://open-pdf/groups/12345/items/EFGH5678',
  'zotero://open-pdf/library/items/IJKL9012?page=2',
];
assert.deepEqual(parsed.readerLinks, expectedURIs);
assert.deepEqual(parsed.copy, expectedURIs);
assert.equal(JSON.stringify(readerReference), readerOriginal, 'Do not mutate imported attachments');
assert.ok(!output.includes('quoted'), 'Titles cannot break YAML properties');
assert.ok(!output.includes('{{'));
for (const input of [{}, {attachments: []}, {attachments: [{title: 'No address'}]}]) {
  const fields = attachmentTemplateFields(input);
  const note = render(propertyTemplate, fields);
  assert.deepEqual(parseYamlStringListMapping(note).readerLinks, []);
  for (const mode of ['Leave placeholder', 'Remove (entire row)', 'Replace with custom text']) {
    assert.deepEqual(parseYamlStringListMapping(replaceMissingFields(note, mode, 'NA')).readerLinks, []);
  }
}
const oddURI = 'zotero://open-pdf/library/items/ABCD1234?label="quoted"&path=folder\\file';
const scalarList = createZoteroReaderPathLinkYamlList({attachments: [{select: oddURI}]});
assert.deepEqual(parseYamlStringListMapping('links:\n' + scalarList).links, [new URL(oddURI).href]);
assert.equal(createZoteroReaderPathLinkYamlList({attachments: [{select: 42}, null]}), '  []');
console.log('Reader URI YAML regression checks passed.');

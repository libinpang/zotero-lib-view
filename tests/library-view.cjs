const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Minimal Obsidian DOM for exercising the actual view handlers.
class Element {
    constructor(tag, options = {}) {
        this.tag = tag;
        this.children = [];
        this.style = {};
        this.events = {};
        this.clientWidth = 800;
        Object.assign(this, options);
    }
    createEl(tag, options) {
        const child = new Element(tag, options);
        this.children.push(child);
        child.parent = this;
        return child;
    }
    createDiv(options) { return this.createEl('div', options); }
    createSpan(options) { return this.createEl('span', options); }
    createTHead() { return this.createEl('thead'); }
    createTBody() { return this.createEl('tbody'); }
    insertRow() { return this.createEl('tr'); }
    insertCell() { return this.createEl('td'); }
    addEventListener(name, handler) { this.events[name] = handler; }
    setText(text) { this.text = text; }
    setAttr(name, value) { this[name] = value; }
    removeAttribute(name) { delete this[name]; }
    addClass() {}
    removeClass() {}
    empty() { this.children = []; }
    remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
    contains(node) { return this.children.includes(node); }
    getBoundingClientRect() { return {width: [628, 88, 178][this.parent.children.indexOf(this)]}; }
    all() { return [this, ...this.children.flatMap(child => child.all())]; }
}

module.exports = async (plugin, View, library) => {
    const previous = plugin.settings;
    plugin.settings = {...previous, libraryViewColumns: ['Title', 'Year', 'Actions'], libraryViewColumnWidths: {}};
    plugin.loadBibData = async () => library;
    const view = new View({}, plugin);
    const root = view.contentEl = new Element('root');
    const elements = key => root.all().filter(el => el.tag === key || el.cls === key);
    const widths = () => elements('col').map(el => el.style.width);
    await view.renderLibrary();
    assert.ok(elements('button').some(el => el.text === 'PDF'));
    const handles = elements('zotero-library-col-resizer');
    assert.equal(handles.length, 2);
    handles[1].events.keydown({key: 'ArrowRight', preventDefault() {}, stopPropagation() {}});
    assert.deepEqual(widths(), ['530px', '106px', '164px']);
    const input = elements('input')[0];
    input.value = 'local';
    input.oninput();
    await view.renderLibrary();
    assert.equal(elements('input')[0].value, 'local');
    assert.equal(elements('tbody')[0].children.length, 1);
    assert.deepEqual(widths(), ['530px', '106px', '164px']);

    // Text selection in Library View: links should not drag and should not open while selecting text.
    const css = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
    assert.match(css, /\.view-content\.zotero-lib-view\s*\{[^}]*user-select:\s*text;/);
    assert.match(css, /\.zotero-library-table td a\s*\{[^}]*-webkit-user-drag:\s*none;/);

    const titleLink = elements('a')[0];
    assert.equal(titleLink.attr?.draggable, 'false');
    let openedPdfCount = 0;
    const previousOpenPdf = plugin.openLibraryPdf;
    plugin.openLibraryPdf = async () => { openedPdfCount += 1; };
    let activeSelection = {isCollapsed: false, toString: () => 'Local', containsNode: node => node === titleLink};
    titleLink.ownerDocument = {defaultView: {getSelection: () => activeSelection}};
    titleLink.events.click({preventDefault() {}});
    assert.equal(openedPdfCount, 0, 'Selecting text inside title link should not trigger PDF open');
    activeSelection = {isCollapsed: true, toString: () => '', containsNode: () => false};
    titleLink.events.click({preventDefault() {}});
    assert.equal(openedPdfCount, 1, 'Normal click on title link should open PDF');
    plugin.openLibraryPdf = previousOpenPdf;

    // Filter popover, multi-dimensional filtering, active chips, and preservation across re-render.
    const currentSearchInput = elements('input')[0];
    currentSearchInput.value = '';
    currentSearchInput.oninput();
    const filterButton = elements('zotero-library-filter-button')[0];
    const filterPopover = elements('zotero-library-filter-popover')[0];
    assert.ok(filterButton, 'Filter button should render next to search');
    assert.ok(filterPopover, 'Filter popover should render');
    assert.equal(filterPopover.hidden, true, 'Fallback filter popover starts closed');
    filterButton.events.click({stopPropagation() {}});
    assert.equal(filterPopover.hidden, false, 'Clicking Filter button opens popover');

    const totalRows = elements('tbody')[0].children.length;
    assert.ok(totalRows >= 2, 'Fixture library should have multiple rows before filtering');

    const pdfHasButton = elements('button').find(el => el.attr?.['data-filter-param'] === 'hasPdf' && el.attr?.['data-filter-value'] === 'yes');
    assert.ok(pdfHasButton, 'PDF=Has segmented filter button should exist');
    pdfHasButton.events.click();
    const activeBar = elements('zotero-library-active-filters')[0];
    assert.equal(activeBar.hidden, false, 'Active filter bar should be visible when a filter is active');
    assert.equal(elements('zotero-library-filter-badge')[0].text, '1');
    const filteredRows = elements('tbody')[0].children.length;
    assert.ok(filteredRows < totalRows && filteredRows >= 1, 'PDF=Has should narrow library rows');

    // Filter state persists across re-render
    await view.renderLibrary();
    assert.equal(elements('tbody')[0].children.length, filteredRows, 'Active filters should persist across renderLibrary');
    assert.equal(elements('zotero-library-filter-badge')[0].text, '1');

    // Clicking the active filter chip clears that filter
    const pdfChip = elements('zotero-library-filter-chip')[0];
    assert.ok(pdfChip, 'Active filter chip should render');
    pdfChip.events.click();
    assert.equal(elements('zotero-library-active-filters')[0].hidden, true);
    assert.equal(elements('tbody')[0].children.length, totalRows, 'Clearing chip should restore all rows');

    await view.onClose();
    delete plugin.loadBibData;
    plugin.settings = previous;
};

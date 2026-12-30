const assert = require('node:assert/strict');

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
    await view.onClose();
    delete plugin.loadBibData;
    plugin.settings = previous;
};

import selectionHelpers from './modules/selectionModule.js';
import textActionsModule from './modules/textActionsModule';
import colorPickerModule from './modules/colorPickerModule';
import imageModule from './modules/imageModule';
import linkModule from './modules/linkModule';
import videoModule from './modules/videoModule';
import cleanupModule from './modules/cleanupModule';
import tableModule from './modules/tableModule';

export default function editorPlugin(Alpine) {
    Alpine.data('editor', (id, model, $wire, watchFor = null) => ({
        id,
        model: model,
        wire: $wire,
        watchFor: watchFor,
        get editor() {
            return this.$refs.editor;
        },
        content: null,
        activeDropdown: null,

        // Modules
        action: null,
        color: null,
        link: null,
        image: null,
        video: null,
        selection: null,
        cleanup: null,
        table: null,

        // Stored handler refs for proper cleanup
        _selectionChangeHandler: null,
        _dropdownClickHandler: null,

        // Debounced save to Livewire
        save: Alpine.debounce(function () {
            const html = this.$refs.editor.innerHTML === '<br>' ? null : this.$refs.editor.innerHTML;
            this.$wire.set(this.model, html, false);
        }, 500),

        init() {
            this.content = this.wire.get(this.model);

            this.loadModules();
            this.bindDropdownListeners();

            // Support dynamic model changes like artists.dance that may change to artists.pop
            if (this.watchFor) {
                this.$watch(`$wire.${this.watchFor}`, (value) => {
                    // Split model by dot
                    const parts = this.model.split('.');
                    // Replace the last part with the new value
                    parts[parts.length - 1] = value;
                    // Rebuild model string
                    this.model = parts.join('.');

                    // Update content from Livewire
                    this.content = this.$wire.get(this.model);
                    if (this.editor) this.editor.innerHTML = this.content ?? '';
                    if (this.image) this.image.clearSelection();
                });
            }

            // Listen for selectionchange to track active formatting state.
            // Stored ref so it can be properly removed in destroy().
            this._selectionChangeHandler = () => {
                this.action.updateFormattingState();
                
                // Track last selection inside the editor contenteditable container
                const selection = window.getSelection();
                if (selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    if (this.editor && this.editor.contains(range.commonAncestorContainer)) {
                        if (this.image) {
                            this.image.setLastSelection(range);
                        }
                    }
                }
            };
            document.addEventListener('selectionchange', this._selectionChangeHandler);
        },

        destroy() {
            // Remove selectionchange listener
            if (this._selectionChangeHandler) {
                document.removeEventListener('selectionchange', this._selectionChangeHandler);
                this._selectionChangeHandler = null;
            }

            if (this._dropdownClickHandler) {
                document.removeEventListener('click', this._dropdownClickHandler);
                this._dropdownClickHandler = null;
            }
        },

        loadModules() {
            this.selection = Alpine.reactive(selectionHelpers(this));
            this.color = Alpine.reactive(colorPickerModule(this));
            this.action = Alpine.reactive(textActionsModule(this));
            this.image = Alpine.reactive(imageModule(this));
            this.link = Alpine.reactive(linkModule(this));
            this.video = Alpine.reactive(videoModule(this));
            this.table = Alpine.reactive(tableModule(this));
            this.cleanup = Alpine.reactive(cleanupModule(this));

            if (this.link.init) {
                this.link.init(this.editor, this.$refs.linkBtn);
            }
        },

        bindDropdownListeners() {
            // Close toolbar dropdowns on outside click
            this._dropdownClickHandler = (e) => {
                if (!this.activeDropdown) return;
                const trigger = e.target.closest('[data-dropdown-trigger]');
                const menu = e.target.closest('[data-dropdown-menu]');
                if (!trigger && !menu) {
                    this.activeDropdown = null;
                }
            };

            document.addEventListener('click', this._dropdownClickHandler);
        },

        // Called from Alpine @paste.prevent directive on the contenteditable
        handlePaste(e) {
            const text = (e.clipboardData || window.clipboardData).getData('text/plain');
            document.execCommand('insertText', false, text);
        },
    }));
}

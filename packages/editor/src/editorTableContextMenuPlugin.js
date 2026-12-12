// editorTableContextMenuPlugin.js
// Singleton Alpine data component for the shared table right-click context menu.
// Rendered ONCE per page by <x-form.editor> via @once + x-teleport="body".
// All <x-form.editor> instances dispatch 'editor:open-table-context-menu' and
// 'editor:close-table-context-menu' instead of duplicating menu DOM and document listeners.
export default function editorTableContextMenuPlugin(Alpine) {
    Alpine.data('editorTableContextMenu', () => ({
        ownerEditor: null,
        show: false,
        x: 0,
        y: 0,
        target: null,

        _clickHandler: null,
        _scrollHandler: null,
        _escHandler: null,

        init() {
            window.addEventListener('editor:open-table-context-menu', (e) => {
                const { editor, x, y, target } = e.detail;
                this.ownerEditor = editor;
                this.x = x;
                this.y = y;
                this.target = target;
                this.show = true;
            });

            window.addEventListener('editor:close-table-context-menu', () => {
                this.close();
            });

            this._clickHandler = (e) => {
                if (!this.show) return;
                if (!this.$el.contains(e.target)) {
                    this.close();
                }
            };

            this._scrollHandler = () => {
                if (this.show) this.close();
            };

            this._escHandler = (e) => {
                if (e.key === 'Escape' && this.show) {
                    this.close();
                }
            };

            document.addEventListener('click', this._clickHandler);
            document.addEventListener('scroll', this._scrollHandler, true);
            document.addEventListener('keydown', this._escHandler);
        },

        destroy() {
            if (this._clickHandler) document.removeEventListener('click', this._clickHandler);
            if (this._scrollHandler) document.removeEventListener('scroll', this._scrollHandler, true);
            if (this._escHandler) document.removeEventListener('keydown', this._escHandler);
        },

        close() {
            this.show = false;
        },

        addRow(position = 'below') {
            if (!this.target) return;

            const refRow = this.target.row;
            const parent = refRow.parentNode;
            const colCount = refRow.children.length;

            const tr = document.createElement('tr');
            tr.className = refRow.className || '';
            if (refRow.style.cssText) {
                tr.style.cssText = refRow.style.cssText;
            }

            for (let i = 0; i < colCount; i++) {
                const refCell = refRow.children[i];
                const cell = document.createElement(refCell.tagName.toLowerCase());
                cell.className = refCell.className;
                cell.style.cssText = refCell.style.cssText;
                cell.innerHTML = '';
                tr.appendChild(cell);
            }

            if (position === 'above') {
                parent.insertBefore(tr, refRow);
            } else {
                parent.insertBefore(tr, refRow.nextSibling);
            }

            this.close();
            this.ownerEditor?.save();
        },

        addCol(position = 'right') {
            if (!this.target) return;

            const { table, colIndex } = this.target;

            table.querySelectorAll('tr').forEach((tr) => {
                const cells = Array.from(tr.children);
                const refCell = cells[colIndex];
                if (!refCell) return;

                const cell = document.createElement(refCell.tagName.toLowerCase());
                cell.className = refCell.className;
                cell.style.cssText = refCell.style.cssText;
                cell.innerHTML = '';

                if (position === 'left') {
                    tr.insertBefore(cell, refCell);
                } else {
                    tr.insertBefore(cell, refCell.nextSibling);
                }
            });

            this.close();
            this.ownerEditor?.save();
        },

        deleteRow() {
            if (!this.target) return;

            const { row: tr, table } = this.target;
            tr.remove();

            const tbody = table.querySelector('tbody');
            if (tbody && tbody.querySelectorAll('tr').length === 0) {
                const wrapper = table.closest('div.w-full') || table;
                wrapper.remove();
            }

            this.close();
            this.ownerEditor?.save();
        },

        deleteCol() {
            if (!this.target) return;

            const { table, colIndex } = this.target;

            table.querySelectorAll('tr').forEach((tr) => {
                const cells = Array.from(tr.children);
                if (cells[colIndex]) {
                    cells[colIndex].remove();
                }
            });

            const firstRow = table.querySelector('tr');
            if (!firstRow || firstRow.children.length === 0) {
                const wrapper = table.closest('div.w-full') || table;
                wrapper.remove();
            }

            this.close();
            this.ownerEditor?.save();
        },

        openEditModal() {
            if (!this.target?.table) return;
            const table = this.target.table;
            const editor = this.ownerEditor;
            this.close();
            window.dispatchEvent(new CustomEvent('editor:open-table-modal', {
                detail: { editor, table },
            }));
        },
    }));
}

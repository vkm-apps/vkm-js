// tableModule.js
export default function tableModule(editorModule) {
    return {
        // Dispatch the open-table-modal event to the singleton editorTableModal component.
        // The singleton lives outside the editor (rendered once per page), so all editors
        // share one modal instead of each having their own fixed inset-0 div.
        _openModal(table = null) {
            window.dispatchEvent(new CustomEvent('editor:open-table-modal', {
                detail: { editor: editorModule, table }
            }));
        },

        handleContextMenu(e) {
            // e.target may be a text node when clicking directly on text inside a cell.
            // Text nodes don't have .closest() — normalize to the parent Element first.
            const target = e.target.nodeType === Node.TEXT_NODE
                ? e.target.parentElement
                : e.target;

            if (!target || typeof target.closest !== 'function') return;

            const table = target.closest('table');
            const editorEl = e.currentTarget || editorModule.editor;

            if (!table || !editorEl || !editorEl.contains(table)) {
                // Not inside one of our tables — let the browser handle it normally.
                window.dispatchEvent(new CustomEvent('editor:close-table-context-menu'));
                return;
            }

            e.preventDefault();
            e.stopPropagation();

            const cell = target.closest('td, th');
            if (!cell) return;

            const row = cell.parentNode;
            const tableSection = row.parentNode; // thead or tbody
            const rowsArray = Array.from(tableSection.children);
            const rowIndex = rowsArray.indexOf(row);
            const colIndex = Array.from(row.children).indexOf(cell);

            window.dispatchEvent(new CustomEvent('editor:open-table-context-menu', {
                detail: {
                    editor: editorModule,
                    x: e.clientX,
                    y: e.clientY,
                    target: {
                        table,
                        cell,
                        row,
                        section: tableSection,
                        rowIndex,
                        colIndex,
                    },
                },
            }));
        },

        // Open modal for inserting a brand-new table
        insert() {
            this._openModal(null);
        },
    };
}

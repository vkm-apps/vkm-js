import editor from '../src/editor.js';
import editorTableModal from '../src/editorTableModalPlugin.js';
import editorImageModal from '../src/editorImageModalPlugin.js';
import editorTableContextMenu from '../src/editorTableContextMenuPlugin.js';

(function () {
    function editorBundle(Alpine) {
        Alpine.plugin(editor);
        Alpine.plugin(editorTableModal);
        Alpine.plugin(editorImageModal);
        Alpine.plugin(editorTableContextMenu);
    }

    document.addEventListener('alpine:init', () => {
        Alpine.plugin(editorBundle);
    });
})();

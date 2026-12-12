import editor from './editor.js';
import editorTableModal from './editorTableModalPlugin.js';
import editorImageModal from './editorImageModalPlugin.js';
import editorTableContextMenu from './editorTableContextMenuPlugin.js';

export default function editorBundle(Alpine) {
    Alpine.plugin(editor);
    Alpine.plugin(editorTableModal);
    Alpine.plugin(editorImageModal);
    Alpine.plugin(editorTableContextMenu);
}

import editor from '../src/editor.js';
import editorTableModal from '../src/editorTableModalPlugin.js';
import editorImageModal from '../src/editorImageModalPlugin.js';
import editorTableContextMenu from '../src/editorTableContextMenuPlugin.js';

/**
 * Bundle plugin that registers the per-editor component and the
 * singleton modal/menu components shared across all editors on the page.
 */
export default function editorBundle(Alpine) {
    Alpine.plugin(editor);
    Alpine.plugin(editorTableModal);
    Alpine.plugin(editorImageModal);
    Alpine.plugin(editorTableContextMenu);
}

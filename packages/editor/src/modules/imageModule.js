export default function imageModule(editorModule) {
    // Keep Range outside Alpine.reactive() so native Range methods never throw
    // "Illegal invocation" when accessed through a Proxy.
    let _lastSelection = null;

    return {
        init() {
            this.storeSelection();
        },

        setLastSelection(range) {
            _lastSelection = range ? range.cloneRange() : null;
        },

        clearSelection() {
            _lastSelection = null;
        },

        storeSelection() {
            const selection = window.getSelection();
            if (selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                if (editorModule.editor && editorModule.editor.contains(range.commonAncestorContainer)) {
                    _lastSelection = range.cloneRange();
                }
            }
        },

        getValidSelection() {
            if (
                _lastSelection &&
                editorModule.editor &&
                editorModule.editor.contains(_lastSelection.commonAncestorContainer)
            ) {
                return _lastSelection;
            }
            _lastSelection = null;
            return null;
        },

        openModal(selectedImage = null) {
            window.dispatchEvent(new CustomEvent('editor:open-image-modal', {
                detail: {
                    editor: editorModule,
                    lastSelection: this.getValidSelection(),
                    selectedImage,
                },
            }));
        },

        openImageEditor(event) {
            window.dispatchEvent(new CustomEvent('editor:open-image-modal', {
                detail: {
                    editor: editorModule,
                    lastSelection: this.getValidSelection(),
                    imageData: event.detail,
                },
            }));
        },

        insertFile(url) {
            if (!editorModule.editor) {
                return;
            }

            const input = prompt("Enter a title for the link:", "") || url;

            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.textContent = input;
            link.style.cssText = "color: #007bff; text-decoration: underline; font-weight: bold; transition: color 0.2s ease-in-out;";

            const selection = this.getValidSelection();
            if (selection) {
                selection.insertNode(link);
            } else {
                editorModule.editor.appendChild(link);
            }
            _lastSelection = null;

            editorModule.save();
        },

        handleClick(event) {
            if (event.target.tagName === 'IMG') {
                this.openModal(event.target);
            }
        },

        handleDragStart(event) {
            if (event.target.tagName !== 'IMG') {
                return;
            }

            event.target.classList.add('opacity-50', 'scale-75', 'cursor-grabbing');
        },

        handleDragEnd(event) {
            if (event.target.tagName !== 'IMG') {
                return;
            }

            event.target.classList.remove('opacity-50', 'scale-75', 'cursor-grabbing');
        },
    };
}

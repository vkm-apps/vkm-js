// editorImageModalPlugin.js
// Singleton Alpine data component for the shared image editor modal.
// Rendered ONCE per page by <x-form.editor> via @once + x-teleport="body".
// All <x-form.editor> instances dispatch 'editor:open-image-modal' to communicate
// with this singleton, passing themselves as `editor` so we can call back
// editorModule.save() after DOM mutations.
export default function editorImageModalPlugin(Alpine) {
    // Keep DOM objects (Range, HTMLImageElement) and editor refs outside Alpine's
    // reactive Proxy so native DOM methods like Range.insertNode() never fail.
    let _ownerEditor = null;
    let _lastSelection = null;
    let _selectedImage = null;

    Alpine.data('editorImageModal', () => ({
        showModal: false,
        hasSelectedImage: false,
        src: '',
        alt: '',
        path: '',
        originalWidth: 200,
        originalHeight: 0,
        aspectRatio: 1,
        width: 200,
        height: '',
        opacity: 1,
        borderWidth: 0,
        borderColor: '#000',
        borderRadius: 0,
        float: 'none',
        constraint: true,
        range: 1,
        heightAuto: false,

        init() {
            window.addEventListener('editor:open-image-modal', (e) => {
                const { editor, lastSelection = null, selectedImage = null, imageData = null } = e.detail;
                this.reset();
                _ownerEditor = editor;
                _lastSelection = lastSelection;

                if (selectedImage) {
                    this.loadFromImage(selectedImage);
                } else if (imageData) {
                    this.src = imageData.url || '';
                    this.path = imageData.path || '';

                    if (imageData.width) {
                        this.width = imageData.width;
                    }

                    if (imageData.height) {
                        if (imageData.height === 'auto') {
                            this.heightAuto = true;
                        } else {
                            this.height = imageData.height;
                        }
                    }

                    this.loadImageDimensions();
                }

                this.showModal = true;
            });
        },

        setRange(x) {
            this.range = x;
        },

        loadImageDimensions() {
            if (!this.src) return;

            if (this.width && !this.height) {
                const img = new Image();
                img.onload = () => this.calculateDimensions(img);
                img.src = this.src;
            }
        },

        loadFromImage(image) {
            _selectedImage = image;
            this.hasSelectedImage = true;
            this.src = image.src;
            this.alt = image.alt;

            const computed = getComputedStyle(image);
            this.float = computed.float;
            this.borderWidth = parseFloat(computed.borderWidth) || 0;
            this.borderColor = computed.borderColor;
            this.borderRadius = parseFloat(computed.borderRadius) || 0;
            this.opacity = parseFloat(computed.opacity);
            if (Number.isNaN(this.opacity)) this.opacity = 1;

            this.originalWidth = image.naturalWidth || image.width || 200;
            this.originalHeight = image.naturalHeight || image.height || 0;
            if (this.originalWidth && this.originalHeight) {
                this.aspectRatio = this.originalWidth / this.originalHeight;
            }

            this.width = image.width || this.originalWidth;
            this.height = image.height || (this.aspectRatio ? Math.round(this.width / this.aspectRatio) : '');
            this.heightAuto = image.style.height === 'auto';

            if (this.width && this.height) {
                const currentAspectRatio = this.width / this.height;
                this.constraint = Math.abs(this.aspectRatio - currentAspectRatio) <= 0.01;
            } else {
                this.constraint = true;
            }
        },

        closeModal() {
            this.reset();
            this.showModal = false;
        },

        reset() {
            _ownerEditor = null;
            _lastSelection = null;
            _selectedImage = null;
            this.hasSelectedImage = false;
            this.src = '';
            this.alt = '';
            this.path = '';
            this.originalWidth = 200;
            this.originalHeight = 0;
            this.aspectRatio = 1;
            this.width = 200;
            this.height = '';
            this.opacity = 1;
            this.borderWidth = 0;
            this.borderColor = '#000';
            this.borderRadius = 0;
            this.float = 'none';
            this.constraint = true;
            this.range = 1;
            this.showModal = false;
            this.heightAuto = false;
        },

        calculateDimensions(img) {
            if (!this.originalWidth || !this.originalHeight) {
                this.originalWidth = img.naturalWidth;
                this.originalHeight = img.naturalHeight;
                this.aspectRatio = img.naturalWidth / img.naturalHeight;
            }

            if (!this.width) {
                this.width = this.originalWidth;
            }

            if (!this.height) {
                this.height = Math.round(this.width / this.aspectRatio);
            }
        },

        changeConstraint() {
            this.constraint = !this.constraint;

            if (this.constraint && this.width && this.height) {
                this.aspectRatio = this.width / this.height;
            }
        },

        changeImageDimensions(type, value) {
            value = parseInt(value);

            if (type === 'w') {
                this.width = value;
                if (this.constraint) {
                    this.height = Math.round(this.width / this.aspectRatio);
                }
            } else if (type === 'h') {
                this.height = value;
                this.heightAuto = false;
                if (this.constraint) {
                    this.width = Math.round(this.height * this.aspectRatio);
                }
            }
        },

        setBorderColor(value) {
            this.borderColor = value;
        },

        insertImage() {
            const editor = _ownerEditor;
            const selectedImage = _selectedImage;
            const lastSelection = _lastSelection;

            if (!selectedImage && !editor?.editor) {
                return;
            }

            const img = selectedImage || document.createElement('img');

            img.src = this.src;
            img.alt = this.alt;
            img.style.width = this.width + 'px';
            img.style.height = this.heightAuto ? 'auto' : this.height + 'px';
            img.style.float = this.float;

            if (this.borderWidth) {
                img.style.border = `${this.borderWidth}px solid ${this.borderColor}`;
            }

            if (this.borderRadius) {
                img.style.borderRadius = this.borderRadius + 'px';
            }

            if (this.opacity) {
                img.style.opacity = this.opacity;
            }

            img.style.display = 'inline-block';

            if (!selectedImage) {
                if (lastSelection && editor.editor.contains(lastSelection.commonAncestorContainer)) {
                    lastSelection.insertNode(img);
                } else {
                    editor.editor.appendChild(img);
                }
                editor.image?.clearSelection();
            }

            this.closeModal();
            editor?.save();
        },

        remove() {
            const editor = _ownerEditor;
            _selectedImage?.remove();
            this.closeModal();
            editor?.save();
        },
    }));
}

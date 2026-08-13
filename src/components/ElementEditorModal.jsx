import { useEffect, useMemo, useState } from 'react';
import { FLAT_ICON_OPTIONS, FlatIcon } from '../icons';

const defaultValuesByKind = {
  node: {
    title: '',
    sub: '',
    icon: 'box',
    details: '',
    accentColor: '#00e5ff',
    textColor: '#e2e8f0',
  },
  image: {
    imageData: '',
  },
  group: {
    title: 'New Phase Group',
    w: 320,
    h: 220,
    accentColor: '#00e5ff',
    textColor: '#ffffff',
  },
  note: {
    title: 'Pipeline Rule',
    text: 'Details and notes go here...',
    accentColor: '#ef4444',
    textColor: '#fecdd3',
  },
};

function buildInitialValues(kind, initialValues) {
  const base = defaultValuesByKind[kind] ?? {};
  return {
    ...base,
    ...(initialValues ?? {}),
  };
}

function compressImageToDataUrl(file, maxDimension = 1400, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Selected file is not an image.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Unable to process image.'));
          return;
        }

        context.fillStyle = '#0f1319';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(img, 0, 0, canvas.width, canvas.height);

        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const output = canvas.toDataURL(mimeType, mimeType === 'image/png' ? undefined : quality);
        resolve(output);
      };
      img.onerror = () => reject(new Error('Unable to load selected image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Unable to read selected image.'));
    reader.readAsDataURL(file);
  });
}

export default function ElementEditorModal({ isOpen, kind, mode, initialValues, onClose, onSubmit }) {
  const [form, setForm] = useState(buildInitialValues(kind, initialValues));
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialValues(kind, initialValues));
    }
  }, [isOpen, kind, initialValues]);

  const title = useMemo(() => {
    if (!kind) return 'Edit Item';
    const label = kind.charAt(0).toUpperCase() + kind.slice(1);
    return mode === 'create' ? `Add ${label}` : `Edit ${label}`;
  }, [kind, mode]);

  if (!isOpen || !kind) return null;

  const submitForm = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const imageData = await compressImageToDataUrl(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      setForm((prev) => ({
        ...prev,
        imageData,
        imageName: file.name,
      }));
    } catch (error) {
      window.alert(error.message || 'Unable to upload image.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="modal-overlay active" id="nodeModal">
      <div className="modal" role="dialog" aria-modal="true">
        <h3>{title}</h3>

        <form onSubmit={submitForm} className="modal-form">
          {kind === 'image' && (
            <div className="form-group">
              <label>Upload Image</label>
              <div className="image-upload-box">
                {form.imageData ? (
                  <img className="image-upload-preview" src={form.imageData} alt="Uploaded workflow reference" />
                ) : (
                  <div className="image-upload-placeholder">
                    <FlatIcon name="image" size={20} />
                    <span>{isUploading ? 'Compressing...' : 'No image selected'}</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
              </div>
              {form.imageData && (
                <button
                  type="button"
                  className="btn btn-subtle"
                  onClick={() => setForm((prev) => ({ ...prev, imageData: '', imageName: '' }))}
                >
                  Remove Image
                </button>
              )}
            </div>
          )}

          {kind === 'node' && (
            <>
              <div className="form-group">
                <label>Node Title</label>
                <input
                  type="text"
                  value={form.title || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="e.g. 3D Mesh Generator"
                />
              </div>

              <div className="form-group">
                <label>Subtitle / Engine</label>
                <input
                  type="text"
                  value={form.sub || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, sub: event.target.value }))}
                  placeholder="e.g. Meshy / Trellis"
                />
              </div>

              <div className="form-group">
                <label>Flat Icon</label>
                <select
                  value={form.icon || 'box'}
                  onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value }))}
                >
                  {FLAT_ICON_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group compact">
                  <label>Accent Color</label>
                  <input
                    type="color"
                    value={form.accentColor || '#00e5ff'}
                    onChange={(event) => setForm((prev) => ({ ...prev, accentColor: event.target.value }))}
                  />
                </div>
                <div className="form-group compact">
                  <label>Text Color</label>
                  <input
                    type="color"
                    value={form.textColor || '#e2e8f0'}
                    onChange={(event) => setForm((prev) => ({ ...prev, textColor: event.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Details / Specifications</label>
                <textarea
                  rows="4"
                  value={form.details || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, details: event.target.value }))}
                  placeholder="Additional GDD context or settings..."
                />
              </div>
            </>
          )}

          {kind === 'group' && (
            <>
              <div className="form-group">
                <label>Group Title</label>
                <input
                  type="text"
                  value={form.title || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                />
              </div>

              <div className="form-row">
                <div className="form-group compact">
                  <label>Width</label>
                  <input
                    type="number"
                    min="200"
                    value={Number(form.w || 320)}
                    onChange={(event) => setForm((prev) => ({ ...prev, w: Number(event.target.value) || 320 }))}
                  />
                </div>

                <div className="form-group compact">
                  <label>Height</label>
                  <input
                    type="number"
                    min="120"
                    value={Number(form.h || 220)}
                    onChange={(event) => setForm((prev) => ({ ...prev, h: Number(event.target.value) || 220 }))}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group compact">
                  <label>Accent Color</label>
                  <input
                    type="color"
                    value={form.accentColor || '#00e5ff'}
                    onChange={(event) => setForm((prev) => ({ ...prev, accentColor: event.target.value }))}
                  />
                </div>
                <div className="form-group compact">
                  <label>Text Color</label>
                  <input
                    type="color"
                    value={form.textColor || '#ffffff'}
                    onChange={(event) => setForm((prev) => ({ ...prev, textColor: event.target.value }))}
                  />
                </div>
              </div>
            </>
          )}

          {kind === 'note' && (
            <>
              <div className="form-group">
                <label>Note Title</label>
                <input
                  type="text"
                  value={form.title || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                />
              </div>

              <div className="form-row">
                <div className="form-group compact">
                  <label>Accent Color</label>
                  <input
                    type="color"
                    value={form.accentColor || '#ef4444'}
                    onChange={(event) => setForm((prev) => ({ ...prev, accentColor: event.target.value }))}
                  />
                </div>
                <div className="form-group compact">
                  <label>Text Color</label>
                  <input
                    type="color"
                    value={form.textColor || '#fecdd3'}
                    onChange={(event) => setForm((prev) => ({ ...prev, textColor: event.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Note Content</label>
                <textarea
                  rows="5"
                  value={form.text || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, text: event.target.value }))}
                />
              </div>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isUploading}>
              {mode === 'create' ? 'Create' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

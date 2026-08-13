import { useEffect, useMemo, useState } from 'react';

const defaultValuesByKind = {
  node: {
    title: '',
    sub: '',
    icon: '📦',
    details: '',
  },
  group: {
    title: 'New Phase Group',
    w: 320,
    h: 220,
    color: '#00e5ff',
  },
  note: {
    title: 'Pipeline Rule',
    text: 'Details and notes go here...',
  },
};

function buildInitialValues(kind, initialValues) {
  const base = defaultValuesByKind[kind] ?? {};
  return {
    ...base,
    ...(initialValues ?? {}),
  };
}

export default function ElementEditorModal({ isOpen, kind, mode, initialValues, onClose, onSubmit }) {
  const [form, setForm] = useState(buildInitialValues(kind, initialValues));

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

  return (
    <div className="modal-overlay active" id="nodeModal">
      <div className="modal" role="dialog" aria-modal="true">
        <h3>{title}</h3>

        <form onSubmit={submitForm} className="modal-form">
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
                <label>Icon (Emoji)</label>
                <input
                  type="text"
                  value={form.icon || '📦'}
                  onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value }))}
                />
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

              <div className="form-group">
                <label>Accent Color</label>
                <input
                  type="color"
                  value={form.color || '#00e5ff'}
                  onChange={(event) => setForm((prev) => ({ ...prev, color: event.target.value }))}
                />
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
            <button type="submit" className="btn btn-primary">
              {mode === 'create' ? 'Create' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

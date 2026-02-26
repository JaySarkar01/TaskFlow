import { useState, useEffect, useRef } from 'react'
import { X, Upload, File, Trash2, Loader2, Plus } from 'lucide-react'
import { format } from 'date-fns'

const PRIORITIES = ['low', 'medium', 'high', 'urgent']
const STATUSES = ['pending', 'in_progress', 'completed', 'cancelled']

export default function TaskModal({ task, onClose, onSave, onUploadAttachment, onDeleteAttachment }) {
  const isEditing = !!task?.id
  const [form, setForm] = useState({
    title: '',
    description: '',
    due_date: '',
    priority: 'medium',
    status: 'pending',
  })
  const [attachments, setAttachments] = useState([])
  const [saving, setSaving] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        due_date: task.due_date ? format(new Date(task.due_date), "yyyy-MM-dd'T'HH:mm") : '',
        priority: task.priority || 'medium',
        status: task.status || 'pending',
      })
      setAttachments(task.task_attachments || [])
    }
  }, [task])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
      }
      await onSave(payload)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const handleFile = async (file) => {
    if (!task?.id) return
    const att = await onUploadAttachment(task.id, file)
    if (att) setAttachments(prev => [...prev, att])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleDeleteAtt = async (att) => {
    await onDeleteAttachment(att)
    setAttachments(prev => prev.filter(a => a.id !== att.id))
  }

  const formatBytes = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1048576).toFixed(1)} MB`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-lg h-full bg-bg-secondary border-l border-border flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-text-primary">
            {isEditing ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">
            {/* Title */}
            <div>
              <label className="label">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="What needs to be done?"
                className="input-field font-display text-base"
                required
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="label">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Add details, notes, or context..."
                className="input-field resize-none"
                rows={4}
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="label">Due Date & Time</label>
              <input
                type="datetime-local"
                value={form.due_date}
                onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))}
                className="input-field"
              />
            </div>

            {/* Priority + Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Priority</label>
                <select
                  value={form.priority}
                  onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                  className="input-field"
                >
                  {PRIORITIES.map(p => (
                    <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                  className="input-field"
                >
                  {STATUSES.map(s => (
                    <option key={s} value={s}>
                      {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attachments (only when editing) */}
            {isEditing && (
              <div>
                <label className="label">Attachments</label>
                {/* Drop Zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                  className={`
                    border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all
                    ${dragOver ? 'border-accent-cyan bg-accent-cyan/5' : 'border-border hover:border-border-strong hover:bg-bg-tertiary'}
                  `}
                >
                  <Upload className="w-5 h-5 text-text-muted mx-auto mb-2" />
                  <p className="text-text-secondary text-xs">
                    Drop a file here or <span className="text-accent-cyan">browse</span>
                  </p>
                  <input ref={fileRef} type="file" className="hidden" onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]) }} />
                </div>

                {/* Attachment list */}
                {attachments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {attachments.map(att => (
                      <div key={att.id} className="flex items-center gap-3 bg-bg-tertiary rounded-lg px-3 py-2 group">
                        <File className="w-4 h-4 text-accent-cyan flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <a
                            href={att.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-text-primary text-xs font-medium truncate block hover:text-accent-cyan transition-colors"
                          >
                            {att.file_name}
                          </a>
                          {att.file_size && (
                            <span className="text-text-muted text-xs">{formatBytes(att.file_size)}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAtt(att)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-400/10 hover:text-red-400 rounded text-text-muted transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-bg-secondary border-t border-border px-6 py-4 flex gap-3">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

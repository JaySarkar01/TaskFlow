import { format } from 'date-fns'
import {
  X, Edit2, Trash2, Calendar, Paperclip, Clock,
  AlertCircle, ArrowUpCircle, MinusCircle, ChevronDown,
  CheckCircle2, XCircle, Circle, ExternalLink, File
} from 'lucide-react'

const PRIORITY_CONFIG = {
  low:    { label: 'Low',    color: 'text-cyan-400 bg-cyan-400/10',   icon: MinusCircle },
  medium: { label: 'Medium', color: 'text-amber-400 bg-amber-400/10', icon: ChevronDown },
  high:   { label: 'High',   color: 'text-orange-400 bg-orange-400/10', icon: ArrowUpCircle },
  urgent: { label: 'Urgent', color: 'text-red-400 bg-red-400/10',     icon: AlertCircle },
}
const STATUS_CONFIG = {
  pending:     { label: 'Pending',     color: 'text-slate-400 bg-slate-400/10',  icon: Circle },
  in_progress: { label: 'In Progress', color: 'text-blue-400 bg-blue-400/10',    icon: Clock },
  completed:   { label: 'Completed',   color: 'text-emerald-400 bg-emerald-400/10', icon: CheckCircle2 },
  cancelled:   { label: 'Cancelled',   color: 'text-slate-500 bg-slate-500/10',  icon: XCircle },
}

function formatBytes(b) {
  if (!b) return ''
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b/1024).toFixed(1)} KB`
  return `${(b/1048576).toFixed(1)} MB`
}

export default function TaskDetailPanel({ task, onClose, onEdit, onDelete }) {
  if (!task) return null
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending
  const PIcon = priority.icon, SIcon = status.icon
  const attachments = task.task_attachments || []

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md h-full bg-bg-secondary border-l border-border flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <span className="text-text-secondary text-sm font-display font-medium">Task Details</span>
          <div className="flex items-center gap-2">
            <button onClick={() => onEdit(task)} className="btn-ghost p-1.5 text-text-secondary hover:text-accent-cyan">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => { onDelete(task); onClose() }} className="btn-ghost p-1.5 text-text-secondary hover:text-red-400">
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="btn-ghost p-1.5">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title */}
          <div>
            <h1 className={`font-display font-bold text-xl text-text-primary leading-tight ${task.status === 'completed' ? 'line-through opacity-60' : ''}`}>
              {task.title}
            </h1>
            <p className="text-text-muted text-xs mt-2">
              Created {task.created_at ? format(new Date(task.created_at), 'MMM d, yyyy · h:mm a') : '—'}
            </p>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            <span className={`priority-badge ${priority.color}`}>
              <PIcon className="w-3 h-3" />{priority.label}
            </span>
            <span className={`status-badge ${status.color}`}>
              <SIcon className="w-3 h-3" />{status.label}
            </span>
          </div>

          {/* Due date */}
          {task.due_date && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-bg-tertiary rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="w-4 h-4 text-text-secondary" />
              </div>
              <div>
                <p className="text-text-muted text-xs font-display font-medium uppercase tracking-widest">Due Date</p>
                <p className="text-text-primary text-sm font-medium mt-0.5">
                  {format(new Date(task.due_date), 'EEEE, MMM d yyyy')}
                </p>
                <p className="text-text-secondary text-xs">
                  {format(new Date(task.due_date), 'h:mm a')}
                </p>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="h-px bg-border" />

          {/* Description */}
          <div>
            <p className="label">Description</p>
            {task.description ? (
              <p className="text-text-secondary text-sm leading-relaxed whitespace-pre-wrap">
                {task.description}
              </p>
            ) : (
              <p className="text-text-muted text-sm italic">No description added.</p>
            )}
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div>
              <p className="label flex items-center gap-2">
                <Paperclip className="w-3.5 h-3.5" />
                Attachments ({attachments.length})
              </p>
              <div className="space-y-2">
                {attachments.map(att => (
                  <a
                    key={att.id}
                    href={att.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 bg-bg-tertiary rounded-lg px-3 py-2.5 hover:bg-bg-hover hover:border-border-strong border border-border transition-all group"
                  >
                    <File className="w-4 h-4 text-accent-cyan flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-text-primary text-xs font-medium truncate group-hover:text-accent-cyan transition-colors">
                        {att.file_name}
                      </p>
                      {att.file_size && (
                        <p className="text-text-muted text-xs">{formatBytes(att.file_size)}</p>
                      )}
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Last updated */}
          {task.updated_at && task.updated_at !== task.created_at && (
            <p className="text-text-muted text-xs">
              Last updated {format(new Date(task.updated_at), 'MMM d, yyyy · h:mm a')}
            </p>
          )}
        </div>

        {/* CTA */}
        <div className="border-t border-border p-4">
          <button onClick={() => onEdit(task)} className="btn-primary w-full flex items-center justify-center gap-2">
            <Edit2 className="w-4 h-4" />
            Edit Task
          </button>
        </div>
      </div>
    </div>
  )
}

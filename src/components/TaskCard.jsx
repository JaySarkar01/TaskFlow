import { format, isPast, isToday, isTomorrow } from 'date-fns'
import {
  Calendar, Paperclip, Edit2, Trash2, Clock,
  AlertCircle, ArrowUpCircle, MinusCircle, ChevronDown,
  CheckCircle2, XCircle, Circle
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

function DueDateBadge({ date }) {
  if (!date) return null
  const d = new Date(date)
  const overdue = isPast(d) && !isToday(d)
  const today = isToday(d)
  const tomorrow = isTomorrow(d)

  const label = today ? 'Today' : tomorrow ? 'Tomorrow' : format(d, 'MMM d')
  const cls = overdue ? 'text-red-400 bg-red-400/10' :
              today   ? 'text-amber-400 bg-amber-400/10' :
                        'text-text-secondary bg-bg-hover'

  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>
      <Calendar className="w-3 h-3" />
      {label}
      {overdue && ' · Overdue'}
    </span>
  )
}

export default function TaskCard({ task, onClick, onEdit, onDelete }) {
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending
  const PIcon = priority.icon
  const SIcon = status.icon
  const attachCount = task.task_attachments?.length || 0
  const isCompleted = task.status === 'completed'

  return (
    <div
      onClick={() => onClick(task)}
      className={`
        glass-card p-4 cursor-pointer group
        hover:border-border-strong hover:shadow-card-hover hover:translate-y-[-1px]
        transition-all duration-200
        ${isCompleted ? 'opacity-60 hover:opacity-80' : ''}
      `}
    >
      {/* Priority + Status row */}
      <div className="flex items-center justify-between mb-3">
        <span className={`priority-badge ${priority.color}`}>
          <PIcon className="w-3 h-3" />
          {priority.label}
        </span>
        <span className={`status-badge ${status.color}`}>
          <SIcon className="w-3 h-3" />
          {status.label}
        </span>
      </div>

      {/* Title */}
      <h3 className={`font-display font-semibold text-sm text-text-primary mb-1 line-clamp-2 leading-snug ${isCompleted ? 'line-through' : ''}`}>
        {task.title}
      </h3>

      {/* Description excerpt */}
      {task.description && (
        <p className="text-text-secondary text-xs line-clamp-2 mb-3 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <DueDateBadge date={task.due_date} />
          {attachCount > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-text-muted">
              <Paperclip className="w-3 h-3" />
              {attachCount}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={e => { e.stopPropagation(); onEdit(task) }}
            className="p-1.5 hover:bg-accent-cyan/10 hover:text-accent-cyan rounded-md text-text-muted transition-colors"
            title="Edit task"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(task) }}
            className="p-1.5 hover:bg-red-400/10 hover:text-red-400 rounded-md text-text-muted transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

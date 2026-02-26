import { useState, useEffect, useCallback } from 'react'
import { useUser } from '@insforge/react'
import { insforge } from '../lib/insforge.js'
import { useTasks } from '../hooks/useTasks.js'
import TaskCard from '../components/TaskCard.jsx'
import TaskModal from '../components/TaskModal.jsx'
import TaskDetailPanel from '../components/TaskDetailPanel.jsx'
import {
  CheckSquare, Plus, Search, Filter, LogOut, 
  LayoutDashboard, Clock, CheckCircle2, XCircle,
  ChevronDown, Loader2, ListTodo, SlidersHorizontal,
  Circle, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = [
  { id: '', label: 'All',         icon: ListTodo },
  { id: 'pending', label: 'Pending', icon: Circle },
  { id: 'in_progress', label: 'In Progress', icon: Clock },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
]

const PRIORITY_OPTS = ['', 'low', 'medium', 'high', 'urgent']

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="glass-card p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-text-muted text-xs font-display font-medium uppercase tracking-widest">{label}</p>
        <p className="font-display font-bold text-2xl text-text-primary">{value}</p>
      </div>
    </div>
  )
}

function EmptyState({ filtered }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 bg-bg-card border border-border rounded-2xl flex items-center justify-center mb-4">
        <ListTodo className="w-8 h-8 text-text-muted" />
      </div>
      <h3 className="font-display font-semibold text-text-primary mb-2">
        {filtered ? 'No tasks match your filters' : 'No tasks yet'}
      </h3>
      <p className="text-text-secondary text-sm max-w-xs">
        {filtered ? 'Try adjusting your search or filters.' : 'Create your first task to get started.'}
      </p>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useUser()
  const { tasks, loading, fetchTasks, createTask, updateTask, deleteTask, uploadAttachment, deleteAttachment } = useTasks()
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [activeTab, setActiveTab] = useState('')
  const [modalMode, setModalMode] = useState(null) // null | 'create' | task object
  const [detailTask, setDetailTask] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [showFilters, setShowFilters] = useState(false)

  const doFetch = useCallback(() => {
    fetchTasks({ search, priority: priorityFilter, status: activeTab })
  }, [fetchTasks, search, priorityFilter, activeTab])

  useEffect(() => { doFetch() }, [doFetch])

  // Debounced search
  useEffect(() => {
    const t = setTimeout(doFetch, 300)
    return () => clearTimeout(t)
  }, [search])

  const handleLogout = async () => {
    await insforge.auth.signOut()
  }

  const handleSaveTask = async (payload) => {
    if (modalMode && typeof modalMode === 'object' && modalMode.id) {
      await updateTask(modalMode.id, payload)
    } else {
      await createTask(payload)
    }
    doFetch()
  }

  const handleDeleteTask = async (task) => {
    setDeleteConfirm(task)
  }

  const confirmDelete = async () => {
    if (!deleteConfirm) return
    const ok = await deleteTask(deleteConfirm.id, deleteConfirm.task_attachments || [])
    if (ok) {
      setDeleteConfirm(null)
      doFetch()
    }
  }

  // Stats from all tasks (regardless of filters)
  const stats = {
    total:       tasks.length,
    pending:     tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed:   tasks.filter(t => t.status === 'completed').length,
  }

  const isFiltered = !!(search || priorityFilter || activeTab)

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* ─── Sidebar ─── */}
      <aside className="w-60 bg-bg-secondary border-r border-border flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
          <div className="w-8 h-8 bg-accent-cyan rounded-lg flex items-center justify-center shadow-glow-sm">
            <CheckSquare className="w-4.5 h-4.5 text-bg-primary" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-base text-text-primary tracking-tight">TaskFlow</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          <div className="px-3 py-2 flex items-center gap-2.5 text-accent-cyan bg-accent-cyan/10 rounded-lg cursor-default">
            <LayoutDashboard className="w-4 h-4" />
            <span className="text-sm font-display font-semibold">Dashboard</span>
          </div>
        </nav>

        {/* User */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-accent-cyan to-accent-teal rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-bg-primary font-display font-bold text-xs">
                {(user?.profile?.name || user?.email || 'U')[0].toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-text-primary text-xs font-display font-semibold truncate">
                {user?.profile?.name || 'User'}
              </p>
              <p className="text-text-muted text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full flex items-center gap-2 px-3 py-2 text-text-secondary hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all text-xs font-display font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-bg-secondary border-b border-border px-6 py-4 flex items-center gap-4">
          <div>
            <h1 className="font-display font-bold text-xl text-text-primary">My Tasks</h1>
            <p className="text-text-muted text-xs">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex-1" />
          {/* Search */}
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 py-2 text-sm w-full"
            />
          </div>
          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-ghost flex items-center gap-1.5 text-sm ${showFilters ? 'text-accent-cyan' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {priorityFilter && <span className="w-1.5 h-1.5 bg-accent-cyan rounded-full" />}
          </button>
          {/* New task */}
          <button
            onClick={() => setModalMode('create')}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </header>

        {/* Filter bar */}
        {showFilters && (
          <div className="bg-bg-secondary border-b border-border px-6 py-3 flex items-center gap-4 animate-slide-in-up">
            <span className="text-text-secondary text-xs font-display font-medium uppercase tracking-widest">Priority</span>
            <div className="flex gap-2">
              {PRIORITY_OPTS.map(p => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`
                    px-3 py-1 rounded-full text-xs font-display font-semibold transition-all
                    ${priorityFilter === p
                      ? 'bg-accent-cyan text-bg-primary'
                      : 'bg-bg-tertiary text-text-secondary hover:text-text-primary hover:bg-bg-hover'}
                  `}
                >
                  {p === '' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {/* Stats */}
          <div className="px-6 pt-6 pb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={ListTodo}     label="Total"       value={stats.total}       color="bg-bg-tertiary text-text-secondary" />
            <StatCard icon={Circle}       label="Pending"     value={stats.pending}     color="bg-slate-400/10 text-slate-400" />
            <StatCard icon={Clock}        label="In Progress" value={stats.in_progress} color="bg-blue-400/10 text-blue-400" />
            <StatCard icon={CheckCircle2} label="Completed"   value={stats.completed}   color="bg-emerald-400/10 text-emerald-400" />
          </div>

          {/* Tabs */}
          <div className="px-6 pb-4 flex gap-1 border-b border-border">
            {TABS.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-display font-medium transition-all
                    ${activeTab === tab.id
                      ? 'bg-accent-cyan/10 text-accent-cyan'
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'}
                  `}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Task Grid */}
          <div className="p-6">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-card p-4 space-y-3">
                    <div className="flex justify-between"><div className="skeleton w-16 h-5" /><div className="skeleton w-20 h-5" /></div>
                    <div className="skeleton w-full h-4" />
                    <div className="skeleton w-3/4 h-4" />
                    <div className="skeleton w-24 h-4 mt-2" />
                  </div>
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <EmptyState filtered={isFiltered} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {tasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={setDetailTask}
                    onEdit={t => setModalMode(t)}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ─── Task Modal (create / edit) ─── */}
      {modalMode !== null && (
        <TaskModal
          task={modalMode === 'create' ? null : modalMode}
          onClose={() => setModalMode(null)}
          onSave={handleSaveTask}
          onUploadAttachment={uploadAttachment}
          onDeleteAttachment={deleteAttachment}
        />
      )}

      {/* ─── Task Detail Panel ─── */}
      {detailTask && !modalMode && (
        <TaskDetailPanel
          task={tasks.find(t => t.id === detailTask.id) || detailTask}
          onClose={() => setDetailTask(null)}
          onEdit={t => { setDetailTask(null); setModalMode(t) }}
          onDelete={handleDeleteTask}
        />
      )}

      {/* ─── Delete Confirm Dialog ─── */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative z-10 glass-card p-6 w-full max-w-sm animate-slide-in-up">
            <div className="w-10 h-10 bg-red-400/10 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-5 h-5 text-red-400" />
            </div>
            <h3 className="font-display font-bold text-text-primary mb-2">Delete Task?</h3>
            <p className="text-text-secondary text-sm mb-6">
              "<span className="text-text-primary">{deleteConfirm.title}</span>" will be permanently deleted along with all attachments.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-ghost flex-1">Cancel</button>
              <button onClick={confirmDelete} className="btn-danger flex-1 bg-red-500/10 rounded-lg font-display font-semibold text-red-400">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

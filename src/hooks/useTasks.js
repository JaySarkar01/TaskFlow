import { useState, useCallback } from 'react'
import { useUser } from '@insforge/react'
import { insforge } from '../lib/insforge.js'
import toast from 'react-hot-toast'

export function useTasks() {
  const { user } = useUser()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchTasks = useCallback(async ({ search = '', priority = '', status = '' } = {}) => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      let query = insforge.database
        .from('tasks')
        .select('*, task_attachments(id, file_url, file_key, file_name, file_size)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (search) query = query.ilike('title', `%${search}%`)
      if (priority) query = query.eq('priority', priority)
      if (status) query = query.eq('status', status)

      const { data, error: err } = await query
      if (err) { setError(err.message); return }
      setTasks(data || [])
    } finally {
      setLoading(false)
    }
  }, [user])

  const createTask = useCallback(async (taskData) => {
    if (!user) return null
    const { data, error: err } = await insforge.database
      .from('tasks')
      .insert([{ ...taskData, user_id: user.id }])
      .select()
    if (err) { toast.error('Failed to create task'); return null }
    toast.success('Task created!')
    return data?.[0]
  }, [user])

  const updateTask = useCallback(async (id, taskData) => {
    const { data, error: err } = await insforge.database
      .from('tasks')
      .update({ ...taskData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
    if (err) { toast.error('Failed to update task'); return null }
    toast.success('Task updated!')
    return data?.[0]
  }, [])

  const deleteTask = useCallback(async (id, attachments = []) => {
    // Remove attachments from storage first
    for (const att of attachments) {
      await insforge.storage.from('task-attachments').remove(att.file_key)
    }
    const { error: err } = await insforge.database
      .from('tasks')
      .delete()
      .eq('id', id)
    if (err) { toast.error('Failed to delete task'); return false }
    toast.success('Task deleted')
    return true
  }, [])

  const uploadAttachment = useCallback(async (taskId, file) => {
    if (!user) return null
    const toastId = toast.loading(`Uploading ${file.name}...`)
    try {
      const { data: storageData, error: storageErr } = await insforge.storage
        .from('task-attachments')
        .uploadAuto(file)
      if (storageErr) { toast.error('Upload failed', { id: toastId }); return null }

      const { data, error: dbErr } = await insforge.database
        .from('task_attachments')
        .insert([{
          task_id: taskId,
          user_id: user.id,
          file_url: storageData.url,
          file_key: storageData.key,
          file_name: file.name,
          file_size: file.size,
        }])
        .select()
      if (dbErr) { toast.error('Failed to save attachment', { id: toastId }); return null }
      toast.success('Attachment uploaded!', { id: toastId })
      return data?.[0]
    } catch (e) {
      toast.error('Upload failed', { id: toastId })
      return null
    }
  }, [user])

  const deleteAttachment = useCallback(async (attachment) => {
    await insforge.storage.from('task-attachments').remove(attachment.file_key)
    await insforge.database
      .from('task_attachments')
      .delete()
      .eq('id', attachment.id)
    toast.success('Attachment removed')
  }, [])

  return {
    tasks, loading, error,
    fetchTasks, createTask, updateTask, deleteTask,
    uploadAttachment, deleteAttachment,
    setTasks,
  }
}

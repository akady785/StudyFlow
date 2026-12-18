import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

// TaskDetailsPage ('/tasks/:id'): dynamic route showing full details & actions for one task
function TaskDetailsPage({ tasks, onToggleTask, onEditTask, onDeleteTask }) {
  const { id } = useParams()
  const navigate = useNavigate()

  const task = tasks.find((item) => String(item.id) === String(id))

  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task ? task.title : '')
  const [editSubject, setEditSubject] = useState(task ? task.subject : '')
  const [editPriority, setEditPriority] = useState(
    task ? task.priority : 'Medium'
  )
  const [editError, setEditError] = useState('')

  // Clean fallback if an invalid or deleted task ID is visited
  if (!task) {
    return (
      <main className="page-stack">
        <section className="card not-found-card">
          <h1 className="page-heading">Task Not Found</h1>
          <p className="page-subtitle" style={{ marginBottom: '18px' }}>
            We couldn&apos;t find a study task with ID &ldquo;{id}&rdquo;. It may have been deleted.
          </p>
          <Link to="/" className="btn btn-primary">
            &larr; Back to Dashboard
          </Link>
        </section>
      </main>
    )
  }

  function handleStartEdit() {
    setEditTitle(task.title)
    setEditSubject(task.subject)
    setEditPriority(task.priority)
    setEditError('')
    setIsEditing(true)
  }

  function handleSaveEdit(e) {
    e.preventDefault()
    const trimmedTitle = editTitle.trim()
    if (!trimmedTitle) {
      setEditError('Task title cannot be empty.')
      return
    }

    onEditTask(task.id, {
      title: trimmedTitle,
      subject: editSubject.trim() || 'General',
      priority: editPriority,
    })
    setIsEditing(false)
    setEditError('')
  }

  function handleDeleteAndGoBack() {
    onDeleteTask(task.id)
    navigate('/')
  }

  function handleFocusOnTask() {
    navigate('/timer', { state: { taskId: task.id } })
  }

  return (
    <main className="page-stack">
      <div className="back-nav">
        <Link to="/" className="back-link">
          &larr; Back to Dashboard
        </Link>
      </div>

      <section className="card details-card">
        {isEditing ? (
          <form className="task-form" onSubmit={handleSaveEdit}>
            <h1 className="card-title">Edit Task Details</h1>

            <div className="form-group">
              <label className="form-label" htmlFor="detail-edit-title">
                Task Title
              </label>
              <input
                id="detail-edit-title"
                type="text"
                className="form-input"
                value={editTitle}
                onChange={(e) => {
                  setEditTitle(e.target.value)
                  if (editError) setEditError('')
                }}
              />
              {editError && <span className="form-error">{editError}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="detail-edit-subject">
                  Subject
                </label>
                <input
                  id="detail-edit-subject"
                  type="text"
                  className="form-input"
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="detail-edit-priority">
                  Priority
                </label>
                <select
                  id="detail-edit-priority"
                  className="form-select"
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div className="details-actions">
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="details-badges">
              <span className="subject-tag">{task.subject}</span>
              <span
                className={`priority-badge priority-${task.priority.toLowerCase()}`}
              >
                {task.priority} Priority
              </span>
              <span
                className={`status-pill ${task.completed ? 'status-done' : 'status-active'}`}
              >
                {task.completed ? 'Completed' : 'In Progress'}
              </span>
            </div>

            <h1
              className={`details-title ${task.completed ? 'completed-text' : ''}`}
            >
              {task.title}
            </h1>

            <p className="details-meta">Task ID: #{task.id}</p>

            <div className="details-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onToggleTask(task.id)}
              >
                {task.completed ? 'Mark as Active' : 'Mark as Completed'}
              </button>

              {!task.completed && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleFocusOnTask}
                >
                  Start Focus Session
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleStartEdit}
              >
                Edit Task
              </button>

              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDeleteAndGoBack}
              >
                Delete Task
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default TaskDetailsPage

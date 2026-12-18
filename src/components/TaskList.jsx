import { useState } from 'react'
import { Link } from 'react-router-dom'

// TaskList component: displays tasks with search, filter, toggle done, inline edit, and delete
// Receives `tasks`, `onToggleTask`, `onEditTask`, and `onDeleteTask` as props from App.jsx

function TaskList({ tasks, onToggleTask, onEditTask, onDeleteTask }) {
  const [filter, setFilter] = useState('all') // 'all' | 'active' | 'completed'
  const [searchQuery, setSearchQuery] = useState('')

  // Inline edit state: tracks which task is being edited and its temporary form values
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editSubject, setEditSubject] = useState('')
  const [editPriority, setEditPriority] = useState('Medium')
  const [editError, setEditError] = useState('')

  // Open inline edit mode for a specific task
  function startEditing(task) {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditSubject(task.subject)
    setEditPriority(task.priority)
    setEditError('')
  }

  // Exit inline edit mode without saving changes
  function cancelEditing() {
    setEditingId(null)
    setEditError('')
  }

  // Validate and save edited task fields up to App.jsx
  function saveEditing(e, taskId) {
    e.preventDefault()

    const trimmedTitle = editTitle.trim()
    if (!trimmedTitle) {
      setEditError('Task title cannot be empty.')
      return
    }

    onEditTask(taskId, {
      title: trimmedTitle,
      subject: editSubject.trim() || 'General',
      priority: editPriority,
    })

    setEditingId(null)
    setEditError('')
  }

  // Filter tasks by both status (All/Active/Completed) and search query (title or subject)
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      filter === 'all' ||
      (filter === 'active' && !task.completed) ||
      (filter === 'completed' && task.completed)

    const query = searchQuery.trim().toLowerCase()
    const matchesSearch =
      query === '' ||
      task.title.toLowerCase().includes(query) ||
      task.subject.toLowerCase().includes(query)

    return matchesStatus && matchesSearch
  })

  return (
    <section className="card task-list-card" aria-label="Study task list">
      <div className="task-list-header">
        <h2 className="card-title" style={{ marginBottom: 0 }}>
          My Study Tasks
        </h2>
        <span className="task-count-badge">
          {filteredTasks.length} shown
        </span>
      </div>

      {/* Search bar and status filter buttons */}
      <div className="task-controls">
        <input
          type="text"
          className="search-input"
          placeholder="Search by task title or subject..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="filter-buttons">
          <button
            type="button"
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            type="button"
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Task list or friendly empty state */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          {tasks.length === 0
            ? 'No study tasks yet. Add your first task on the left!'
            : 'No tasks match your current filter or search.'}
        </div>
      ) : (
        <ul className="tasks-ul">
          {filteredTasks.map((task) => {
            const isEditing = editingId === task.id

            return (
              <li
                key={task.id}
                className={`task-item ${task.completed && !isEditing ? 'completed' : ''}`}
              >
                {isEditing ? (
                  /* Inline Edit Form */
                  <form
                    className="task-edit-form"
                    onSubmit={(e) => saveEditing(e, task.id)}
                  >
                    <input
                      type="text"
                      className="form-input"
                      value={editTitle}
                      onChange={(e) => {
                        setEditTitle(e.target.value)
                        if (editError) setEditError('')
                      }}
                      placeholder="Task title"
                      aria-label="Edit task title"
                    />
                    {editError && (
                      <span className="form-error">{editError}</span>
                    )}

                    <div className="task-edit-row">
                      <input
                        type="text"
                        className="form-input"
                        value={editSubject}
                        onChange={(e) => setEditSubject(e.target.value)}
                        placeholder="Subject"
                        aria-label="Edit task subject"
                      />

                      <select
                        className="form-select"
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                        aria-label="Edit task priority"
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>

                    <div className="task-edit-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={cancelEditing}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Normal Task Display */
                  <>
                    <div className="task-left">
                      <input
                        type="checkbox"
                        className="task-checkbox"
                        checked={task.completed}
                        onChange={() => onToggleTask(task.id)}
                        aria-label={`Mark "${task.title}" as completed`}
                      />

                      <div className="task-info">
                        <Link
                          to={`/tasks/${task.id}`}
                          className="task-title task-title-link"
                        >
                          {task.title}
                        </Link>
                        <div className="task-meta">
                          <span className="subject-tag">{task.subject}</span>
                          <span
                            className={`priority-badge priority-${task.priority.toLowerCase()}`}
                          >
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => startEditing(task)}
                        aria-label={`Edit "${task.title}"`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete "${task.title}"`}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default TaskList

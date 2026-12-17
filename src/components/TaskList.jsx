import { useState } from 'react'

// TaskList component: displays tasks with search, status filter, toggle done, and delete
// Receives `tasks`, `onToggleTask`, and `onDeleteTask` as props from App.jsx

function TaskList({ tasks, onToggleTask, onDeleteTask }) {
  const [filter, setFilter] = useState('all') // 'all' | 'active' | 'completed'
  const [searchQuery, setSearchQuery] = useState('')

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
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              className={`task-item ${task.completed ? 'completed' : ''}`}
            >
              <div className="task-left">
                <input
                  type="checkbox"
                  className="task-checkbox"
                  checked={task.completed}
                  onChange={() => onToggleTask(task.id)}
                  aria-label={`Mark "${task.title}" as completed`}
                />

                <div className="task-info">
                  <span className="task-title">{task.title}</span>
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

              <button
                type="button"
                className="delete-btn"
                onClick={() => onDeleteTask(task.id)}
                aria-label={`Delete "${task.title}"`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default TaskList

import { useState } from 'react'

// TaskForm component: controlled form to add a new study task
// Receives `onAddTask` (function) as a prop from App.jsx

function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    // Prevent the browser from reloading the page on form submit
    e.preventDefault()

    const trimmedTitle = title.trim()
    const trimmedSubject = subject.trim()

    // Basic validation: title is required
    if (!trimmedTitle) {
      setError('Please enter a task title.')
      return
    }

    // Build the new task object and send it up to App.jsx
    const newTask = {
      id: Date.now(),
      title: trimmedTitle,
      subject: trimmedSubject || 'General',
      priority: priority,
      completed: false,
    }

    onAddTask(newTask)

    // Clear the form after adding the task
    setTitle('')
    setSubject('')
    setPriority('Medium')
    setError('')
  }

  return (
    <section className="card" aria-label="Add a new study task">
      <h2 className="card-title">Add Study Task</h2>

      <form className="task-form" onSubmit={handleSubmit}>
        {/* Task Title */}
        <div className="form-group">
          <label className="form-label" htmlFor="task-title">
            Task Title
          </label>
          <input
            id="task-title"
            type="text"
            className="form-input"
            placeholder="e.g. Finish Chapter 4 exercises"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
          />
          {error && <span className="form-error">{error}</span>}
        </div>

        {/* Subject & Priority side-by-side */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="task-subject">
              Subject
            </label>
            <input
              id="task-subject"
              type="text"
              className="form-input"
              placeholder="e.g. Algorithms"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-priority">
              Priority
            </label>
            <select
              id="task-priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-full">
          + Add Task
        </button>
      </form>
    </section>
  )
}

export default TaskForm

import { useState, useEffect } from 'react'
import './App.css'
import Header from './components/Header'
import StatsCards from './components/StatsCards'
import PomodoroTimer from './components/PomodoroTimer'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'

// Keys used to save and load data from the browser's localStorage
const TASKS_STORAGE_KEY = 'studyflow-tasks'
const THEME_STORAGE_KEY = 'studyflow-theme'

function App() {
  // Load saved tasks from localStorage on first render (lazy initialization)
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY)
      return savedTasks ? JSON.parse(savedTasks) : []
    } catch {
      return []
    }
  })

  // Load saved theme preference from localStorage on first render
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
  })

  // Save tasks to localStorage whenever the `tasks` array changes
  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  // Save theme preference to localStorage whenever `darkMode` changes
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light')
  }, [darkMode])

  // Add a new task at the top of the list (immutable update)
  function handleAddTask(newTask) {
    setTasks((prevTasks) => [newTask, ...prevTasks])
  }

  // Toggle a task's completed status by its id (immutable update)
  function handleToggleTask(taskId) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    )
  }

  // Delete a task by its id (immutable update)
  function handleDeleteTask(taskId) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId))
  }

  // Switch between Dark Mode and Light Mode
  function handleToggleTheme() {
    setDarkMode((prevMode) => !prevMode)
  }

  return (
    <div className="app" data-theme={darkMode ? 'dark' : 'light'}>
      <div className="container">
        <Header darkMode={darkMode} onToggleTheme={handleToggleTheme} />

        <StatsCards tasks={tasks} />

        <main className="main-grid">
          <div className="sidebar">
            <PomodoroTimer />
            <TaskForm onAddTask={handleAddTask} />
          </div>

          <TaskList
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
          />
        </main>
      </div>
    </div>
  )
}

export default App

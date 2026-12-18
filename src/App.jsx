import { useState, useEffect } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar'
import DashboardPage from './pages/DashboardPage'
import FocusPage from './pages/FocusPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SettingsPage from './pages/SettingsPage'
import TaskDetailsPage from './pages/TaskDetailsPage'

// Keys used to save and load data from the browser's localStorage
const TASKS_STORAGE_KEY = 'studyflow-tasks'
const SESSIONS_STORAGE_KEY = 'studyflow-sessions'
const THEME_STORAGE_KEY = 'studyflow-theme'
const TIMER_DEFAULTS_KEY = 'studyflow-timer-defaults'

const DEFAULT_TIMER_PREFS = { focus: 50, break: 10 }

function App() {
  // 1. Tasks state (persisted in localStorage)
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY)
      return savedTasks ? JSON.parse(savedTasks) : []
    } catch {
      return []
    }
  })

  // 2. Completed Pomodoro focus sessions (persisted in localStorage)
  const [sessions, setSessions] = useState(() => {
    try {
      const savedSessions = localStorage.getItem(SESSIONS_STORAGE_KEY)
      return savedSessions ? JSON.parse(savedSessions) : []
    } catch {
      return []
    }
  })

  // 3. Dark/Light theme state (persisted in localStorage)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
  })

  // 4. Default Pomodoro durations (persisted in localStorage)
  const [timerDefaults, setTimerDefaults] = useState(() => {
    try {
      const savedDefaults = localStorage.getItem(TIMER_DEFAULTS_KEY)
      return savedDefaults ? JSON.parse(savedDefaults) : DEFAULT_TIMER_PREFS
    } catch {
      return DEFAULT_TIMER_PREFS
    }
  })

  // Sync each state slice to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions))
  }, [sessions])

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem(TIMER_DEFAULTS_KEY, JSON.stringify(timerDefaults))
  }, [timerDefaults])

  // CREATE: Add a new task at the top of the list
  function handleAddTask(newTask) {
    setTasks((prevTasks) => [newTask, ...prevTasks])
  }

  // UPDATE (Status): Toggle a task's completed status by its id
  function handleToggleTask(taskId) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    )
  }

  // UPDATE (Details): Edit a task's title, subject, and priority by its id
  function handleEditTask(taskId, updatedFields) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, ...updatedFields } : task
      )
    )
  }

  // DELETE: Remove a task by its id
  function handleDeleteTask(taskId) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId))
  }

  // Log a completed Pomodoro focus session
  function handleCompleteSession(newSession) {
    setSessions((prevSessions) => [newSession, ...prevSessions])
  }

  // Switch between Dark Mode and Light Mode
  function handleToggleTheme() {
    setDarkMode((prevMode) => !prevMode)
  }

  // Update default Focus & Break durations from Settings
  function handleUpdateTimerDefaults(newDefaults) {
    setTimerDefaults(newDefaults)
  }

  // Remove only completed tasks (used in Settings)
  function handleClearCompleted() {
    setTasks((prevTasks) => prevTasks.filter((task) => !task.completed))
  }

  // Reset all StudyFlow data back to a clean slate (used in Settings)
  function handleResetAllData() {
    setTasks([])
    setSessions([])
    setTimerDefaults(DEFAULT_TIMER_PREFS)
  }

  return (
    <div className="app" data-theme={darkMode ? 'dark' : 'light'}>
      <div className="container">
        {/* Shared Navigation Bar across all pages */}
        <Navbar darkMode={darkMode} onToggleTheme={handleToggleTheme} />

        {/* Page Content via React Router */}
        <div className="page-content">
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  tasks={tasks}
                  timerDefaults={timerDefaults}
                  onAddTask={handleAddTask}
                  onToggleTask={handleToggleTask}
                  onEditTask={handleEditTask}
                  onDeleteTask={handleDeleteTask}
                  onCompleteSession={handleCompleteSession}
                />
              }
            />

            <Route
              path="/timer"
              element={
                <FocusPage
                  tasks={tasks}
                  sessions={sessions}
                  timerDefaults={timerDefaults}
                  onCompleteSession={handleCompleteSession}
                />
              }
            />

            <Route
              path="/analytics"
              element={<AnalyticsPage tasks={tasks} sessions={sessions} />}
            />

            <Route
              path="/settings"
              element={
                <SettingsPage
                  darkMode={darkMode}
                  onToggleTheme={handleToggleTheme}
                  timerDefaults={timerDefaults}
                  onUpdateTimerDefaults={handleUpdateTimerDefaults}
                  tasks={tasks}
                  onClearCompleted={handleClearCompleted}
                  onResetAllData={handleResetAllData}
                />
              }
            />

            <Route
              path="/tasks/:id"
              element={
                <TaskDetailsPage
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  onEditTask={handleEditTask}
                  onDeleteTask={handleDeleteTask}
                />
              }
            />

            {/* Fallback 404 route */}
            <Route
              path="*"
              element={
                <main className="page-stack">
                  <section className="card not-found-card">
                    <h1 className="page-heading">404 — Page Not Found</h1>
                    <p
                      className="page-subtitle"
                      style={{ marginBottom: '18px' }}
                    >
                      The page you are looking for does not exist in StudyFlow.
                    </p>
                    <Link to="/" className="btn btn-primary">
                      &larr; Back to Dashboard
                    </Link>
                  </section>
                </main>
              }
            />
          </Routes>
        </div>

        {/* Shared Semantic Footer with dynamic current year */}
        <footer className="footer">
          <p>
            &copy; {new Date().getFullYear()} StudyFlow — Made by Ahmed Elkady.
            All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App

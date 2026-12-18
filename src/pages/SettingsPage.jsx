import { useState } from 'react'

const MIN_MINUTES = 1
const MAX_MINUTES = 120

// Helper: clamp input string into 1–120 minutes, falling back if empty
function normalizeMinutes(rawInput, fallback) {
  if (rawInput.trim() === '') return fallback
  const parsed = parseInt(rawInput, 10)
  if (Number.isNaN(parsed)) return fallback
  return Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, parsed))
}

// SettingsPage ('/settings'): theme, timer defaults, data management, and about card
function SettingsPage({
  darkMode,
  onToggleTheme,
  timerDefaults,
  onUpdateTimerDefaults,
  tasks,
  onClearCompleted,
  onResetAllData,
}) {
  const [focusInput, setFocusInput] = useState(String(timerDefaults.focus))
  const [breakInput, setBreakInput] = useState(String(timerDefaults.break))
  const [savedMessage, setSavedMessage] = useState('')

  // Safe onChange: allow '' and '0' while typing; cap > 120 immediately
  function handleFocusChange(e) {
    const rawValue = e.target.value
    if (!/^\d*$/.test(rawValue)) return
    setSavedMessage('')

    if (rawValue === '') {
      setFocusInput('')
      return
    }

    const parsed = parseInt(rawValue, 10)
    if (parsed > MAX_MINUTES) {
      setFocusInput(String(MAX_MINUTES))
      return
    }

    setFocusInput(rawValue)
  }

  function handleFocusBlur() {
    const validFocus = normalizeMinutes(focusInput, timerDefaults.focus)
    setFocusInput(String(validFocus))
  }

  function handleBreakChange(e) {
    const rawValue = e.target.value
    if (!/^\d*$/.test(rawValue)) return
    setSavedMessage('')

    if (rawValue === '') {
      setBreakInput('')
      return
    }

    const parsed = parseInt(rawValue, 10)
    if (parsed > MAX_MINUTES) {
      setBreakInput(String(MAX_MINUTES))
      return
    }

    setBreakInput(rawValue)
  }

  function handleBreakBlur() {
    const validBreak = normalizeMinutes(breakInput, timerDefaults.break)
    setBreakInput(String(validBreak))
  }

  function handleSaveDefaults(e) {
    e.preventDefault()
    const validFocus = normalizeMinutes(focusInput, timerDefaults.focus)
    const validBreak = normalizeMinutes(breakInput, timerDefaults.break)

    setFocusInput(String(validFocus))
    setBreakInput(String(validBreak))
    onUpdateTimerDefaults({ focus: validFocus, break: validBreak })
    setSavedMessage('Timer defaults saved!')
  }

  // Export all tasks as a downloadable JSON file
  function handleExportJson() {
    const jsonData = JSON.stringify(tasks, null, 2)
    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'studyflow-tasks.json'
    link.click()

    URL.revokeObjectURL(url)
  }

  function handleClearCompletedClick() {
    const completedCount = tasks.filter((t) => t.completed).length
    if (completedCount === 0) return

    const confirmed = window.confirm(
      `Clear ${completedCount} completed task(s)? This cannot be undone.`
    )
    if (confirmed) {
      onClearCompleted()
    }
  }

  function handleResetAllClick() {
    const confirmed = window.confirm(
      'Reset ALL StudyFlow data (tasks, focus sessions, and timer defaults)? This cannot be undone.'
    )
    if (confirmed) {
      onResetAllData()
      setFocusInput('50')
      setBreakInput('10')
      setSavedMessage('')
    }
  }

  const completedCount = tasks.filter((t) => t.completed).length

  return (
    <main className="page-stack">
      <div className="page-intro">
        <h1 className="page-heading">Settings</h1>
        <p className="page-subtitle">
          Customize your StudyFlow appearance, default Pomodoro durations, and local data.
        </p>
      </div>

      <div className="settings-grid">
        {/* Appearance / Theme */}
        <section className="card">
          <h2 className="card-title">Appearance</h2>
          <div className="setting-row">
            <div>
              <p className="setting-name">Color Theme</p>
              <p className="setting-desc">
                Switch between Midnight Blue Dark Mode and Clean Light Mode.
              </p>
            </div>
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
            >
              <span>{darkMode ? '☀️' : '🌙'}</span>
              <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </section>

        {/* Default Timer Preferences */}
        <section className="card">
          <h2 className="card-title">Default Pomodoro Durations</h2>
          <form className="task-form" onSubmit={handleSaveDefaults}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="default-focus-input">
                  Focus (1–120 min)
                </label>
                <input
                  id="default-focus-input"
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  value={focusInput}
                  onChange={handleFocusChange}
                  onBlur={handleFocusBlur}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="default-break-input">
                  Break (1–120 min)
                </label>
                <input
                  id="default-break-input"
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  value={breakInput}
                  onChange={handleBreakChange}
                  onBlur={handleBreakBlur}
                />
              </div>
            </div>

            <div className="settings-form-footer">
              <button type="submit" className="btn btn-primary">
                Save Defaults
              </button>
              {savedMessage && (
                <span className="save-feedback">{savedMessage}</span>
              )}
            </div>
          </form>
        </section>

        {/* Data Management */}
        <section className="card">
          <h2 className="card-title">Data Management</h2>
          <p className="setting-desc" style={{ marginBottom: '14px' }}>
            All your tasks and focus sessions are stored locally in your browser&apos;s{' '}
            <code>localStorage</code>.
          </p>

          <div className="data-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearCompletedClick}
              disabled={completedCount === 0}
            >
              Clear Completed Tasks ({completedCount})
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleExportJson}
            >
              Export Tasks as JSON
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleResetAllClick}
            >
              Reset All Data
            </button>
          </div>
        </section>

        {/* About StudyFlow */}
        <section className="card">
          <h2 className="card-title">About StudyFlow</h2>
          <p className="setting-desc" style={{ marginBottom: '14px' }}>
            StudyFlow is a clean, distraction-free student study task manager and Pomodoro
            timer built for graduation oral defense — focused on simplicity, speed, and
            zero external UI bloat.
          </p>
          <div className="tech-badges">
            <span className="tech-badge">React</span>
            <span className="tech-badge">Vite</span>
            <span className="tech-badge">React Router</span>
            <span className="tech-badge">localStorage</span>
            <span className="tech-badge">CSS3</span>
          </div>
        </section>
      </div>
    </main>
  )
}

export default SettingsPage

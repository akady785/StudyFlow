import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

// Safe bounds for custom timer minutes
const MIN_MINUTES = 1
const MAX_MINUTES = 120

// Quick presets shown in the full Focus Room view
const TIMER_PRESETS = [
  { label: '50 / 10', focus: 50, breakTime: 10 },
  { label: '25 / 5', focus: 25, breakTime: 5 },
  { label: '90 / 20', focus: 90, breakTime: 20 },
]

// Helper: normalize a raw input string into a valid integer between 1 and 120
// If left empty or invalid, falls back to the previous valid minutes
function normalizeMinutes(rawInput, fallbackMinutes) {
  if (rawInput.trim() === '') return fallbackMinutes

  const parsed = parseInt(rawInput, 10)
  if (Number.isNaN(parsed)) return fallbackMinutes

  return Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, parsed))
}

// PomodoroTimer component: supports both 'compact' (Dashboard) and 'full' (Focus Room) variants
function PomodoroTimer({
  defaultFocusMinutes = 50,
  defaultBreakMinutes = 10,
  variant = 'compact',
  tasks = [],
  initialTaskId = '',
  onCompleteSession,
}) {
  const [focusMinutes, setFocusMinutes] = useState(defaultFocusMinutes)
  const [breakMinutes, setBreakMinutes] = useState(defaultBreakMinutes)

  // Separate string states for the inputs so users can freely clear/type digits
  const [focusInput, setFocusInput] = useState(String(defaultFocusMinutes))
  const [breakInput, setBreakInput] = useState(String(defaultBreakMinutes))

  const [mode, setMode] = useState('focus') // 'focus' or 'break'
  const [secondsLeft, setSecondsLeft] = useState(defaultFocusMinutes * 60)
  const [isRunning, setIsRunning] = useState(false)

  // Selected task ID when linking a focus session in Focus Room mode
  const [selectedTaskId, setSelectedTaskId] = useState(
    initialTaskId ? String(initialTaskId) : ''
  )

  // Sync only when the user updates default preferences in Settings
  useEffect(() => {
    setFocusMinutes(defaultFocusMinutes)
    setBreakMinutes(defaultBreakMinutes)
    setFocusInput(String(defaultFocusMinutes))
    setBreakInput(String(defaultBreakMinutes))
    setIsRunning(false)
    setSecondsLeft(
      (mode === 'focus' ? defaultFocusMinutes : defaultBreakMinutes) * 60
    )
    // Intentionally depends only on settings defaults, never on typing states
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultFocusMinutes, defaultBreakMinutes])

  // Helper to get the full duration (in seconds) for a given mode
  function getModeSeconds(
    targetMode,
    customFocus = focusMinutes,
    customBreak = breakMinutes
  ) {
    return (targetMode === 'focus' ? customFocus : customBreak) * 60
  }

  // Countdown effect: runs every 1 second while `isRunning` is true
  useEffect(() => {
    if (!isRunning) return

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)

    // Cleanup: clear the interval when paused or when component unmounts
    return () => clearInterval(intervalId)
  }, [isRunning])

  // Automatically stop when timer hits 00:00 and log completed Focus sessions
  useEffect(() => {
    if (secondsLeft === 0 && isRunning) {
      setIsRunning(false)

      if (mode === 'focus' && typeof onCompleteSession === 'function') {
        const linkedTask = tasks.find(
          (task) => String(task.id) === String(selectedTaskId)
        )
        onCompleteSession({
          id: Date.now(),
          duration: focusMinutes,
          taskTitle: linkedTask ? linkedTask.title : 'General Focus Session',
          completedAt: new Date().toISOString(),
        })
      }
    }
  }, [secondsLeft, isRunning, mode, focusMinutes, tasks, selectedTaskId, onCompleteSession])

  // Switch between Focus and Break modes
  function handleModeChange(newMode) {
    setMode(newMode)
    setIsRunning(false)
    setSecondsLeft(getModeSeconds(newMode))
  }

  // Apply a quick preset (e.g., 50/10, 25/5, 90/20)
  function handlePresetClick(presetFocus, presetBreak) {
    setIsRunning(false)
    setFocusMinutes(presetFocus)
    setBreakMinutes(presetBreak)
    setFocusInput(String(presetFocus))
    setBreakInput(String(presetBreak))
    setSecondsLeft((mode === 'focus' ? presetFocus : presetBreak) * 60)
  }

  // Focus input onChange: allow '' and '0' while typing; cap > 120; never snap < 1 to '1'
  function handleFocusMinutesChange(e) {
    const rawValue = e.target.value

    // Allow only empty string or digits (blocks '-', 'e', '.')
    if (!/^\d*$/.test(rawValue)) return

    if (rawValue === '') {
      setFocusInput('')
      return
    }

    const parsed = parseInt(rawValue, 10)

    // Cap values above 120 immediately
    if (parsed > MAX_MINUTES) {
      setFocusInput(String(MAX_MINUTES))
      setFocusMinutes(MAX_MINUTES)
      if (!isRunning && mode === 'focus') {
        setSecondsLeft(MAX_MINUTES * 60)
      }
      return
    }

    // Update string state freely (including '0' while typing)
    setFocusInput(rawValue)

    // Only update minutes & timer display when value is a valid integer 1–120
    if (parsed >= MIN_MINUTES) {
      setFocusMinutes(parsed)
      if (!isRunning && mode === 'focus') {
        setSecondsLeft(parsed * 60)
      }
    }
  }

  // Focus input onBlur: clamp/restore valid duration when leaving the field
  function handleFocusMinutesBlur() {
    const validMinutes = normalizeMinutes(focusInput, focusMinutes)
    setFocusMinutes(validMinutes)
    setFocusInput(String(validMinutes))

    if (!isRunning && mode === 'focus') {
      setSecondsLeft(validMinutes * 60)
    }
  }

  // Break input onChange: allow '' and '0' while typing; cap > 120; never snap < 1 to '1'
  function handleBreakMinutesChange(e) {
    const rawValue = e.target.value

    // Allow only empty string or digits (blocks '-', 'e', '.')
    if (!/^\d*$/.test(rawValue)) return

    if (rawValue === '') {
      setBreakInput('')
      return
    }

    const parsed = parseInt(rawValue, 10)

    // Cap values above 120 immediately
    if (parsed > MAX_MINUTES) {
      setBreakInput(String(MAX_MINUTES))
      setBreakMinutes(MAX_MINUTES)
      if (!isRunning && mode === 'break') {
        setSecondsLeft(MAX_MINUTES * 60)
      }
      return
    }

    // Update string state freely (including '0' while typing)
    setBreakInput(rawValue)

    // Only update minutes & timer display when value is a valid integer 1–120
    if (parsed >= MIN_MINUTES) {
      setBreakMinutes(parsed)
      if (!isRunning && mode === 'break') {
        setSecondsLeft(parsed * 60)
      }
    }
  }

  // Break input onBlur: clamp/restore valid duration when leaving the field
  function handleBreakMinutesBlur() {
    const validMinutes = normalizeMinutes(breakInput, breakMinutes)
    setBreakMinutes(validMinutes)
    setBreakInput(String(validMinutes))

    if (!isRunning && mode === 'break') {
      setSecondsLeft(validMinutes * 60)
    }
  }

  // Start the timer: first sanitize both inputs so empty/'0' values are cleanly clamped
  function handleStart() {
    const validFocus = normalizeMinutes(focusInput, focusMinutes)
    const validBreak = normalizeMinutes(breakInput, breakMinutes)

    setFocusMinutes(validFocus)
    setFocusInput(String(validFocus))
    setBreakMinutes(validBreak)
    setBreakInput(String(validBreak))

    if (secondsLeft === 0) {
      setSecondsLeft(getModeSeconds(mode, validFocus, validBreak))
    }

    setIsRunning(true)
  }

  // Pause the timer
  function handlePause() {
    setIsRunning(false)
  }

  // Reset the timer to the full duration of the current mode
  function handleReset() {
    const validFocus = normalizeMinutes(focusInput, focusMinutes)
    const validBreak = normalizeMinutes(breakInput, breakMinutes)

    setFocusMinutes(validFocus)
    setFocusInput(String(validFocus))
    setBreakMinutes(validBreak)
    setBreakInput(String(validBreak))

    setIsRunning(false)
    setSecondsLeft(getModeSeconds(mode, validFocus, validBreak))
  }

  // Active (not yet completed) tasks for the Focus Room task selector
  const activeTasks = tasks.filter((task) => !task.completed)

  // Format seconds into MM:SS (e.g., 50:00, 09:45)
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  // Friendly status text below the clock
  let statusText = 'Ready to start?'
  if (secondsLeft === 0) {
    statusText =
      mode === 'focus'
        ? `Focus session complete! Take a ${breakMinutes}-minute break.`
        : 'Break is over! Ready to focus again?'
  } else if (isRunning) {
    statusText =
      mode === 'focus' ? 'Stay focused on your task...' : 'Relax and recharge...'
  }

  const isFull = variant === 'full'

  return (
    <section
      className={`card pomodoro-card ${isFull ? 'pomodoro-full' : ''}`}
      aria-label="Pomodoro Timer"
    >
      <div className="pomodoro-header">
        <h2 className="card-title" style={{ marginBottom: 0 }}>
          {isFull ? 'Deep Focus Timer' : 'Pomodoro Timer'}
        </h2>
        {!isFull && (
          <Link to="/timer" className="focus-room-link">
            Open Focus Room &rarr;
          </Link>
        )}
      </div>

      {/* Quick Presets (shown in Focus Room) */}
      {isFull && (
        <div className="preset-row" aria-label="Timer presets">
          {TIMER_PRESETS.map((preset) => {
            const isActivePreset =
              focusMinutes === preset.focus && breakMinutes === preset.breakTime
            return (
              <button
                key={preset.label}
                type="button"
                className={`preset-btn ${isActivePreset ? 'active' : ''}`}
                onClick={() => handlePresetClick(preset.focus, preset.breakTime)}
                disabled={isRunning}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Mode Switcher: Focus vs Break */}
      <div className="mode-tabs">
        <button
          type="button"
          className={`mode-tab ${mode === 'focus' ? 'active' : ''}`}
          onClick={() => handleModeChange('focus')}
        >
          Focus ({focusMinutes}m)
        </button>
        <button
          type="button"
          className={`mode-tab ${mode === 'break' ? 'active' : ''}`}
          onClick={() => handleModeChange('break')}
        >
          Break ({breakMinutes}m)
        </button>
      </div>

      {/* Countdown Clock */}
      <div className={`timer-display ${isFull ? 'timer-display-lg' : ''}`}>
        {minutes}:{seconds}
      </div>

      <p className="timer-status">{statusText}</p>

      {/* Link to an Active Task (Focus Room only) */}
      {isFull && (
        <div className="focus-task-picker">
          <label className="form-label" htmlFor="focus-task-select">
            Link this focus session to an active task
          </label>
          <select
            id="focus-task-select"
            className="form-select"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            disabled={isRunning}
          >
            <option value="">General Focus Session (No specific task)</option>
            {activeTasks.map((task) => (
              <option key={task.id} value={String(task.id)}>
                {task.title} ({task.subject})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Start, Pause, Reset Controls */}
      <div className="timer-controls">
        {!isRunning ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
          >
            Start
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handlePause}
          >
            Pause
          </button>
        )}

        <button
          type="button"
          className="btn btn-danger"
          onClick={handleReset}
        >
          Reset
        </button>
      </div>

      {/* Custom Timer Duration Inputs (type="text" + inputMode="numeric" avoids browser type="number" quirks) */}
      <div className="custom-timer-settings">
        <div className="custom-time-field">
          <label className="form-label" htmlFor={`custom-focus-min-${variant}`}>
            Focus (min)
          </label>
          <input
            id={`custom-focus-min-${variant}`}
            type="text"
            inputMode="numeric"
            className="custom-time-input"
            value={focusInput}
            onChange={handleFocusMinutesChange}
            onBlur={handleFocusMinutesBlur}
            disabled={isRunning}
          />
        </div>

        <div className="custom-time-field">
          <label className="form-label" htmlFor={`custom-break-min-${variant}`}>
            Break (min)
          </label>
          <input
            id={`custom-break-min-${variant}`}
            type="text"
            inputMode="numeric"
            className="custom-time-input"
            value={breakInput}
            onChange={handleBreakMinutesChange}
            onBlur={handleBreakMinutesBlur}
            disabled={isRunning}
          />
        </div>
      </div>
    </section>
  )
}

export default PomodoroTimer

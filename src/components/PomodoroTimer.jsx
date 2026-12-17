import { useState, useEffect } from 'react'

// Default durations (in minutes)
const DEFAULT_FOCUS_MINUTES = 50
const DEFAULT_BREAK_MINUTES = 10
const MIN_MINUTES = 1
const MAX_MINUTES = 120

// Helper: normalize a raw input string into a valid integer between 1 and 120
// If left empty or invalid, falls back to the previous valid minutes
function normalizeMinutes(rawInput, fallbackMinutes) {
  if (rawInput.trim() === '') return fallbackMinutes

  const parsed = parseInt(rawInput, 10)
  if (Number.isNaN(parsed)) return fallbackMinutes

  return Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, parsed))
}

// PomodoroTimer component: customizable Focus (default 50m) / Break (default 10m) timer
function PomodoroTimer() {
  const [focusMinutes, setFocusMinutes] = useState(DEFAULT_FOCUS_MINUTES)
  const [breakMinutes, setBreakMinutes] = useState(DEFAULT_BREAK_MINUTES)

  // Separate string states for the inputs so users can freely clear/type digits
  const [focusInput, setFocusInput] = useState(String(DEFAULT_FOCUS_MINUTES))
  const [breakInput, setBreakInput] = useState(String(DEFAULT_BREAK_MINUTES))

  const [mode, setMode] = useState('focus') // 'focus' or 'break'
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_FOCUS_MINUTES * 60)
  const [isRunning, setIsRunning] = useState(false)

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

  // Automatically stop the timer when it reaches 00:00
  useEffect(() => {
    if (secondsLeft === 0 && isRunning) {
      setIsRunning(false)
    }
  }, [secondsLeft, isRunning])

  // Switch between Focus and Break modes
  function handleModeChange(newMode) {
    setMode(newMode)
    setIsRunning(false)
    setSecondsLeft(getModeSeconds(newMode))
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

  return (
    <section className="card pomodoro-card" aria-label="Pomodoro Timer">
      <h2 className="card-title">Pomodoro Timer</h2>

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
      <div className="timer-display">
        {minutes}:{seconds}
      </div>

      <p className="timer-status">{statusText}</p>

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
          <label className="form-label" htmlFor="custom-focus-min">
            Focus (min)
          </label>
          <input
            id="custom-focus-min"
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
          <label className="form-label" htmlFor="custom-break-min">
            Break (min)
          </label>
          <input
            id="custom-break-min"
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

import { useState, useEffect } from 'react'

// Default durations (in minutes)
const DEFAULT_FOCUS_MINUTES = 50
const DEFAULT_BREAK_MINUTES = 10
const MIN_MINUTES = 1
const MAX_MINUTES = 120

// PomodoroTimer component: customizable Focus (default 50m) / Break (default 10m) timer
function PomodoroTimer() {
  const [focusMinutes, setFocusMinutes] = useState(DEFAULT_FOCUS_MINUTES)
  const [breakMinutes, setBreakMinutes] = useState(DEFAULT_BREAK_MINUTES)
  const [focusInput, setFocusInput] = useState(String(DEFAULT_FOCUS_MINUTES))
  const [breakInput, setBreakInput] = useState(String(DEFAULT_BREAK_MINUTES))
  const [mode, setMode] = useState('focus') // 'focus' or 'break'
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_FOCUS_MINUTES * 60)
  const [isRunning, setIsRunning] = useState(false)

  // Helper to get the full duration (in seconds) for a given mode
  function getModeSeconds(targetMode, customFocus = focusMinutes, customBreak = breakMinutes) {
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

  // Allow empty input while typing/deleting; only update timer when value is 1–120
  function handleFocusMinutesChange(e) {
    const rawValue = e.target.value

    if (rawValue === '') {
      setFocusInput('')
      return
    }

    const parsed = Number(rawValue)
    if (Number.isNaN(parsed)) return

    // Cap values above 120 immediately
    if (parsed > MAX_MINUTES) {
      setFocusInput(String(MAX_MINUTES))
      setFocusMinutes(MAX_MINUTES)
      if (!isRunning && mode === 'focus') {
        setSecondsLeft(MAX_MINUTES * 60)
      }
      return
    }

    setFocusInput(rawValue)

    if (parsed >= MIN_MINUTES) {
      setFocusMinutes(parsed)
      if (!isRunning && mode === 'focus') {
        setSecondsLeft(parsed * 60)
      }
    }
  }

  // Clamp Focus input when the user leaves the field
  function handleFocusMinutesBlur() {
    const parsed = Number(focusInput)
    const safeMinutes =
      focusInput === '' || Number.isNaN(parsed)
        ? focusMinutes
        : Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, parsed))

    setFocusMinutes(safeMinutes)
    setFocusInput(String(safeMinutes))

    if (!isRunning && mode === 'focus') {
      setSecondsLeft(safeMinutes * 60)
    }
  }

  // Allow empty input while typing/deleting; only update timer when value is 1–120
  function handleBreakMinutesChange(e) {
    const rawValue = e.target.value

    if (rawValue === '') {
      setBreakInput('')
      return
    }

    const parsed = Number(rawValue)
    if (Number.isNaN(parsed)) return

    // Cap values above 120 immediately
    if (parsed > MAX_MINUTES) {
      setBreakInput(String(MAX_MINUTES))
      setBreakMinutes(MAX_MINUTES)
      if (!isRunning && mode === 'break') {
        setSecondsLeft(MAX_MINUTES * 60)
      }
      return
    }

    setBreakInput(rawValue)

    if (parsed >= MIN_MINUTES) {
      setBreakMinutes(parsed)
      if (!isRunning && mode === 'break') {
        setSecondsLeft(parsed * 60)
      }
    }
  }

  // Clamp Break input when the user leaves the field
  function handleBreakMinutesBlur() {
    const parsed = Number(breakInput)
    const safeMinutes =
      breakInput === '' || Number.isNaN(parsed)
        ? breakMinutes
        : Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, parsed))

    setBreakMinutes(safeMinutes)
    setBreakInput(String(safeMinutes))

    if (!isRunning && mode === 'break') {
      setSecondsLeft(safeMinutes * 60)
    }
  }

  // Start the timer (if it already hit 00:00, restart the current mode)
  function handleStart() {
    if (secondsLeft === 0) {
      setSecondsLeft(getModeSeconds(mode))
    }
    setIsRunning(true)
  }

  // Pause the timer
  function handlePause() {
    setIsRunning(false)
  }

  // Reset the timer to the full duration of the current mode
  function handleReset() {
    setIsRunning(false)
    setSecondsLeft(getModeSeconds(mode))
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

      {/* Custom Timer Duration Inputs (disabled while running to prevent mid-countdown jumps) */}
      <div className="custom-timer-settings">
        <div className="custom-time-field">
          <label className="form-label" htmlFor="custom-focus-min">
            Focus (min)
          </label>
          <input
            id="custom-focus-min"
            type="number"
            min={MIN_MINUTES}
            max={MAX_MINUTES}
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
            type="number"
            min={MIN_MINUTES}
            max={MAX_MINUTES}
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

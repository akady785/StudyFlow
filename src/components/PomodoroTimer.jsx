import { useState, useEffect } from 'react'

// Timer durations in seconds
const FOCUS_SECONDS = 25 * 60 // 25 minutes
const BREAK_SECONDS = 5 * 60 // 5 minutes

// PomodoroTimer component: 25m Focus / 5m Break countdown timer
function PomodoroTimer() {
  const [mode, setMode] = useState('focus') // 'focus' or 'break'
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS)
  const [isRunning, setIsRunning] = useState(false)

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

  // Switch between Focus (25m) and Break (5m)
  function handleModeChange(newMode) {
    setMode(newMode)
    setIsRunning(false)
    setSecondsLeft(newMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
  }

  // Start the timer (if it already hit 00:00, restart the current mode)
  function handleStart() {
    if (secondsLeft === 0) {
      setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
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
    setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
  }

  // Format seconds into MM:SS (e.g., 25:00, 04:09)
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  // Friendly status text below the clock
  let statusText = 'Ready to start?'
  if (secondsLeft === 0) {
    statusText =
      mode === 'focus'
        ? 'Focus session complete! Take a 5-minute break.'
        : 'Break is over! Ready to focus again?'
  } else if (isRunning) {
    statusText =
      mode === 'focus' ? 'Stay focused on your task...' : 'Relax and recharge...'
  }

  return (
    <section className="card pomodoro-card" aria-label="Pomodoro Timer">
      <h2 className="card-title">Pomodoro Timer</h2>

      {/* Mode Switcher: Focus (25m) vs Break (5m) */}
      <div className="mode-tabs">
        <button
          type="button"
          className={`mode-tab ${mode === 'focus' ? 'active' : ''}`}
          onClick={() => handleModeChange('focus')}
        >
          Focus (25m)
        </button>
        <button
          type="button"
          className={`mode-tab ${mode === 'break' ? 'active' : ''}`}
          onClick={() => handleModeChange('break')}
        >
          Break (5m)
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
    </section>
  )
}

export default PomodoroTimer

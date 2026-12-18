import { useLocation } from 'react-router-dom'
import PomodoroTimer from '../components/PomodoroTimer'

// Helper: format an ISO date string into a clean readable date & time
function formatSessionDate(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

// FocusPage ('/timer'): distraction-free Pomodoro Focus Room with presets, task linking & session log
function FocusPage({ tasks, sessions, timerDefaults, onCompleteSession }) {
  const location = useLocation()
  // Optional task ID passed from TaskDetailsPage ("Start Focus Session")
  const initialTaskId = location.state?.taskId || ''

  return (
    <main className="page-stack focus-page">
      <div className="page-intro">
        <h1 className="page-heading">Focus Room</h1>
        <p className="page-subtitle">
          Pick a preset or custom duration, link an active task, and track every completed focus session.
        </p>
      </div>

      {/* Full-width Pomodoro Timer */}
      <PomodoroTimer
        variant="full"
        defaultFocusMinutes={timerDefaults.focus}
        defaultBreakMinutes={timerDefaults.break}
        tasks={tasks}
        initialTaskId={initialTaskId}
        onCompleteSession={onCompleteSession}
      />

      {/* Recent Completed Focus Sessions */}
      <section className="card" aria-label="Recent focus sessions">
        <div className="task-list-header">
          <h2 className="card-title" style={{ marginBottom: 0 }}>
            Recent Sessions
          </h2>
          <span className="task-count-badge">{sessions.length} total</span>
        </div>

        {sessions.length === 0 ? (
          <div className="empty-state">
            No completed focus sessions yet. Finish a focus timer to log your first session!
          </div>
        ) : (
          <ul className="sessions-list">
            {sessions.slice(0, 10).map((session) => (
              <li key={session.id} className="session-item">
                <div className="session-info">
                  <span className="session-task">{session.taskTitle}</span>
                  <span className="session-date">
                    {formatSessionDate(session.completedAt)}
                  </span>
                </div>
                <span className="session-duration">{session.duration} min</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default FocusPage

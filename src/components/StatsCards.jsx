// StatsCards component: displays task statistics and a live progress bar
// Receives the `tasks` array as a prop from App.jsx

function StatsCards({ tasks }) {
  // Derived values calculated directly from the tasks array (no extra state needed)
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((task) => task.completed).length
  const remainingTasks = totalTasks - completedTasks

  // Prevent division by zero when there are no tasks yet
  const progressPercent =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  return (
    <section className="stats-section" aria-label="Study statistics">
      {/* Three summary cards in a responsive CSS Grid */}
      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Total Tasks</span>
          <span className="stat-value accent">{totalTasks}</span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Completed</span>
          <span className="stat-value success">{completedTasks}</span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Remaining</span>
          <span className="stat-value">{remainingTasks}</span>
        </div>
      </div>

      {/* Study progress bar card */}
      <div className="card progress-card">
        <div className="progress-header">
          <span>Study Progress</span>
          <span>{progressPercent}%</span>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  )
}

export default StatsCards

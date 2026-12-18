// AnalyticsPage ('/analytics'): live study analytics computed from tasks and sessions
// Uses pure CSS3 horizontal bars (no external chart libraries)

function AnalyticsPage({ tasks, sessions }) {
  // 1. Summary KPIs
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((task) => task.completed).length
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  const totalFocusMinutes = sessions.reduce(
    (sum, session) => sum + (Number(session.duration) || 0),
    0
  )
  const sessionsCompleted = sessions.length

  // 2. Priority Breakdown (High / Medium / Low)
  const priorityStats = ['High', 'Medium', 'Low'].map((level) => {
    const count = tasks.filter((task) => task.priority === level).length
    const percent = totalTasks === 0 ? 0 : Math.round((count / totalTasks) * 100)
    return { level, count, percent }
  })

  // 3. Subject / Category Breakdown (derived dynamically from user's tasks)
  const subjectMap = {}
  tasks.forEach((task) => {
    const subjectName = task.subject || 'General'
    if (!subjectMap[subjectName]) {
      subjectMap[subjectName] = { name: subjectName, total: 0, completed: 0 }
    }
    subjectMap[subjectName].total += 1
    if (task.completed) {
      subjectMap[subjectName].completed += 1
    }
  })

  const subjectStats = Object.values(subjectMap).sort(
    (a, b) => b.total - a.total
  )

  return (
    <main className="page-stack">
      <div className="page-intro">
        <h1 className="page-heading">Study Analytics</h1>
        <p className="page-subtitle">
          Live breakdown of your study tasks, priorities, subjects, and focus sessions.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <section className="kpi-grid" aria-label="Key performance indicators">
        <div className="card stat-card">
          <span className="stat-label">Completion Rate</span>
          <span className="stat-value accent">{completionRate}%</span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Completed Tasks</span>
          <span className="stat-value success">
            {completedTasks} / {totalTasks}
          </span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Total Focus Minutes</span>
          <span className="stat-value accent">{totalFocusMinutes}m</span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Sessions Completed</span>
          <span className="stat-value">{sessionsCompleted}</span>
        </div>
      </section>

      {/* Two-Column Breakdown Grid */}
      <div className="analytics-grid">
        {/* Priority Breakdown */}
        <section className="card" aria-label="Tasks by priority">
          <h2 className="card-title">Tasks by Priority</h2>

          {totalTasks === 0 ? (
            <div className="empty-state">
              Add study tasks on the Dashboard to see your priority breakdown.
            </div>
          ) : (
            <div className="bar-list">
              {priorityStats.map((item) => (
                <div key={item.level} className="bar-item">
                  <div className="bar-header">
                    <span
                      className={`priority-badge priority-${item.level.toLowerCase()}`}
                    >
                      {item.level}
                    </span>
                    <span className="bar-meta">
                      {item.count} tasks ({item.percent}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill bar-${item.level.toLowerCase()}`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Subject Breakdown */}
        <section className="card" aria-label="Tasks by subject">
          <h2 className="card-title">Tasks by Subject</h2>

          {subjectStats.length === 0 ? (
            <div className="empty-state">
              No subjects yet. Create tasks with subjects to track progress per course!
            </div>
          ) : (
            <div className="bar-list">
              {subjectStats.map((subject) => {
                const subjectPercent = Math.round(
                  (subject.completed / subject.total) * 100
                )
                return (
                  <div key={subject.name} className="bar-item">
                    <div className="bar-header">
                      <span className="subject-tag">{subject.name}</span>
                      <span className="bar-meta">
                        {subject.completed}/{subject.total} done ({subjectPercent}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${subjectPercent}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default AnalyticsPage

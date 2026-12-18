import StatsCards from '../components/StatsCards'
import PomodoroTimer from '../components/PomodoroTimer'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'

// DashboardPage ('/'): main study overview with stats, compact timer, add form, and task list
function DashboardPage({
  tasks,
  timerDefaults,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onCompleteSession,
}) {
  return (
    <>
      <StatsCards tasks={tasks} />

      <main className="main-grid">
        <div className="sidebar">
          <PomodoroTimer
            variant="compact"
            defaultFocusMinutes={timerDefaults.focus}
            defaultBreakMinutes={timerDefaults.break}
            tasks={tasks}
            onCompleteSession={onCompleteSession}
          />
          <TaskForm onAddTask={onAddTask} />
        </div>

        <TaskList
          tasks={tasks}
          onToggleTask={onToggleTask}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
        />
      </main>
    </>
  )
}

export default DashboardPage

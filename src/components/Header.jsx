// Header component: displays the app title and Dark/Light Mode toggle button
// Receives `darkMode` (boolean) and `onToggleTheme` (function) as props from App.jsx

function Header({ darkMode, onToggleTheme }) {
  return (
    <header className="header">
      {/* Left side: App logo and title */}
      <div className="header-brand">
        <div className="header-logo">SF</div>
        <div>
          <h1 className="header-title">StudyFlow</h1>
          <p className="header-subtitle">
            Organize your study tasks &amp; stay focused
          </p>
        </div>
      </div>

      {/* Right side: Dark/Light theme toggle button */}
      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label="Toggle color theme"
      >
        <span>{darkMode ? '☀️' : '🌙'}</span>
        <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
      </button>
    </header>
  )
}

export default Header

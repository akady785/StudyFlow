import { Link, NavLink } from 'react-router-dom'

// Navbar component: shared top navigation bar across all pages
// Uses NavLink so the currently active route gets highlighted automatically
function Navbar({ darkMode, onToggleTheme }) {
  return (
    <header className="navbar">
      {/* Left: StudyFlow Brand Logo */}
      <Link to="/" className="navbar-brand">
        <div className="header-logo">SF</div>
        <div>
          <span className="header-title">StudyFlow</span>
          <p className="header-subtitle">Student Study Manager</p>
        </div>
      </Link>

      {/* Center: Navigation Links */}
      <nav className="navbar-links" aria-label="Main navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/timer"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          Focus Room
        </NavLink>
        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          Analytics
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          Settings
        </NavLink>
      </nav>

      {/* Right: Dark / Light Mode Toggle */}
      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label="Toggle color theme"
      >
        <span>{darkMode ? '☀️' : '🌙'}</span>
        <span>{darkMode ? 'Light' : 'Dark'}</span>
      </button>
    </header>
  )
}

export default Navbar

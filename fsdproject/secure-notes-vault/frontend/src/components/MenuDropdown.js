import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./MenuDropdown.css";

function MenuDropdown({ onShowProfile, onShowSettings, onShowStats, onShowHelp }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleMenuItemClick = (action) => {
    setIsOpen(false);
    if (action === "profile" && onShowProfile) onShowProfile();
    if (action === "settings" && onShowSettings) onShowSettings();
    if (action === "stats" && onShowStats) onShowStats();
    if (action === "help" && onShowHelp) onShowHelp();
    if (action === "logout") handleLogout();
  };

  return (
    <div className="menu-dropdown" ref={menuRef}>
      <button
        className="menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Menu"
      >
        <span className="menu-dots">⋯</span>
      </button>

      {isOpen && (
        <div className="menu-dropdown-content">
          <div className="menu-item" onClick={() => handleMenuItemClick("profile")}>
            <span className="menu-icon">👤</span>
            <span>Profile</span>
          </div>
          <div className="menu-item" onClick={() => handleMenuItemClick("settings")}>
            <span className="menu-icon">⚙️</span>
            <span>Settings</span>
          </div>
          <div className="menu-item" onClick={() => handleMenuItemClick("stats")}>
            <span className="menu-icon">📊</span>
            <span>Statistics</span>
          </div>
          <Link to="/study-timer" className="menu-item" onClick={() => setIsOpen(false)}>
            <span className="menu-icon">📚</span>
            <span>Study Timer</span>
          </Link>
          <div className="menu-divider"></div>
          <div className="menu-item" onClick={() => handleMenuItemClick("help")}>
            <span className="menu-icon">❓</span>
            <span>Help & Support</span>
          </div>
          <div className="menu-item" onClick={() => handleMenuItemClick("about")}>
            <span className="menu-icon">ℹ️</span>
            <span>About</span>
          </div>
          <div className="menu-divider"></div>
          <div className="menu-item menu-item-danger" onClick={() => handleMenuItemClick("logout")}>
            <span className="menu-icon">🚪</span>
            <span>Logout</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default MenuDropdown;


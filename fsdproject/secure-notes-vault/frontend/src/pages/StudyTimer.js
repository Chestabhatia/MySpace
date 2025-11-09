import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./StudyTimer.css";

function StudyTimer() {
  const [subjects, setSubjects] = useState([
    { id: 1, name: "Maths", duration: 60, color: "#667eea" },
    { id: 2, name: "Science", duration: 45, color: "#f093fb" },
    { id: 3, name: "English", duration: 30, color: "#4facfe" }
  ]);
  const [activeTimer, setActiveTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: "", duration: 60, color: "#667eea" });
  const [selectedBackground, setSelectedBackground] = useState("gradient1");
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [volume, setVolume] = useState(0.3);
  
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  const backgrounds = [
    { id: "gradient1", name: "Purple Dream", class: "bg-gradient1" },
    { id: "gradient2", name: "Ocean Breeze", class: "bg-gradient2" },
    { id: "gradient3", name: "Sunset", class: "bg-gradient3" },
    { id: "gradient4", name: "Forest", class: "bg-gradient4" },
    { id: "gradient5", name: "Lavender", class: "bg-gradient5" },
    { id: "gradient6", name: "Sky", class: "bg-gradient6" }
  ];

  const colorOptions = [
    "#667eea", "#f093fb", "#4facfe", "#43e97b", 
    "#fa709a", "#fee140", "#30cfd0", "#a8edea"
  ];

  useEffect(() => {
    if (isRunning && !isPaused && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, isPaused, timeLeft]);

  useEffect(() => {
    if (musicEnabled && isRunning && !isPaused && audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.play().catch(err => console.log("Audio play failed:", err));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [musicEnabled, isRunning, isPaused, volume]);

  const handleStartTimer = (subject) => {
    setActiveTimer(subject);
    setTimeLeft(subject.duration * 60);
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(0);
    setActiveTimer(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleTimerComplete = async () => {
    setIsRunning(false);
    setIsPaused(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    // Track progress
    try {
      const minutesStudied = activeTimer?.duration || 0;
      await API.post("/progress", {
        hoursStudied: minutesStudied,
        pomodoroSessions: 1
      });
    } catch (error) {
      console.error("Failed to track progress:", error);
    }
    
    alert(`🎉 Great job! You completed ${activeTimer?.name} study session!`);
    setActiveTimer(null);
  };

  const handleAddSubject = () => {
    if (newSubject.name.trim()) {
      const subject = {
        id: Date.now(),
        name: newSubject.name.trim(),
        duration: newSubject.duration,
        color: newSubject.color
      };
      setSubjects([...subjects, subject]);
      setNewSubject({ name: "", duration: 60, color: "#667eea" });
      setShowAddSubject(false);
    }
  };

  const handleDeleteSubject = (id) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = activeTimer ? ((activeTimer.duration * 60 - timeLeft) / (activeTimer.duration * 60)) * 100 : 0;

  // Full screen timer view
  if (activeTimer && isRunning) {
    return (
      <div className={`study-timer-fullscreen ${backgrounds.find(bg => bg.id === selectedBackground)?.class || 'bg-gradient1'}`}>
        <audio
          ref={audioRef}
          loop
          preload="auto"
          onError={(e) => {
            console.log("Audio error:", e);
            // If local file doesn't work, try online source
            if (audioRef.current && !audioRef.current.src.includes('http')) {
              audioRef.current.src = "https://www.soundjay.com/misc/sounds/guitar-tuning.mp3";
              audioRef.current.load();
            }
          }}
        >
          {/* Primary: Local file in public folder - Add your guitar-tuning.mp3 file to public/ folder */}
          <source src="/guitar-tuning.mp3" type="audio/mpeg" />
          {/* Fallback: Online guitar tuning sound */}
          <source src="https://archive.org/download/guitar-tuning-sound/guitar-tuning.mp3" type="audio/mpeg" />
        </audio>
        
        <div className="timer-controls-top">
          <button className="timer-control-btn" onClick={handleStop}>
            ✕ Stop
          </button>
          <div className="timer-settings">
            <label className="music-toggle">
              <input
                type="checkbox"
                checked={musicEnabled}
                onChange={(e) => setMusicEnabled(e.target.checked)}
              />
              🎸 Guitar Tuning
            </label>
            {musicEnabled && (
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="volume-slider"
              />
            )}
          </div>
        </div>

        <div className="timer-display-container">
          <div className="subject-name-large">{activeTimer.name}</div>
          <div className="timer-display">{formatTime(timeLeft)}</div>
          <div className="timer-progress-bar">
            <div 
              className="timer-progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="timer-actions">
            <button 
              className="timer-pause-btn"
              onClick={handlePause}
            >
              {isPaused ? "▶ Resume" : "⏸ Pause"}
            </button>
          </div>
        </div>

        <div className="background-selector">
          {backgrounds.map(bg => (
            <button
              key={bg.id}
              className={`bg-preview ${selectedBackground === bg.id ? 'active' : ''}`}
              onClick={() => setSelectedBackground(bg.id)}
              style={{ background: `var(--${bg.id})` }}
              title={bg.name}
            />
          ))}
        </div>
      </div>
    );
  }

  // Main study timer page
  return (
    <div className="study-timer-page">
      <div className="study-timer-nav">
        <Link to="/dashboard" className="back-to-dashboard">
          ← Back to Dashboard
        </Link>
      </div>
      <div className="study-timer-header">
        <h1>📚 Study Timer</h1>
        <p>Focus and track your study sessions</p>
      </div>

      <div className="subjects-grid">
        {subjects.map(subject => (
          <div key={subject.id} className="subject-card" style={{ borderColor: subject.color }}>
            <div className="subject-header">
              <h3 style={{ color: subject.color }}>{subject.name}</h3>
              <button
                className="delete-subject-btn"
                onClick={() => handleDeleteSubject(subject.id)}
                title="Delete"
              >
                ×
              </button>
            </div>
            <div className="subject-duration">
              <span className="duration-label">Duration:</span>
              <span className="duration-value">{subject.duration} min</span>
            </div>
            <button
              className="start-timer-btn"
              style={{ backgroundColor: subject.color }}
              onClick={() => handleStartTimer(subject)}
              disabled={isRunning}
            >
              {isRunning ? "Timer Running" : "▶ Start Study"}
            </button>
          </div>
        ))}

        {!showAddSubject ? (
          <div className="add-subject-card" onClick={() => setShowAddSubject(true)}>
            <div className="add-icon">+</div>
            <div className="add-text">Add Subject</div>
          </div>
        ) : (
          <div className="add-subject-form">
            <input
              type="text"
              placeholder="Subject name (e.g., Maths)"
              value={newSubject.name}
              onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
              className="subject-name-input"
              autoFocus
            />
            <div className="form-row">
              <label>
                Duration (minutes):
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={newSubject.duration}
                  onChange={(e) => setNewSubject({ ...newSubject, duration: parseInt(e.target.value) || 60 })}
                  className="duration-input"
                />
              </label>
              <label>
                Color:
                <div className="color-picker-mini">
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      className={`color-option-mini ${newSubject.color === color ? 'active' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewSubject({ ...newSubject, color })}
                    />
                  ))}
                </div>
              </label>
            </div>
            <div className="form-actions">
              <button className="save-btn" onClick={handleAddSubject}>
                Save
              </button>
              <button className="cancel-btn" onClick={() => {
                setShowAddSubject(false);
                setNewSubject({ name: "", duration: 60, color: "#667eea" });
              }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {activeTimer && !isRunning && (
        <div className="timer-complete-message">
          <h2>🎉 Study Session Complete!</h2>
          <p>You finished studying {activeTimer.name}</p>
          <button className="back-btn" onClick={handleStop}>
            Back to Subjects
          </button>
        </div>
      )}
    </div>
  );
}

export default StudyTimer;


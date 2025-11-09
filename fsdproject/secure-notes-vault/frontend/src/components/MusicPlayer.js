import React, { useState, useRef, useEffect } from "react";
import API from "../services/api";
import "./MusicPlayer.css";

// Default audio URLs - these are fallbacks if user hasn't set custom ones
const defaultAmbientSounds = [
  {
    id: "lofi",
    name: "LoFi Hip Hop",
    defaultUrl: "/sounds/hiphop.mp3"
  },
  {
    id: "rain",
    name: "Rain",
    defaultUrl: "/sounds/rain.mp3"
  },
  {
    id: "forest",
    name: "Forest",
    defaultUrl: "/sounds/forest.mp3"
  },
  {
    id: "ocean",
    name: "Ocean Waves",
    defaultUrl: "/sounds/ocean.mp3"
  },
  {
    id: "coffee",
    name: "Coffee Shop",
    defaultUrl: "/sounds/coffee.mp3"
  },
  {
    id: "fireplace",
    name: "Fireplace",
    defaultUrl: "https://cdn.pixabay.com/download/audio/2022/01/05/audio_8f14e45fce.mp3?filename=fireplace-crackle-108127.mp3"
  }
];


function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSound, setCurrentSound] = useState(null);
  const [volume, setVolume] = useState(0.3);
  const [showSettings, setShowSettings] = useState(false);
  const [customUrls, setCustomUrls] = useState({});
  const [loading, setLoading] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    loadCustomUrls();
  }, []);

  const loadCustomUrls = async () => {
    try {
      const res = await API.get("/preferences");
      if (res.data && res.data.customAudioUrls) {
        // Convert Map to object if needed
        const urls = res.data.customAudioUrls;
        setCustomUrls(typeof urls === 'object' && !Array.isArray(urls) ? urls : {});
      }
    } catch (error) {
      console.error("Failed to load custom audio URLs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSoundUrl = (soundId) => {
    // Use custom URL if available, otherwise use default
    return customUrls[soundId] || defaultAmbientSounds.find(s => s.id === soundId)?.defaultUrl || "";
  };

  const handleSaveCustomUrls = async () => {
    try {
      await API.put("/preferences", { customAudioUrls: customUrls });
      alert("Custom audio URLs saved successfully!");
      setShowSettings(false);
    } catch (error) {
      alert("Failed to save custom audio URLs");
      console.error(error);
    }
  };

  const handleUrlChange = (soundId, url) => {
    setCustomUrls(prev => ({
      ...prev,
      [soundId]: url
    }));
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handlePlay = (sound) => {
    if (currentSound?.id === sound.id && isPlaying) {
      // Pause current sound
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      // Play new sound
      setCurrentSound(sound);
      setIsPlaying(true);
      if (audioRef.current) {
        const soundUrl = getSoundUrl(sound.id);
        if (!soundUrl) {
          alert(`No audio URL configured for "${sound.name}". Please set a custom URL in settings.`);
          return;
        }
        audioRef.current.src = soundUrl;
        audioRef.current.loop = true;
        audioRef.current.load(); // Reload the audio source
        const playPromise = audioRef.current.play();
        
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.log("Audio play failed:", err);
            setIsPlaying(false);
            setCurrentSound(null);
            // Show user-friendly message
            alert(`Unable to play "${sound.name}". The audio source may be unavailable. Please check the URL in settings or try another sound.`);
          });
        }
      }
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentSound(null);
  };

  if (loading) {
    return <div className="music-player-container">Loading...</div>;
  }

  return (
    <div className="music-player-container">
      <div className="music-player-header">
        <h3>🎵 Ambient Sounds</h3>
        <div className="header-actions">
          <button 
            onClick={() => setShowSettings(!showSettings)} 
            className="btn-settings"
            title="Customize Audio URLs"
          >
            ⚙️
          </button>
          {isPlaying && (
            <button onClick={handleStop} className="btn-stop">
              Stop
            </button>
          )}
        </div>
      </div>

      {showSettings && (
        <div className="audio-settings-panel">
          <h4>Customize Audio URLs</h4>
          <p className="settings-hint">
            Enter custom audio URLs for each sound. You can use:
            <br />• Direct MP3/audio file URLs
            <br />• Local files (place in public/audio/ folder)
            <br />• Online streaming URLs
          </p>
          {defaultAmbientSounds.map((sound) => (
            <div key={sound.id} className="url-input-group">
              <label>{sound.name}:</label>
              <input
                type="text"
                value={customUrls[sound.id] || ""}
                onChange={(e) => handleUrlChange(sound.id, e.target.value)}
                placeholder={sound.defaultUrl}
                className="url-input"
              />
              {!customUrls[sound.id] && (
                <span className="default-indicator">Using default</span>
              )}
            </div>
          ))}
          <div className="settings-actions">
            <button onClick={handleSaveCustomUrls} className="btn-save-urls">
              Save URLs
            </button>
            <button onClick={() => setShowSettings(false)} className="btn-cancel">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="sounds-grid">
        {defaultAmbientSounds.map((sound) => (
          <button
            key={sound.id}
            onClick={() => handlePlay(sound)}
            className={`sound-button ${currentSound?.id === sound.id && isPlaying ? "active" : ""}`}
          >
            <div className="sound-icon">
              {currentSound?.id === sound.id && isPlaying ? "⏸️" : "▶️"}
            </div>
            <div className="sound-name">{sound.name}</div>
            {customUrls[sound.id] && (
              <div className="custom-indicator" title="Using custom URL">⭐</div>
            )}
          </button>
        ))}
      </div>

      {isPlaying && (
        <div className="volume-control">
          <label>Volume:</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="volume-slider"
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>
      )}

      <audio ref={audioRef} />
    </div>
  );
}

export default MusicPlayer;


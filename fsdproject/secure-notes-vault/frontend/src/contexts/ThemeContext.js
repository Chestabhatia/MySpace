import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [preferences, setPreferences] = useState({
    theme: "light",
    backgroundColor: "#ffffff",
    backgroundImage: "",
    fontFamily: "Arial, sans-serif",
    fontSize: 16,
    productivityMode: "normal"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const res = await API.get("/preferences");
        if (res.data) {
          setPreferences(res.data);
          applyTheme(res.data);
        }
      }
    } catch (error) {
      console.error("Failed to load preferences:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyTheme = (prefs) => {
    try {
      const root = document.documentElement;
      const body = document.body;
      
      if (!root || !body) return;
      
      // Remove existing theme classes
      const classesToRemove = Array.from(root.classList).filter(cls => 
        cls.startsWith('theme-') || cls.startsWith('mode-')
      );
      classesToRemove.forEach(cls => root.classList.remove(cls));
      
      // Apply theme class
      const themeClass = `theme-${prefs.theme || "light"}`;
      const modeClass = `mode-${prefs.productivityMode || "normal"}`;
      root.classList.add(themeClass);
      root.classList.add(modeClass);
      
      // Apply background
      if (prefs.backgroundImage && prefs.backgroundImage.trim()) {
        root.style.setProperty('--bg-image', `url(${prefs.backgroundImage})`);
        body.style.backgroundImage = `url(${prefs.backgroundImage})`;
        body.style.backgroundSize = "cover";
        body.style.backgroundPosition = "center";
        body.style.backgroundRepeat = "no-repeat";
        body.style.backgroundColor = "transparent";
      } else {
        root.style.removeProperty('--bg-image');
        body.style.backgroundImage = "none";
        const bgColor = prefs.backgroundColor || "#ffffff";
        body.style.backgroundColor = bgColor;
        root.style.setProperty('--bg-primary', bgColor);
      }

      // Apply font
      if (prefs.fontFamily) {
        root.style.fontFamily = prefs.fontFamily;
      }
      if (prefs.fontSize) {
        root.style.fontSize = `${prefs.fontSize}px`;
      }
      
      // Set CSS custom properties for dynamic colors
      if (prefs.backgroundColor) {
        root.style.setProperty('--bg-primary', prefs.backgroundColor);
      }
    } catch (error) {
      console.error("Error applying theme:", error);
    }
  };

  const updatePreferences = async (newPreferences) => {
    try {
      const updated = { ...preferences, ...newPreferences };
      await API.put("/preferences", updated);
      setPreferences(updated);
      applyTheme(updated);
      return true;
    } catch (error) {
      console.error("Failed to update preferences:", error);
      return false;
    }
  };

  const setProductivityMode = async (mode) => {
    const modeConfigs = {
      focus: {
        theme: "dark",
        backgroundColor: "#1a1a1a",
        productivityMode: "focus"
      },
      relax: {
        theme: "aesthetic",
        backgroundColor: "#f5f0ff",
        productivityMode: "relax"
      },
      exam: {
        theme: "light",
        backgroundColor: "#ffffff",
        productivityMode: "exam"
      },
      normal: {
        theme: "light",
        backgroundColor: "#ffffff",
        productivityMode: "normal"
      }
    };

    const config = modeConfigs[mode] || modeConfigs.normal;
    await updatePreferences(config);
  };

  useEffect(() => {
    applyTheme(preferences);
  }, [preferences]);

  return (
    <ThemeContext.Provider
      value={{
        preferences,
        updatePreferences,
        setProductivityMode,
        loading
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};


import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

// Create Theme Context
const ThemeContext = createContext();

// Theme configuration with purple-based glassy design for React Native
const themes = {
  light: {
    // Background colors
    background: {
      primary: '#f8fafc',
      secondary: '#f1f5f9',
      tertiary: '#acacacff',
      glass: 'rgba(255, 255, 255, 0.9)',
      card: 'rgba(255, 255, 255, 0.95)',
      overlay: 'rgba(0, 0, 0, 0.05)'
    },
    
    // Text colors
    text: {
      primary: '#1e293b',
      secondary: '#475569',
      accent: '#7c3aed',
      muted: '#64748b',
      inverse: '#ffffff',
      placeholder: '#94a3b8'
    },
    
    // Purple color palette
    purple: {
      50: '#faf5ff',
      100: '#f3e8ff',
      200: '#e9d5ff',
      300: '#d8b4fe',
      400: '#c084fc',
      500: '#a855f7',
      600: '#9333ea',
      700: '#7c3aed',
      800: '#6b21a8',
      900: '#581c87'
    },
    
    // Input styles
    input: {
      background: 'rgba(255, 255, 255, 0.9)',
      border: '#e2e8f0',
      borderFocus: '#a855f7',
      shadow: 'rgba(0, 0, 0, 0.1)'
    },
    
    // Button styles
    button: {
      primary: {
        background: '#7c3aed',
        backgroundPressed: '#6b21a8',
        text: '#ffffff',
        shadow: 'rgba(124, 58, 237, 0.3)'
      },
      secondary: {
        background: 'rgba(168, 85, 247, 0.1)',
        backgroundPressed: 'rgba(168, 85, 247, 0.2)',
        text: '#7c3aed',
        border: 'rgba(168, 85, 247, 0.3)'
      },
      social: {
        background: '#ffffff',
        backgroundPressed: '#f8fafc',
        text: '#374151',
        border: '#e5e7eb',
        shadow: 'rgba(0, 0, 0, 0.1)'
      }
    },
    
    // Status bar
    statusBar: 'dark-content',
    
    // Toggle button
    toggle: {
      track: '#e5e7eb',
      trackActive: '#a855f7',
      thumb: '#ffffff',
      shadow: 'rgba(0, 0, 0, 0.2)'
    }
  },
  
  dark: {
    // Background colors
    background: {
      primary: '#0f172a',
      secondary: '#1e293b',
      tertiary: '#334155',
      glass: 'rgba(51, 65, 85, 0.9)',
      card: 'rgba(30, 41, 59, 0.95)',
      overlay: 'rgba(255, 255, 255, 0.05)'
    },
    
    // Text colors
    text: {
      primary: '#f1f5f9',
      secondary: '#cbd5e1',
      accent: '#c084fc',
      muted: '#94a3b8',
      inverse: '#1e293b',
      placeholder: '#64748b'
    },
    
    // Purple color palette (inverted for dark mode)
    purple: {
      50: '#581c87',
      100: '#6b21a8',
      200: '#7c3aed',
      300: '#9333ea',
      400: '#a855f7',
      500: '#c084fc',
      600: '#d8b4fe',
      700: '#e9d5ff',
      800: '#f3e8ff',
      900: '#faf5ff'
    },
    
    // Input styles
    input: {
      background: 'rgba(51, 65, 85, 0.8)',
      border: '#475569',
      borderFocus: '#c084fc',
      shadow: 'rgba(0, 0, 0, 0.3)'
    },
    
    // Button styles
    button: {
      primary: {
        background: '#c084fc',
        backgroundPressed: '#a855f7',
        text: '#1e293b',
        shadow: 'rgba(192, 132, 252, 0.3)'
      },
      secondary: {
        background: 'rgba(192, 132, 252, 0.15)',
        backgroundPressed: 'rgba(192, 132, 252, 0.25)',
        text: '#c084fc',
        border: 'rgba(192, 132, 252, 0.3)'
      },
      social: {
        background: 'rgba(51, 65, 85, 0.8)',
        backgroundPressed: 'rgba(71, 85, 105, 0.8)',
        text: '#f1f5f9',
        border: '#475569',
        shadow: 'rgba(0, 0, 0, 0.3)'
      }
    },
    
    // Status bar
    statusBar: 'light-content',
    
    // Toggle button
    toggle: {
      track: '#374151',
      trackActive: '#c084fc',
      thumb: '#f9fafb',
      shadow: 'rgba(0, 0, 0, 0.5)'
    }
  }
};

// Theme Provider Component
export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load theme preference on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('app-theme');
        if (savedTheme !== null) {
          setIsDark(savedTheme === 'dark');
        } else {
          // Use system preference if no saved theme
          const colorScheme = Appearance.getColorScheme();
          setIsDark(colorScheme === 'dark');
        }
      } catch (error) {
        console.error('Error loading theme:', error);
        // Fallback to system preference
        const colorScheme = Appearance.getColorScheme();
        setIsDark(colorScheme === 'dark');
      } finally {
        setIsLoading(false);
      }
    };

    loadTheme();

    // Listen for system theme changes
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      // Only update if user hasn't manually set a preference
      AsyncStorage.getItem('app-theme').then(savedTheme => {
        if (savedTheme === null) {
          setIsDark(colorScheme === 'dark');
        }
      });
    });

    return () => subscription?.remove();
  }, []);

  // Save theme preference
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    }
  }, [isDark, isLoading]);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const currentTheme = isDark ? themes.dark : themes.light;

  const value = {
    isDark,
    theme: currentTheme,
    toggleTheme,
    themes,
    isLoading
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
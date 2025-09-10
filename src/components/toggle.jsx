import React, { useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  Animated,
  View,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeProvider';


// Icons - you can replace these with actual icon libraries like react-native-vector-icons
const SunIcon = ({ size = 16, color }) => (
  <View style={[styles.iconBase, { width: size, height: size }]}>
    <View style={[styles.sunIcon, { backgroundColor: color, width: size * 0.4, height: size * 0.4 }]} />
  </View>
);

const MoonIcon = ({ size = 16, color }) => (
  <View style={[styles.iconBase, { width: size, height: size }]}>
    <View style={[styles.moonIcon, { backgroundColor: color, width: size * 0.4, height: size * 0.4 }]} />
  </View>
);

const ThemeToggle = ({ 
  size = 'medium',
  style,
  showIcons = true,
  disabled = false,
  onToggle,
  ...props 
}) => {
  const { isDark, theme, toggleTheme } = useTheme();
  const translateX = useRef(new Animated.Value(isDark ? 1 : 0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;

  // Size configurations
  const sizeConfig = {
    small: {
      width: 44,
      height: 24,
      thumbSize: 20,
      padding: 2,
      iconSize: 12
    },
    medium: {
      width: 56,
      height: 30,
      thumbSize: 26,
      padding: 2,
      iconSize: 14
    },
    large: {
      width: 68,
      height: 36,
      thumbSize: 32,
      padding: 2,
      iconSize: 16
    }
  };

  const config = sizeConfig[size] || sizeConfig.medium;
  const thumbTranslateX = config.width - config.thumbSize - config.padding * 2;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isDark ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [isDark, translateX]);

  const handlePress = () => {
    if (disabled) return;

    // Scale animation for press feedback
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    toggleTheme();
    onToggle?.(isDark);
  };

  const trackStyle = {
    width: config.width,
    height: config.height,
    borderRadius: config.height / 2,
    backgroundColor: isDark ? theme.toggle.trackActive : theme.toggle.track,
    padding: config.padding,
    shadowColor: theme.toggle.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  };

  const thumbStyle = {
    width: config.thumbSize,
    height: config.thumbSize,
    borderRadius: config.thumbSize / 2,
    backgroundColor: theme.toggle.thumb,
    shadowColor: theme.toggle.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    transform: [
      {
        translateX: translateX.interpolate({
          inputRange: [0, 1],
          outputRange: [0, thumbTranslateX],
        }),
      },
      { scale: scaleValue },
    ],
  };

  const iconColor = isDark ? theme.text.inverse : theme.text.secondary;

  return (
    <TouchableOpacity
      style={[trackStyle, style]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.8}
      {...props}
    >
      <View style={styles.iconsContainer}>
        {showIcons && (
          <>
            <View style={[styles.iconPosition, { left: config.padding + 2 }]}>
              <SunIcon 
                size={config.iconSize} 
                color={!isDark ? iconColor : theme.toggle.track} 
              />
            </View>
            <View style={[styles.iconPosition, { right: config.padding + 2 }]}>
              <MoonIcon 
                size={config.iconSize} 
                color={isDark ? iconColor : theme.toggle.track} 
              />
            </View>
          </>
        )}
      </View>
      <Animated.View style={thumbStyle}>
        {showIcons && (
          <View style={styles.thumbIconContainer}>
            {isDark ? (
              <MoonIcon size={config.iconSize * 0.8} color={theme.text.inverse} />
            ) : (
              <SunIcon size={config.iconSize * 0.8} color={theme.text.secondary} />
            )}
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  iconsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  iconPosition: {
    position: 'absolute',
    top: '50%',
    marginTop: -8,
  },
  thumbIconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBase: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  sunIcon: {
    borderRadius: 20,
  },
  moonIcon: {
    borderRadius: 20,
    transform: [{ scaleX: 0.8 }], // Slight oval shape for moon
  },
});

export default ThemeToggle;
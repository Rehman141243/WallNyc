import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeProvider';


// Icon components (you can replace these with react-native-vector-icons)
const EyeIcon = ({ size = 20, color = '#666' }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.7, color }]}>👁</Text>
  </View>
);

const EyeOffIcon = ({ size = 20, color = '#666' }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.7, color }]}>🙈</Text>
  </View>
);

const EmailIcon = ({ size = 20, color = '#666' }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.7, color }]}>📧</Text>
  </View>
);

const SearchIcon = ({ size = 20, color = '#666' }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.7, color }]}>🔍</Text>
  </View>
);

const UserIcon = ({ size = 20, color = '#666' }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.7, color }]}>👤</Text>
  </View>
);

const LockIcon = ({ size = 20, color = '#666' }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.7, color }]}>🔒</Text>
  </View>
);

const CustomTextInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  leftIcon,
  rightIcon,
  showPasswordToggle = false,
  error,
  style,
  containerStyle,
  inputStyle,
  ...props
}) => {
  const { theme } = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);
  const [isFocused, setIsFocused] = useState(false);

  const dynamicStyles = createDynamicStyles(theme);

  const handlePasswordToggle = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const getLeftIcon = () => {
    switch (leftIcon) {
      case 'email':
        return <EmailIcon size={20} color={theme.text.placeholder} />;
      case 'search':
        return <SearchIcon size={20} color={theme.text.placeholder} />;
      case 'user':
        return <UserIcon size={20} color={theme.text.placeholder} />;
      case 'lock':
        return <LockIcon size={20} color={theme.text.placeholder} />;
      default:
        return leftIcon;
    }
  };

  const getRightIcon = () => {
    if (showPasswordToggle) {
      return (
        <TouchableOpacity onPress={handlePasswordToggle} style={styles.eyeButton}>
          {isPasswordVisible ? (
            <EyeIcon size={20} color={theme.text.placeholder} />
          ) : (
            <EyeOffIcon size={20} color={theme.text.placeholder} />
          )}
        </TouchableOpacity>
      );
    }
    return rightIcon;
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[dynamicStyles.label, error && dynamicStyles.labelError]}>
          {label}
        </Text>
      )}
      
      <View style={[
        dynamicStyles.inputContainer,
        isFocused && dynamicStyles.inputContainerFocused,
        error && dynamicStyles.inputContainerError,
        style
      ]}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {getLeftIcon()}
          </View>
        )}
        
        <TextInput
          style={[
            dynamicStyles.input,
            leftIcon && styles.inputWithLeftIcon,
            (rightIcon || showPasswordToggle) && styles.inputWithRightIcon,
            inputStyle
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.text.placeholder}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        {(rightIcon || showPasswordToggle) && (
          <View style={styles.rightIconContainer}>
            {getRightIcon()}
          </View>
        )}
      </View>
      
      {error && (
        <Text style={dynamicStyles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
};

const createDynamicStyles = (theme) => StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.text.primary,
    marginBottom: 8,
  },
  labelError: {
    color: theme.colors?.error || '#ef4444',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    backgroundColor: theme.input.background,
    borderWidth: 1,
    borderColor: theme.input.border,
    borderRadius: 12,
    shadowColor: theme.input.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputContainerFocused: {
    borderColor: theme.colors?.primary || theme.button.primary.background,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  inputContainerError: {
    borderColor: theme.colors?.error || '#ef4444',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.text.primary,
    paddingHorizontal: 16,
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors?.error || '#ef4444',
    marginTop: 4,
    marginLeft: 4,
  },
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  leftIconContainer: {
    paddingLeft: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightIconContainer: {
    paddingRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputWithLeftIcon: {
    paddingLeft: 12,
  },
  inputWithRightIcon: {
    paddingRight: 12,
  },
  eyeButton: {
    padding: 4,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontWeight: 'bold',
  },
});

export default CustomTextInput;
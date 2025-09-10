import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from 'react-native';

import { useTheme } from '../context/ThemeProvider';
import { useAuth } from '../context/AuthProvider';
import CustomTextInput from '../components/TextFeild';

import { useNavigation } from '@react-navigation/native';


const ForgotPasswordScreen = () => {
    const navigation=useNavigation();
  const { theme, isDark } = useTheme();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Validation function
  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        if (error.includes('User not found') || error.includes('Invalid email')) {
          Alert.alert(
            'Email Not Found',
            'No account found with this email address. Please check your email or sign up for a new account.',
            [
              { text: 'Try Again', style: 'cancel' },
              { 
                text: 'Sign Up', 
                onPress: () => navigation.navigate('SignUp')
              }
            ]
          );
        } else {
          Alert.alert('Error', error);
        }
        return;
      }

      setEmailSent(true);
      
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      console.error('Reset password error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    setLoading(true);
    
    try {
      const { error } = await resetPassword(email);
      
      if (error) {
        Alert.alert('Error', error);
        return;
      }

      Alert.alert('Email Resent', 'Password reset instructions have been sent again to your email.');
      
    } catch (error) {
      Alert.alert('Error', 'Failed to resend email. Please try again.');
      console.error('Resend email error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  const dynamicStyles = createStyles(theme);

  if (emailSent) {
    return (
      <SafeAreaView style={dynamicStyles.container}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"} // 👈 white in dark, black in light
        backgroundColor={isDark ? theme.background.primary : "#fff"}
        translucent={false}
      />
        
        <View style={dynamicStyles.centeredContainer}>
          {/* Success Icon */}
          <View style={dynamicStyles.successIconContainer}>
            <Text style={dynamicStyles.successIcon}>✉️</Text>
          </View>

          {/* Success Content */}
          <View style={dynamicStyles.successContent}>
            <Text style={dynamicStyles.successTitle}>Check Your Email</Text>
            <Text style={dynamicStyles.successMessage}>
              We've sent password reset instructions to{'\n'}
              <Text style={dynamicStyles.emailText}>{email}</Text>
            </Text>
            
            <Text style={dynamicStyles.instructionText}>
              Click the link in the email to reset your password. If you don't see the email, check your spam folder.
            </Text>

            {/* Action Buttons */}
            <View style={dynamicStyles.actionButtons}>
              <TouchableOpacity
                style={[dynamicStyles.resendButton, loading && dynamicStyles.buttonDisabled]}
                onPress={handleResendEmail}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={dynamicStyles.resendButtonText}>
                  {loading ? 'Resending...' : 'Resend Email'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={dynamicStyles.backToLoginButton}
                onPress={handleBackToLogin}
                activeOpacity={0.8}
              >
                <Text style={dynamicStyles.backToLoginText}>Back to Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={dynamicStyles.container}>
    <StatusBar
      barStyle={isDark ? "light-content" : "dark-content"} // 👈 white in dark, black in light
      backgroundColor={isDark ? theme.background.primary : "#fff"}
      translucent={false}
    />
      
      <KeyboardAvoidingView 
        style={dynamicStyles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={dynamicStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header with Theme Toggle */}
          <View style={dynamicStyles.header}>
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              style={dynamicStyles.backButton}
            >
              <Text style={dynamicStyles.backButtonText}>👈</Text>
            </TouchableOpacity>
           
          </View>

          {/* Welcome Section */}
          <View style={dynamicStyles.welcomeSection}>
            <Text style={dynamicStyles.welcomeTitle}>
              Forgot your{'\n'}password? <Image source={isDark ? require('../../assets/logolight.png'): require('../../assets/logodark.png')} style={{ paddingTop: 15, width: 34, height: 34}}/>
            </Text>
            <Text style={dynamicStyles.welcomeSubtitle}>
              Don't worry, we'll help you reset it
            </Text>
          </View>

          {/* Instruction Section */}
          <View style={dynamicStyles.instructionSection}>
            <Text style={dynamicStyles.instructionTitle}>Reset Instructions</Text>
            <Text style={dynamicStyles.instructionText}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>
          </View>

          {/* Form Section */}
          <View style={dynamicStyles.formContainer}>
            {/* Email Input */}
            <CustomTextInput
              label="Email Address"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (errors.email) {
                  setErrors(prev => ({ ...prev, email: null }));
                }
              }}
              placeholder="Enter your email address"
              keyboardType="email-address"
              leftIcon="email"
              error={errors.email}
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus={true}
            />

            {/* Reset Password Button */}
            <TouchableOpacity
              style={[dynamicStyles.resetButton, loading && dynamicStyles.buttonDisabled]}
              onPress={handleResetPassword}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={dynamicStyles.resetButtonText}>
                {loading ? 'Sending Email...' : 'Send Reset Email'}
              </Text>
            </TouchableOpacity>

            {/* Help Section */}
            <View style={dynamicStyles.helpSection}>
              <Text style={dynamicStyles.helpTitle}>Need Help?</Text>
              <Text style={dynamicStyles.helpText}>
                If you're having trouble, make sure you're using the email address associated with your Wall Nyc account.
              </Text>
            </View>

            {/* Back to Login */}
            <View style={dynamicStyles.signInContainer}>
              <Text style={dynamicStyles.signInText}>Remember your password? </Text>
              <TouchableOpacity onPress={handleBackToLogin} activeOpacity={0.7}>
                <Text style={dynamicStyles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View style={dynamicStyles.signUpContainer}>
              <Text style={dynamicStyles.signUpText}>Don't have an account? </Text>
              <TouchableOpacity 
                onPress={() => navigation.navigate('SignUp')} 
                activeOpacity={0.7}
              >
                <Text style={dynamicStyles.signUpLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
            ...Platform.select({
      ios: {
        shadowColor: theme.input.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
      },
      android: {
    top:20,
      },
  }),
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.button.secondary?.background || theme.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: theme.text.primary,
    fontWeight: '600',
  },
  themeToggleContainer: {
    alignItems: 'flex-end',
  },
  welcomeSection: {
    paddingTop: 40,
    paddingBottom: 30,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: 12,
    lineHeight: 40,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: theme.text.secondary,
    fontWeight: '400',
  },
  instructionSection: {
    marginBottom: 30,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 15,
    color: theme.text.secondary,
    lineHeight: 22,
  },
  formContainer: {
    flex: 1,
  },
  resetButton: {
    height: 56,
    backgroundColor: theme.button.primary.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: theme.button.primary.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  resetButtonText: {
    color: theme.button.primary.text,
    fontSize: 16,
    fontWeight: '600',
  },
  helpSection: {
    padding: 16,
    backgroundColor: theme.background.secondary,
    borderRadius: 8,
    marginBottom: 32,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    color: theme.text.secondary,
    lineHeight: 20,
  },
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  signInText: {
    color: theme.text.secondary,
    fontSize: 16,
  },
  signInLink: {
    color: theme.text.accent || theme.button.primary.background,
    fontSize: 16,
    fontWeight: '600',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 32,
  },
  signUpText: {
    color: theme.text.secondary,
    fontSize: 16,
  },
  signUpLink: {
    color: theme.text.accent || theme.button.primary.background,
    fontSize: 16,
    fontWeight: '600',
  },
  // Success screen styles
  successIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  successIcon: {
    fontSize: 48,
  },
  successContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  emailText: {
    fontWeight: '600',
    color: theme.text.primary,
  },
  actionButtons: {
    width: '100%',
    marginTop: 40,
  },
  resendButton: {
    height: 56,
    backgroundColor: theme.button.primary.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: theme.button.primary.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  resendButtonText: {
    color: theme.button.primary.text,
    fontSize: 16,
    fontWeight: '600',
  },
  backToLoginButton: {
    height: 56,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.button.primary.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding:10,
  },
  backToLoginText: {
    color: theme.button.primary.background,
    fontSize: 16,
    fontWeight: '600',
  },
})
export default ForgotPasswordScreen;
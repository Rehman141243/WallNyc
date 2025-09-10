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



import ThemeToggle from '../components/toggle';
import { useTheme } from '../context/ThemeProvider';
import CustomTextInput from '../components/TextFeild';
import { useAuth } from '../context/AuthProvider';
import ConfirmEmailPopup from '../components/popup';
import { supabase } from '../config/supabase';

const SignUpScreen = ({ navigation }) => {
  const { theme, isDark } = useTheme();
  const { signUp, loading } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showConfirmEmailPopup, setShowConfirmEmailPopup] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  // Validation function
  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

const handleSignUp = async () => {
  if (!validateForm()) return;

  try {
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
          display_name: formData.fullName.split(' ')[0],
        },
      },
    });

    if (error) {
      if (error.message.includes('User already registered')) {
        Alert.alert(
          'Account Exists',
          'An account with this email already exists. Please sign in instead.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign In', onPress: () => navigation.navigate('Login') }
          ]
        );
      } else {
        Alert.alert('Sign Up Error', error.message);
      }
      return;
    }

    // When email confirmation is required, data.user exists but data.session is null
    if (data.user && !data.session) {
      setRegisteredEmail(formData.email);
      setShowConfirmEmailPopup(true);
    } else if (data.user && data.session) {
      Alert.alert(
        'Welcome!',
        `Account created successfully! Welcome ${formData.fullName}`,
        [{ text: 'Continue', onPress: () => console.log('User signed in:', data.user) }]
      );
    }
  } catch (err) {
    Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    console.error('Sign up error:', err);
  }
};


  const handleSocialSignUp = (platform) => {
    Alert.alert('Info', `${platform} sign up coming soon!`);
  };

  const handleSignIn = () => {
    navigation.navigate('Login');
  };

  const handleConfirmEmailClose = () => {
    setShowConfirmEmailPopup(false);
    // Navigate to login screen after closing popup
    navigation.navigate('Login');
  };

  const dynamicStyles = createStyles(theme);

  return (
    <SafeAreaView style={dynamicStyles.container}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.background.primary} />
      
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
              <Text style={dynamicStyles.backButtonText}> 👈 </Text>
            </TouchableOpacity>
            <View style={dynamicStyles.themeToggleContainer}>
          
            </View>
          </View>

          {/* Welcome Section */}
          <View style={dynamicStyles.welcomeSection}>
            <View style={{ flexDirection: 'row', alignItems: 'center', }}>
  <Text style={dynamicStyles.welcomeTitle}>
    {'Create your '}Wall Nyc account!
      <Image
    source={
      isDark
        ? require('../../assets/logolight.png')
        : require('../../assets/logodark.png')
    }
    style={{ marginLeft:9, paddingTop:15, width: 34, height: 34 }}
  />
  </Text>

</View>

            <Text style={dynamicStyles.welcomeSubtitle}>
              Sign up to get started with Wall Nyc
            </Text>
          </View>

          {/* Form Section */}
          <View style={dynamicStyles.formContainer}>
            {/* Full Name Input */}
            <CustomTextInput
              label="Full Name"
              value={formData.fullName}
              onChangeText={(value) => handleInputChange('fullName', value)}
              placeholder="Enter your full name"
              leftIcon="user"
              error={errors.fullName}
              autoCapitalize="words"
              autoCorrect={false}
            />

            {/* Email Input */}
            <CustomTextInput
              label="Email Address"
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="Enter your email"
              keyboardType="email-address"
              leftIcon="email"
              error={errors.email}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Password Input */}
            <CustomTextInput
              label="Password"
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              placeholder="Create a password"
              secureTextEntry={true}
              leftIcon="lock"
              showPasswordToggle={true}
              error={errors.password}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Confirm Password Input */}
            <CustomTextInput
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(value) => handleInputChange('confirmPassword', value)}
              placeholder="Confirm your password"
              secureTextEntry={true}
              leftIcon="lock"
              showPasswordToggle={true}
              error={errors.confirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Password Requirements */}
       

            {/* Sign Up Button */}
            <TouchableOpacity
              style={[dynamicStyles.signUpButton, loading && dynamicStyles.buttonDisabled]}
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={dynamicStyles.signUpButtonText}>
                {loading ? 'Creating Account...' : 'Sign Up'}
              </Text>
            </TouchableOpacity>

            {/* Terms and Privacy */}
            <Text style={dynamicStyles.termsText}>
              By signing up, you agree to our{' '}
              <Text style={dynamicStyles.linkText}>Terms of Service</Text>
              {' '}and{' '}
              <Text style={dynamicStyles.linkText}>Privacy Policy</Text>
            </Text>

            {/* Divider */}
            <View style={dynamicStyles.dividerContainer}>
              <View style={dynamicStyles.dividerLine} />
              <Text style={dynamicStyles.dividerText}>Or</Text>
              <View style={dynamicStyles.dividerLine} />
            </View>

            {/* Social Sign Up Buttons */}
            <TouchableOpacity
              style={dynamicStyles.socialButton}
              onPress={() => handleSocialSignUp('Google')}
              activeOpacity={0.8}
              disabled={loading}
            >
              <View style={dynamicStyles.googleIcon}>
                <Text style={dynamicStyles.googleIconText}>G</Text>
              </View>
              <Text style={dynamicStyles.socialButtonText}>Sign up with Google</Text>
            </TouchableOpacity>

          

            {/* Sign In Link */}
            <View style={dynamicStyles.signInContainer}>
              <Text style={dynamicStyles.signInText}>Already have an account? </Text>
              <TouchableOpacity onPress={handleSignIn} activeOpacity={0.7}>
                <Text style={dynamicStyles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Confirm Email Popup */}
      <ConfirmEmailPopup
        visible={showConfirmEmailPopup}
        email={registeredEmail}
        onClose={handleConfirmEmailClose}
        onResendEmail={() => {
          // Handle resend email logic here
          Alert.alert('Email Sent', 'Confirmation email has been resent!');
        }}
      />
    </SafeAreaView>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
    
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
    paddingTop: 10,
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
  formContainer: {
    flex: 1,
  },
  passwordRequirements: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: theme.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.input.border,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 13,
    color: theme.text.secondary,
    marginBottom: 4,
  },
  signUpButton: {
    top:10,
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
  buttonDisabled: {
    opacity: 0.7,
  },
  signUpButtonText: {
    color: theme.button.primary.text,
    fontSize: 16,
    fontWeight: '600',
  },
  termsText: {
    fontSize: 14,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  linkText: {
    color: theme.text.accent || theme.button.primary.background,
    fontWeight: '500',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.input.border,
  },
  dividerText: {
    color: theme.text.muted,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  socialButton: {
    height: 56,
    backgroundColor: theme.button.social.background,
    borderWidth: 1,
    borderColor: theme.button.social.border,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: theme.button.social.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  socialButtonText: {
    color: theme.button.social.text,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
  googleIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIconText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  facebookIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1877F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  facebookIconText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 32,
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
});

export default SignUpScreen;
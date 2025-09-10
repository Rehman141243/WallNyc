// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StatusBar,
//   StyleSheet,
//   SafeAreaView,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   Alert,
//   Image,
// } from 'react-native';


// import ThemeToggle from '../components/toggle';
// import { useTheme } from '../context/ThemeProvider';
// import CustomTextInput from '../components/TextFeild';
// import { useAuth } from '../context/AuthProvider';
// import { useNavigation } from '@react-navigation/native';
// import { authAPI, supabase } from '../config/supabase';
// // Icon components (replace with actual icons from react-native-vector-icons)
// const GoogleIcon = ({ size = 20 }) => (
//   <View style={[styles.iconPlaceholder, { width: size, height: size, borderRadius: size / 2 }]}>
//     <Text style={[styles.iconText, { fontSize: size * 0.6 }]}>G</Text>
//   </View>
// );

// const FacebookIcon = ({ size = 20 }) => (
//   <View style={[styles.iconPlaceholder, { 
//     width: size, 
//     height: size, 
//     borderRadius: size / 2,
//     backgroundColor: '#1877F2' 
//   }]}>
//     <Text style={[styles.iconText, { fontSize: size * 0.6, color: '#ffffff' }]}>f</Text>
//   </View>
// );

// const LoginScreen = () => {
  
//   const navigation=useNavigation()
//   const { theme, isDark } = useTheme();
//   const { loading } = useAuth();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [errors, setErrors] = useState({});

//   // Validation function
//   const validateForm = () => {
//     const newErrors = {};

//     if (!email.trim()) {
//       newErrors.email = 'Email is required';
//     } else if (!/\S+@\S+\.\S+/.test(email)) {
//       newErrors.email = 'Please enter a valid email address';
//     }

//     if (!password.trim()) {
//       newErrors.password = 'Password is required';
//     } else if (password.length < 6) {
//       newErrors.password = 'Password must be at least 6 characters';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSignIn = async () => {
//     if (!validateForm()) {
//       return;
//     }

//     try {
//       const { user, session, error } = await authAPI.signIn(email, password);
      
//       if (error) {
//         Alert.alert('Sign In Error', error);
//         return;
//       }

//       if (user && session) {
//         Alert.alert(
//           'Welcome!',
//           `Successfully signed in as ${user.email}`,
//           [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
//         );
//         // Navigate to your main app screen here
//         // navigation.navigate('Home');
//       }
//     } catch (error) {
//       Alert.alert('Error', 'An unexpected error occurred. Please try again.');
//       console.error('Login error:', error);
//     }
//   };

//   const handleSocialLogin = (platform) => {
//     Alert.alert('Info', `${platform} login coming soon!`);
//   };

//   const handleSignUp = () => {
//     Alert.alert('Info', 'Sign up screen coming soon!');
//   };

//   const handleForgotPassword = async () => {
//     if (!email.trim()) {
//       Alert.alert('Error', 'Please enter your email address first');
//       return;
//     }

//     Alert.alert(
//       'Reset Password',
//       'Are you sure you want to reset your password?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { 
//           text: 'Reset', 
//           onPress: async () => {
//             try {
//               const { resetPassword } = useAuth();
//               const { error } = await resetPassword(email);
              
//               if (error) {
//                 Alert.alert('Error', error);
//               } else {
//                 Alert.alert('Success', 'Password reset email sent! Check your inbox.');
//               }
//             } catch (error) {
//               Alert.alert('Error', 'Failed to send reset email. Please try again.');
//             }
//           }
//         }
//       ]
//     );
//   };

//   const dynamicStyles = createStyles(theme);

//   return (
//     <SafeAreaView style={dynamicStyles.container}>
//       <StatusBar barStyle={theme.statusBar} backgroundColor={theme.background.primary} />
      
//       <KeyboardAvoidingView 
//         style={dynamicStyles.keyboardAvoid}
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//       >
//         <ScrollView 
//           contentContainerStyle={dynamicStyles.scrollContent}
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//         >
//           {/* Header with Theme Toggle */}
//           <View style={dynamicStyles.header}>
//             <View style={dynamicStyles.themeToggleContainer}>
//               <ThemeToggle size="small" />
//             </View>
//           </View>

//           {/* Welcome Section */}
//           <View style={dynamicStyles.welcomeSection}>
//             <Text style={dynamicStyles.welcomeTitle}>
//               Welcome back{'\n'}to Wall Nyc! <Image source={isDark ? require('../../assets/logolight.png'): require('../../assets/logodark.png')} style={{ paddingTop: 15, width: 34, height: 34}}/>
//             </Text>
//             <Text style={dynamicStyles.welcomeSubtitle}>
//               Login to Your Existing Account
//             </Text>
//           </View>

//           {/* Form Section */}
//           <View style={dynamicStyles.formContainer}>
//             {/* Email Input */}
//             <CustomTextInput
//               label="Email Address"
//               value={email}
//               onChangeText={setEmail}
//               placeholder="Enter your email"
//               keyboardType="email-address"
//               leftIcon="email"
//               error={errors.email}
//               autoCapitalize="none"
//               autoCorrect={false}
//             />

//             {/* Password Input */}
//             <CustomTextInput
//               label="Password"
//               value={password}
//               onChangeText={setPassword}
//               placeholder="Enter your password"
//               secureTextEntry={true}
//               leftIcon="lock"
//               showPasswordToggle={true}
//               error={errors.password}
//               autoCapitalize="none"
//               autoCorrect={false}
//             />

//             {/* Forgot Password */}
//             <TouchableOpacity 
//               style={dynamicStyles.forgotPasswordContainer}
//               onPress={()=>navigation.navigate('ForgetPassword')}
//               activeOpacity={0.7}
//             >
//               <Text style={dynamicStyles.forgotPasswordText}>
//                 Forgot Password?
//               </Text>
//             </TouchableOpacity>

//             {/* Sign In Button */}
//             <TouchableOpacity
//               style={[dynamicStyles.signInButton, loading && dynamicStyles.buttonDisabled]}
//               onPress={handleSignIn}
//               disabled={loading}
//               activeOpacity={0.8}
//             >
//               <Text style={dynamicStyles.signInButtonText}>
//                 {loading ? 'Signing In...' : 'Sign In'}
//               </Text>
//             </TouchableOpacity>

//             {/* Divider */}
//             <View style={dynamicStyles.dividerContainer}>
//               <View style={dynamicStyles.dividerLine} />
//               <Text style={dynamicStyles.dividerText}>Or</Text>
//               <View style={dynamicStyles.dividerLine} />
//             </View>

//             {/* Social Login Buttons */}
//             <TouchableOpacity
//               style={dynamicStyles.socialButton}
//               onPress={() => handleSocialLogin('Google')}
//               activeOpacity={0.8}
//               disabled={loading}
//             >
//               <GoogleIcon size={20} />
//               <Text style={dynamicStyles.socialButtonText}>Sign in with Google</Text>
//             </TouchableOpacity>

   

//             {/* Sign Up Link */}
//             <View style={dynamicStyles.signUpContainer}>
//               <Text style={dynamicStyles.signUpText}>Don't have an account? </Text>
//               <TouchableOpacity onPress={()=>navigation.navigate('Signup')} activeOpacity={0.7}>
//                 <Text style={dynamicStyles.signUpLink}>Sign Up</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// };

// const createStyles = (theme) => StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: theme.background.primary,
//   },
//   keyboardAvoid: {
//     flex: 1,
//   },
//   scrollContent: {
//     flexGrow: 1,
//     paddingHorizontal: 24,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'flex-end',
//     alignItems: 'center',
//     paddingTop: 20,
//     paddingBottom: 10,
//   },
//   themeToggleContainer: {
//     alignItems: 'flex-end',
//   },
//   welcomeSection: {
//     paddingTop: 40,
//     paddingBottom: 50,
//   },
//   welcomeTitle: {
//     fontSize: 32,
//     fontWeight: 'bold',
//     fontFamily:'Poppins',
//     color: theme.text.primary,
//     marginBottom: 12,
//     lineHeight: 40,
//   },
//   welcomeSubtitle: {
//     fontSize: 16,
//     color: theme.text.secondary,
//     fontWeight: '400',
//   },
//   formContainer: {
//     flex: 1,
//   },
//   forgotPasswordContainer: {
//     alignItems: 'flex-end',
//     marginBottom: 24,
//   },
//   forgotPasswordText: {
//     color: theme.text.accent || theme.button.primary.background,
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   signInButton: {
//     height: 56,
//     backgroundColor: theme.button.primary.background,
//     borderRadius: 12,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 32,
//     shadowColor: theme.button.primary.shadow,
//     shadowOffset: {
//       width: 0,
//       height: 4,
//     },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 8,
//   },
//   buttonDisabled: {
//     opacity: 0.7,
//   },
//   signInButtonText: {
//     color: theme.button.primary.text,
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   dividerContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginVertical: 24,
//   },
//   dividerLine: {
//     flex: 1,
//     height: 1,
//     backgroundColor: theme.input.border,
//   },
//   dividerText: {
//     color: theme.text.muted,
//     paddingHorizontal: 16,
//     fontSize: 14,
//   },
//   socialButton: {
//     height: 56,
//     backgroundColor: theme.button.social.background,
//     borderWidth: 1,
//     borderColor: theme.button.social.border,
//     borderRadius: 12,
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 16,
//     shadowColor: theme.button.social.shadow,
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   socialButtonText: {
//     color: theme.button.social.text,
//     fontSize: 16,
//     fontWeight: '500',
//     marginLeft: 12,
//   },
//   signUpContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingTop: 24,
//     paddingBottom: 32,
//   },
//   signUpText: {
//     color: theme.text.secondary,
//     fontSize: 16,
//   },
//   signUpLink: {
//     color: theme.text.accent || theme.button.primary.background,
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });

// const styles = StyleSheet.create({
//   iconPlaceholder: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f3f4f6',
//   },
//   iconText: {
//     fontWeight: 'bold',
//   },
// });

// export default LoginScreen;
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
import { useNavigation } from '@react-navigation/native';
import { authAPI, supabase } from '../config/supabase';

// Icon components (replace with actual icons from react-native-vector-icons)
const GoogleIcon = ({ size = 20 }) => (
  <View style={[styles.iconPlaceholder, { width: size, height: size, borderRadius: size / 2 }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.6 }]}>G</Text>
  </View>
);

const FacebookIcon = ({ size = 20 }) => (
  <View style={[styles.iconPlaceholder, { 
    width: size, 
    height: size, 
    borderRadius: size / 2,
    backgroundColor: '#1877F2' 
  }]}>
    <Text style={[styles.iconText, { fontSize: size * 0.6, color: '#ffffff' }]}>f</Text>
  </View>
);

const LoginScreen = () => {
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();
  const { signIn, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  // Validation function
  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const { user, session, error } = await signIn(email, password);
      
      if (error) {
        Alert.alert('Sign In Error', error);
        return;
      }

      if (user && session) {
        // Navigation will be handled automatically by RootStack
        // since user state will change and trigger re-render
        console.log('User signed in successfully:', user.email);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      console.error('Login error:', error);
    }
  };

  const handleSocialLogin = (platform) => {
    Alert.alert('Info', `${platform} login coming soon!`);
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgetPassword');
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
      

          {/* Welcome Section */}
          <View style={dynamicStyles.welcomeSection}>
            <Text style={dynamicStyles.welcomeTitle}>
              Welcome back{'\n'}to Wall Nyc! <Image source={isDark ? require('../../assets/logolight.png'): require('../../assets/logodark.png')} style={{ paddingTop: 15, width: 34, height: 34}}/>
            </Text>
            <Text style={dynamicStyles.welcomeSubtitle}>
              Login to Your Existing Account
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
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (errors.password) {
                  setErrors(prev => ({ ...prev, password: null }));
                }
              }}
              placeholder="Enter your password"
              secureTextEntry={true}
              leftIcon="lock"
              showPasswordToggle={true}
              error={errors.password}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Forgot Password */}
            <TouchableOpacity 
              style={dynamicStyles.forgotPasswordContainer}
              onPress={handleForgotPassword}
              activeOpacity={0.7}
            >
              <Text style={dynamicStyles.forgotPasswordText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <TouchableOpacity
              style={[dynamicStyles.signInButton, loading && dynamicStyles.buttonDisabled]}
              onPress={handleSignIn}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={dynamicStyles.signInButtonText}>
                {loading ? 'Signing In...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={dynamicStyles.dividerContainer}>
              <View style={dynamicStyles.dividerLine} />
              <Text style={dynamicStyles.dividerText}>Or</Text>
              <View style={dynamicStyles.dividerLine} />
            </View>

            {/* Social Login Buttons */}
            <TouchableOpacity
              style={dynamicStyles.socialButton}
              onPress={() => handleSocialLogin('Google')}
              activeOpacity={0.8}
              disabled={loading}
            >
              <GoogleIcon size={20} />
              <Text style={dynamicStyles.socialButtonText}>Sign in with Google</Text>
            </TouchableOpacity>

            {/* Sign Up Link */}
            <View style={dynamicStyles.signUpContainer}>
              <Text style={dynamicStyles.signUpText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')} activeOpacity={0.7}>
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
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  themeToggleContainer: {
    alignItems: 'flex-end',
  },
  welcomeSection: {
    paddingTop: 40,
    paddingBottom: 50,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    fontFamily:'Poppins',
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
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: theme.text.accent || theme.button.primary.background,
    fontSize: 14,
    fontWeight: '500',
  },
  signInButton: {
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
  signInButtonText: {
    color: theme.button.primary.text,
    fontSize: 16,
    fontWeight: '600',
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
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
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
});

const styles = StyleSheet.create({
  iconPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  iconText: {
    fontWeight: 'bold',
  },
});

export default LoginScreen;
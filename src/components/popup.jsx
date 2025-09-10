import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeProvider';


const { width, height } = Dimensions.get('window');

const ConfirmEmailPopup = ({ visible, email, onClose, onResendEmail }) => {
  const { theme } = useTheme();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [resendLoading, setResendLoading] = useState(false);

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleResendEmail = async () => {
    setResendLoading(true);
    try {
      await onResendEmail();
    } catch (error) {
      Alert.alert('Error', 'Failed to resend confirmation email');
    } finally {
      setResendLoading(false);
    }
  };

  const dynamicStyles = createStyles(theme);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <Animated.View 
        style={[
          dynamicStyles.overlay,
          {
            opacity: fadeAnim,
          }
        ]}
      >
        <TouchableOpacity 
          style={dynamicStyles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        >
          <Animated.View 
            style={[
              dynamicStyles.popup,
              {
                transform: [
                  { scale: scaleAnim },
                ],
              }
            ]}
            onStartShouldSetResponder={() => true}
          >
            {/* Success Icon */}
            <View style={dynamicStyles.iconContainer}>
              <View style={dynamicStyles.iconCircle}>
                <Text style={dynamicStyles.iconText}>📧</Text>
              </View>
              <View style={dynamicStyles.checkmarkCircle}>
                <Text style={dynamicStyles.checkmark}>✓</Text>
              </View>
            </View>

            {/* Title */}
            <Text style={dynamicStyles.title}>Verify Your Email</Text>

            {/* Message */}
            <Text style={dynamicStyles.message}>
              We've sent a verification link to:
            </Text>
            <Text style={dynamicStyles.email}>{email}</Text>

            {/* Instructions */}
            <View style={dynamicStyles.instructionsContainer}>
              <Text style={dynamicStyles.instructionsTitle}>Next Steps:</Text>
              <View style={dynamicStyles.instructionItem}>
                <Text style={dynamicStyles.stepNumber}>1.</Text>
                <Text style={dynamicStyles.stepText}>Check your email inbox</Text>
              </View>
              <View style={dynamicStyles.instructionItem}>
                <Text style={dynamicStyles.stepNumber}>2.</Text>
                <Text style={dynamicStyles.stepText}>Click the verification link</Text>
              </View>
              <View style={dynamicStyles.instructionItem}>
                <Text style={dynamicStyles.stepNumber}>3.</Text>
                <Text style={dynamicStyles.stepText}>Return to sign in</Text>
              </View>
            </View>

            {/* Warning */}
            <View style={dynamicStyles.warningContainer}>
              <Text style={dynamicStyles.warningIcon}>⚠️</Text>
              <Text style={dynamicStyles.warningText}>
                Check your spam folder if you don't see the email within a few minutes.
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={dynamicStyles.buttonContainer}>
              <TouchableOpacity
                style={[
                  dynamicStyles.resendButton,
                  resendLoading && dynamicStyles.buttonDisabled
                ]}
                onPress={handleResendEmail}
                disabled={resendLoading}
                activeOpacity={0.8}
              >
                <Text style={dynamicStyles.resendButtonText}>
                  {resendLoading ? 'Resending...' : 'Resend Email'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={dynamicStyles.continueButton}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={dynamicStyles.continueButtonText}>
                  Continue to Sign In
                </Text>
              </TouchableOpacity>
            </View>

            {/* Close button */}
            <TouchableOpacity
              style={dynamicStyles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={dynamicStyles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  popup: {
    width: Math.min(width - 40, 400),
    backgroundColor: theme.background.primary,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 1,
    borderColor: theme.input.border,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.button.primary.background + '20',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: theme.button.primary.background + '30',
  },
  iconText: {
    fontSize: 36,
  },
  checkmarkCircle: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: theme.background.primary,
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.text.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: theme.text.secondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  email: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.button.primary.background,
    textAlign: 'center',
    marginBottom: 24,
  },
  instructionsContainer: {
    width: '100%',
    backgroundColor: theme.background.secondary,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text.primary,
    marginBottom: 16,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.button.primary.background,
    width: 24,
    marginRight: 8,
  },
  stepText: {
    fontSize: 15,
    color: theme.text.secondary,
    flex: 1,
    lineHeight: 22,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
    width: '100%',
  },
  warningIcon: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  warningText: {
    fontSize: 14,
    color: '#92400E',
    flex: 1,
    lineHeight: 20,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  resendButton: {
    height: 50,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.button.primary.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  resendButtonText: {
    color: theme.button.primary.background,
    fontSize: 16,
    fontWeight: '600',
  },
  continueButton: {
    height: 50,
    backgroundColor: theme.button.primary.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.button.primary.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  continueButtonText: {
    color: theme.button.primary.text,
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: theme.text.secondary,
    fontWeight: '300',
  },
});

export default ConfirmEmailPopup;
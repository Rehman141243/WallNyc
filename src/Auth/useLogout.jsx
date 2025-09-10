
import { Alert } from 'react-native';
import { useAuth } from '../context/AuthProvider';

export const useLogout = () => {
  const { signOut, loading } = useAuth();

  const logout = async (showConfirmation = true) => {
    if (showConfirmation) {
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Sign Out',
            style: 'destructive',
            onPress: async () => {
              const { error } = await signOut();
              if (error) {
                Alert.alert('Error', 'Failed to sign out. Please try again.');
              }
            },
          },
        ],
        { cancelable: true }
      );
    } else {
      const { error } = await signOut();
      if (error) {
        Alert.alert('Error', 'Failed to sign out. Please try again.');
      }
    }
  };

  return { logout, loading };
};
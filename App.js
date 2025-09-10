import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { ThemeProvider } from './src/context/ThemeProvider';
import { AuthProvider } from './src/context/AuthProvider';
import RootStack from './src/RootStack';

export default function App() {
  return (
 <ThemeProvider>
  <AuthProvider>
    <RootStack/>
  </AuthProvider>
 </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

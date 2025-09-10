// import { StyleSheet, Text, View } from 'react-native'
// import React from 'react'
// import { NavigationContainer } from '@react-navigation/native'
// import { createNativeStackNavigator } from '@react-navigation/native-stack'
// import RootAuth from './Auth/RootAuth'

// const RootStack = () => {
//     const Stack= createNativeStackNavigator();
//   return (
//     <NavigationContainer>
    
//     <Stack.Navigator  screenOptions={{headerShown:false}} >
// <Stack.Screen name='RootAuth' component={RootAuth}/>
//     </Stack.Navigator>
    
//     </NavigationContainer>
//   )
// }

// export default RootStack

// const styles = StyleSheet.create({})

import React from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import RootAuth from './Auth/RootAuth';
import Home from './Home/Home';
import { useAuth } from './context/AuthProvider';
import { useTheme } from './context/ThemeProvider';

const RootStack = () => {
  const Stack = createNativeStackNavigator();
  const { user, loading } = useAuth();
  const { theme } = useTheme();

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background.primary }]}>
        <ActivityIndicator 
          size="large" 
          color={theme.button.primary.background} 
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // User is authenticated - show main app screens
          <Stack.Screen name="Home" component={Home} />
        ) : (
          // User is not authenticated - show auth screens
          <Stack.Screen name="RootAuth" component={RootAuth} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RootStack;
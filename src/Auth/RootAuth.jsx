import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import LoginScreen from './login'
import SignUpScreen from './Signup'
import ForgotPasswordScreen from './ForgetPassword'
import Home from '../Home/Home'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

const RootAuth = () => {
    const AuthStack=createNativeStackNavigator();
  return (


     <AuthStack.Navigator screenOptions={{headerShown:false}}>
      <AuthStack.Screen name='Login'  component={LoginScreen}/>
        <AuthStack.Screen name='Signup'  component={SignUpScreen}/>
          <AuthStack.Screen name='ForgetPassword'  component={ForgotPasswordScreen}/>
      </AuthStack.Navigator>

  )
}

export default RootAuth

const styles = StyleSheet.create({})
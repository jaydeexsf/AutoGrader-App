import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import RubricSelectionScreen from './src/screens/RubricSelectionScreen';
import UploadWorkflowScreen from './src/screens/UploadWorkflowScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ProcessingStatusScreen from './src/screens/ProcessingStatusScreen';
import { AuthProvider } from './src/context/AuthContext';
import { GradingProvider } from './src/context/GradingContext';

const Stack = createStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <AuthProvider>
        <GradingProvider>
          <NavigationContainer>
            <StatusBar style="auto" />
            <Stack.Navigator
              initialRouteName="Login"
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#6200ee',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            >
              <Stack.Screen 
                name="Login" 
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="Dashboard" 
                component={DashboardScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="Settings" 
                component={SettingsScreen}
                options={{ title: 'Settings' }}
              />
              <Stack.Screen 
                name="RubricSelection" 
                component={RubricSelectionScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="UploadWorkflow" 
                component={UploadWorkflowScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="Reports" 
                component={ReportsScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="ProcessingStatus" 
                component={ProcessingStatusScreen} 
                options={{ headerShown: false }} 
              />
            </Stack.Navigator>
          </NavigationContainer>
        </GradingProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

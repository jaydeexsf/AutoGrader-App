import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  TextInput,
  Switch,
  Divider,
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OCRService from '../services/OCRService';
import AIService from '../services/AIService';

const SettingsScreen = ({ navigation }) => {
  const [settings, setSettings] = useState({
    googleVisionApiKey: '',
    deepSeekApiKey: '',
    useRealAPIs: false,
    autoGrading: true,
    confidenceThreshold: 0.7,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('appSettings');
      if (saved) {
        const parsedSettings = JSON.parse(saved);
        setSettings(parsedSettings);
        
        // Apply API keys to services
        if (parsedSettings.googleVisionApiKey) {
          OCRService.setApiKey(parsedSettings.googleVisionApiKey);
        }
        if (parsedSettings.deepSeekApiKey) {
          AIService.setApiKey(parsedSettings.deepSeekApiKey);
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      await AsyncStorage.setItem('appSettings', JSON.stringify(settings));
      
      // Apply API keys to services
      OCRService.setApiKey(settings.googleVisionApiKey);
      AIService.setApiKey(settings.deepSeekApiKey);
      
      Alert.alert('Success', 'Settings saved successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const testGoogleVisionAPI = async () => {
    if (!settings.googleVisionApiKey.trim()) {
      Alert.alert('Error', 'Please enter Google Vision API key first');
      return;
    }

    setLoading(true);
    try {
      OCRService.setApiKey(settings.googleVisionApiKey);
      // Test with a simple request (you would need a test image)
      Alert.alert('Info', 'API key format appears valid. Test with actual image upload to verify.');
    } catch (error) {
      Alert.alert('Error', 'Failed to validate API key');
    } finally {
      setLoading(false);
    }
  };

  const testDeepSeekAPI = async () => {
    if (!settings.deepSeekApiKey.trim()) {
      Alert.alert('Error', 'Please enter DeepSeek API key first');
      return;
    }

    setLoading(true);
    try {
      AIService.setApiKey(settings.deepSeekApiKey);
      const result = await AIService.callDeepSeekAPI('Test message', 'You are a helpful assistant.');
      
      if (result.success) {
        Alert.alert('Success', 'DeepSeek API connection successful!');
      } else {
        Alert.alert('Error', 'Failed to connect to DeepSeek API');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to test DeepSeek API');
    } finally {
      setLoading(false);
    }
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSettings({
              googleVisionApiKey: '',
              deepSeekApiKey: '',
              useRealAPIs: false,
              autoGrading: true,
              confidenceThreshold: 0.7,
            });
          },
        },
      ]
    );
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>API Configuration</Title>
          <Text style={styles.description}>
            Configure your API keys for enhanced functionality. Leave blank to use demo mode.
          </Text>
          
          <TextInput
            label="Google Vision API Key"
            value={settings.googleVisionApiKey}
            onChangeText={(text) => updateSetting('googleVisionApiKey', text)}
            mode="outlined"
            style={styles.input}
            secureTextEntry
            right={
              <TextInput.Icon 
                icon="test-tube" 
                onPress={testGoogleVisionAPI}
                disabled={loading}
              />
            }
          />
          
          <TextInput
            label="DeepSeek API Key"
            value={settings.deepSeekApiKey}
            onChangeText={(text) => updateSetting('deepSeekApiKey', text)}
            mode="outlined"
            style={styles.input}
            secureTextEntry
            right={
              <TextInput.Icon 
                icon="test-tube" 
                onPress={testDeepSeekAPI}
                disabled={loading}
              />
            }
          />
          
          <Text style={styles.helpText}>
            Get your Google Vision API key from Google Cloud Console.
            Get your DeepSeek API key from DeepSeek platform.
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Grading Settings</Title>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Auto Grading</Text>
              <Text style={styles.settingDescription}>
                Automatically grade papers after OCR extraction
              </Text>
            </View>
            <Switch
              value={settings.autoGrading}
              onValueChange={(value) => updateSetting('autoGrading', value)}
            />
          </View>
          
          <Divider style={styles.divider} />
          
          <Text style={styles.settingTitle}>OCR Confidence Threshold</Text>
          <Text style={styles.settingDescription}>
            Minimum confidence level for OCR text extraction (0.1 - 1.0)
          </Text>
          <TextInput
            value={settings.confidenceThreshold.toString()}
            onChangeText={(text) => {
              const value = parseFloat(text);
              if (!isNaN(value) && value >= 0.1 && value <= 1.0) {
                updateSetting('confidenceThreshold', value);
              }
            }}
            mode="outlined"
            style={styles.thresholdInput}
            keyboardType="decimal-pad"
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>App Information</Title>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version:</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Demo Mode:</Text>
            <Text style={styles.infoValue}>
              {(!settings.googleVisionApiKey || !settings.deepSeekApiKey) ? 'Active' : 'Inactive'}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>OCR Service:</Text>
            <Text style={styles.infoValue}>
              {settings.googleVisionApiKey ? 'Google Vision API' : 'Simulated'}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>AI Grading:</Text>
            <Text style={styles.infoValue}>
              {settings.deepSeekApiKey ? 'DeepSeek API' : 'Simulated'}
            </Text>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.actionButtons}>
        <Button
          mode="outlined"
          onPress={resetSettings}
          style={styles.actionButton}
        >
          Reset to Default
        </Button>
        
        <Button
          mode="contained"
          onPress={saveSettings}
          style={styles.actionButton}
          loading={loading}
          disabled={loading}
        >
          Save Settings
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  description: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  helpText: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 8,
    fontStyle: 'italic',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    opacity: 0.7,
  },
  divider: {
    marginVertical: 16,
  },
  thresholdInput: {
    marginTop: 8,
    width: 100,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  infoLabel: {
    fontWeight: 'bold',
  },
  infoValue: {
    opacity: 0.7,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 40,
  },
  actionButton: {
    flex: 0.48,
  },
});

export default SettingsScreen;

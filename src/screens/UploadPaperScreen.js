import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import {
  Card,
  Title,
  Button,
  TextInput,
  Text,
  ActivityIndicator,
  Divider,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useGrading } from '../context/GradingContext';

const UploadPaperScreen = ({ navigation }) => {
  const [imageUri, setImageUri] = useState(null);
  const [studentInfo, setStudentInfo] = useState({
    rollNo: '',
    name: '',
    subject: '',
  });
  const [loading, setLoading] = useState(false);
  const { initializeNewStudent, updateCurrentStudent, setCurrentPaper } = useGrading();

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera roll permissions are required to select images.');
      return false;
    }
    return true;
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permissions are required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const validateInputs = () => {
    if (!imageUri) {
      Alert.alert('Error', 'Please select or capture a paper image');
      return false;
    }
    if (!studentInfo.rollNo.trim()) {
      Alert.alert('Error', 'Please enter student roll number');
      return false;
    }
    if (!studentInfo.name.trim()) {
      Alert.alert('Error', 'Please enter student name');
      return false;
    }
    if (!studentInfo.subject.trim()) {
      Alert.alert('Error', 'Please enter subject');
      return false;
    }
    return true;
  };

  const processPaper = async () => {
    if (!validateInputs()) return;

    setLoading(true);
    try {
      // Initialize new student
      const student = initializeNewStudent();
      
      // Update with form data
      updateCurrentStudent({
        ...studentInfo,
        paperImage: imageUri,
        processingStatus: 'processing',
      });

      // Set current paper for processing
      setCurrentPaper({
        uri: imageUri,
        studentInfo,
      });

      // Navigate to grading screen
      navigation.navigate('Grading');
    } catch (error) {
      Alert.alert('Error', 'Failed to process paper');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Upload Student Paper</Title>
          
          <View style={styles.uploadSection}>
            <Text style={styles.sectionTitle}>Paper Image</Text>
            
            {imageUri ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
                <Button
                  mode="outlined"
                  onPress={() => setImageUri(null)}
                  style={styles.removeButton}
                >
                  Remove Image
                </Button>
              </View>
            ) : (
              <View style={styles.uploadButtons}>
                <Button
                  mode="contained"
                  icon="camera"
                  onPress={takePhoto}
                  style={styles.uploadButton}
                >
                  Take Photo
                </Button>
                
                <Button
                  mode="outlined"
                  icon="image"
                  onPress={pickImage}
                  style={styles.uploadButton}
                >
                  Choose from Gallery
                </Button>
                
                <Button
                  mode="outlined"
                  icon="file-pdf-box"
                  onPress={pickDocument}
                  style={styles.uploadButton}
                >
                  Select PDF
                </Button>
              </View>
            )}
          </View>

          <Divider style={styles.divider} />

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Student Information</Text>
            
            <TextInput
              label="Roll Number"
              value={studentInfo.rollNo}
              onChangeText={(text) => setStudentInfo(prev => ({ ...prev, rollNo: text }))}
              mode="outlined"
              style={styles.input}
            />
            
            <TextInput
              label="Student Name"
              value={studentInfo.name}
              onChangeText={(text) => setStudentInfo(prev => ({ ...prev, name: text }))}
              mode="outlined"
              style={styles.input}
            />
            
            <TextInput
              label="Subject"
              value={studentInfo.subject}
              onChangeText={(text) => setStudentInfo(prev => ({ ...prev, subject: text }))}
              mode="outlined"
              style={styles.input}
            />
          </View>

          <Button
            mode="contained"
            onPress={processPaper}
            style={styles.processButton}
            disabled={loading}
            loading={loading}
          >
            {loading ? 'Processing...' : 'Process Paper'}
          </Button>
        </Card.Content>
      </Card>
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
    elevation: 4,
    marginBottom: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 20,
  },
  uploadSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#6200ee',
  },
  uploadButtons: {
    gap: 12,
  },
  uploadButton: {
    marginBottom: 8,
  },
  imageContainer: {
    alignItems: 'center',
  },
  previewImage: {
    width: 200,
    height: 250,
    borderRadius: 8,
    marginBottom: 12,
  },
  removeButton: {
    marginTop: 8,
  },
  divider: {
    marginVertical: 20,
  },
  formSection: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 12,
  },
  processButton: {
    marginTop: 20,
    paddingVertical: 8,
  },
});

export default UploadPaperScreen;

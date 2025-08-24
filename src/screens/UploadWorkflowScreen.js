import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  ActivityIndicator,
  IconButton,
  TextInput,
  Modal,
  Portal,
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { colors, commonStyles, spacing, shadows } from '../styles/theme';

const UploadWorkflowScreen = ({ navigation, route }) => {
  const { rubric, selectionId } = route.params;
  const { user } = useAuth();
  
  const [uploadMode, setUploadMode] = useState(null); // 'bulk' or 'individual'
  const [students, setStudents] = useState([]);
  const [currentStudentIndex, setCurrentStudentIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentId, setNewStudentId] = useState('');

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'Camera and photo library permissions are needed to upload student scripts.'
      );
    }
  };

  const selectUploadMode = (mode) => {
    setUploadMode(mode);
    if (mode === 'individual') {
      setShowStudentModal(true);
    }
  };

  const addStudent = () => {
    // Generate auto ID if not provided
    const studentId = newStudentId.trim() || `STU_${Date.now()}`;
    const studentName = newStudentName.trim() || `Student ${students.length + 1}`;

    const newStudent = {
      id: studentId,
      name: studentName,
      images: [],
      uploadedAt: new Date(),
    };

    setStudents([...students, newStudent]);
    setNewStudentName('');
    setNewStudentId('');
    setShowStudentModal(false);
  };

  const captureImage = async (studentIndex = null) => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        await processImage(result.assets[0], studentIndex);
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image');
    }
  };

  const selectFromGallery = async (studentIndex = null) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: uploadMode === 'bulk',
        quality: 0.8,
      });

      if (!result.canceled) {
        if (uploadMode === 'bulk') {
          for (const asset of result.assets) {
            await processImage(asset, null);
          }
        } else {
          await processImage(result.assets[0], studentIndex);
        }
      }
    } catch (error) {
      console.error('Error selecting from gallery:', error);
      Alert.alert('Error', 'Failed to select images');
    }
  };

  const processImage = async (imageAsset, studentIndex) => {
    try {
      setUploading(true);
      
      // Upload to Firebase Storage
      const response = await fetch(imageAsset.uri);
      const blob = await response.blob();
      
      const fileName = `scripts/${user.uid}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      const storageRef = ref(storage, fileName);
      
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      const imageData = {
        uri: downloadURL,
        localUri: imageAsset.uri,
        fileName,
        uploadedAt: new Date(),
      };

      if (uploadMode === 'bulk') {
        // For bulk upload, create a new student entry or add to existing
        const studentName = `Student_${Date.now()}`;
        const newStudent = {
          id: `STU_${Date.now()}`,
          name: studentName,
          images: [imageData],
          uploadedAt: new Date(),
        };
        setStudents(prev => [...prev, newStudent]);
      } else {
        // For individual upload, add to specific student
        setStudents(prev => {
          const updated = [...prev];
          if (updated[studentIndex]) {
            updated[studentIndex].images.push(imageData);
          }
          return updated;
        });
      }

    } catch (error) {
      console.error('Error processing image:', error);
      Alert.alert('Error', 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleProcessAll = async () => {
    if (students.length === 0) {
      Alert.alert('Error', 'No students to process');
      return;
    }

    const canProcess = students.every(student => student.images.length > 0);

    if (!canProcess) {
      Alert.alert('Error', 'All students must have at least one image');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Create batch data
      const batchData = {
        rubricId: rubric.id,
        rubricTitle: rubric.title,
        teacherId: user.uid,
        teacherName: user.displayName || user.email,
        students: students.map(student => ({
          ...student,
          processed: false,
          totalScore: 0,
          percentage: 0,
          sectionScores: {}
        })),
        totalStudents: students.length,
        processedStudents: 0,
        status: 'processing',
        createdAt: serverTimestamp(),
        maxMarks: rubric.totalMarks,
      };

      // Save batch to Firestore
      const batchRef = await addDoc(collection(db, 'gradingBatches'), batchData);
      
      Alert.alert(
        'Success',
        'All scripts uploaded successfully! Processing will begin shortly.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('ProcessingStatus', { 
              batchId: batchRef.id,
              rubric 
            }),
          },
        ]
      );

    } catch (error) {
      console.error('Error processing scripts:', error);
      Alert.alert('Error', 'Failed to process scripts');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeStudent = (index) => {
    Alert.alert(
      'Remove Student',
      'Are you sure you want to remove this student?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setStudents(prev => prev.filter((_, i) => i !== index));
          },
        },
      ]
    );
  };

  const StudentCard = ({ student, index }) => (
    <Card style={styles.studentCard}>
      <Card.Content>
        <View style={styles.studentHeader}>
          <View>
            <Text style={styles.studentName}>{student.name}</Text>
            <Text style={styles.studentId}>ID: {student.id}</Text>
          </View>
          <IconButton
            icon="delete"
            size={20}
            onPress={() => removeStudent(index)}
          />
        </View>
        
        <View style={styles.imagesContainer}>
          <Text style={styles.imagesTitle}>
            Pages: {student.images.length}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {student.images.map((image, imgIndex) => (
              <Image
                key={imgIndex}
                source={{ uri: image.localUri }}
                style={styles.thumbnailImage}
              />
            ))}
            <TouchableOpacity
              style={styles.addImageButton}
              onPress={() => captureImage(index)}
            >
              <IconButton icon="camera-plus" size={24} />
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Card.Content>
    </Card>
  );

  if (!uploadMode) {
    return (
      <LinearGradient
        colors={[colors.white1, colors.eerieBlack1]}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <IconButton
              icon="arrow-left"
              size={24}
              onPress={() => navigation.goBack()}
            />
            <Text style={styles.headerTitle}>Upload Scripts</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.content}>
            <Card style={styles.rubricInfo}>
              <Card.Content>
                <Text style={styles.rubricTitle}>{rubric.title}</Text>
                <Text style={styles.rubricSubject}>{rubric.subject}</Text>
                <Text style={styles.rubricMarks}>Total Marks: {rubric.totalMarks}</Text>
              </Card.Content>
            </Card>

            <Text style={styles.modeTitle}>Choose Upload Method</Text>

            <TouchableOpacity
              style={styles.modeCard}
              onPress={() => selectUploadMode('bulk')}
            >
              <Card style={styles.modeCardInner}>
                <Card.Content style={styles.modeContent}>
                  <IconButton icon="upload-multiple" size={48} />
                  <Text style={styles.modeCardTitle}>Bulk Upload</Text>
                  <Text style={styles.modeCardDescription}>
                    Upload multiple scripts at once. Great for processing many papers quickly.
                  </Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modeCard}
              onPress={() => selectUploadMode('individual')}
            >
              <Card style={styles.modeCardInner}>
                <Card.Content style={styles.modeContent}>
                  <IconButton icon="account-plus" size={48} />
                  <Text style={styles.modeCardTitle}>Student-by-Student</Text>
                  <Text style={styles.modeCardDescription}>
                    Add students individually and capture their scripts page by page.
                  </Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[colors.white1, colors.eerieBlack1]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <IconButton
            icon="arrow-left"
            size={24}
            onPress={() => setUploadMode(null)}
          />
          <Text style={styles.headerTitle}>
            {uploadMode === 'bulk' ? 'Bulk Upload' : 'Individual Upload'}
          </Text>
          {uploadMode === 'individual' && (
            <IconButton
              icon="plus"
              size={24}
              onPress={() => setShowStudentModal(true)}
            />
          )}
        </View>

        {uploading && (
          <View style={styles.progressContainer}>
            <ProgressBar progress={uploadProgress} color={colors.orangeYellowCrayola} />
            <Text style={styles.progressText}>Uploading...</Text>
          </View>
        )}

        <ScrollView style={styles.content}>
          {uploadMode === 'bulk' && (
            <View style={styles.bulkUploadContainer}>
              <Card style={styles.uploadCard}>
                <Card.Content>
                  <Text style={styles.uploadTitle}>Upload Script Images</Text>
                  <View style={styles.uploadButtons}>
                    <Button
                      mode="contained"
                      icon="camera"
                      onPress={() => captureImage()}
                      style={styles.uploadButton}
                    >
                      Take Photo
                    </Button>
                    <Button
                      mode="outlined"
                      icon="image-multiple"
                      onPress={() => selectFromGallery()}
                      style={styles.uploadButton}
                    >
                      Select Images
                    </Button>
                  </View>
                </Card.Content>
              </Card>
            </View>
          )}

          {students.map((student, index) => (
            <StudentCard key={student.id} student={student} index={index} />
          ))}

          {students.length > 0 && (
            <Button
              mode="contained"
              onPress={handleProcessAll}
              style={styles.processButton}
              disabled={!canProcess || processing}
              loading={processing}
            >
              {processing ? 'Processing with AI...' : 'Process All Scripts with AI'}
            </Button>
          )}
        </ScrollView>

        <Portal>
          <Modal
            visible={showStudentModal}
            onDismiss={() => setShowStudentModal(false)}
            contentContainerStyle={styles.modal}
          >
            <Text style={styles.modalTitle}>Add Student (Optional)</Text>
            <Text style={styles.modalDescription}>
              Student details are optional. AI will extract information from the answer sheet.
            </Text>
            <TextInput
              label="Student Name (Optional)"
              value={newStudentName}
              onChangeText={setNewStudentName}
              style={styles.modalInput}
              placeholder="Leave blank for auto-detection"
            />
            <TextInput
              label="Student ID (Optional)"
              value={newStudentId}
              onChangeText={setNewStudentId}
              style={styles.modalInput}
              placeholder="Auto-generated if empty"
            />
            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setShowStudentModal(false)}
                style={styles.modalButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={addStudent}
                style={styles.modalButton}
              >
                Add Student
              </Button>
            </View>
          </Modal>
        </Portal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerTitle: {
    ...commonStyles.heading2,
    color: colors.jet,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  rubricInfo: {
    marginBottom: spacing.lg,
    ...shadows.shadow2,
  },
  rubricTitle: {
    ...commonStyles.heading3,
    marginBottom: spacing.xs,
  },
  rubricSubject: {
    ...commonStyles.body,
    color: colors.orangeYellowCrayola,
    marginBottom: spacing.xs,
  },
  rubricMarks: {
    ...commonStyles.body,
    color: colors.smokyBlack,
  },
  modeTitle: {
    ...commonStyles.heading3,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  modeCard: {
    marginBottom: spacing.md,
  },
  modeCardInner: {
    ...shadows.shadow2,
  },
  modeContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  modeCardTitle: {
    ...commonStyles.heading3,
    marginBottom: spacing.sm,
  },
  modeCardDescription: {
    ...commonStyles.body,
    textAlign: 'center',
    color: colors.smokyBlack,
  },
  progressContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  progressText: {
    ...commonStyles.caption,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  bulkUploadContainer: {
    marginBottom: spacing.lg,
  },
  uploadCard: {
    ...shadows.shadow2,
  },
  uploadTitle: {
    ...commonStyles.heading3,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  uploadButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  uploadButton: {
    flex: 0.45,
  },
  studentCard: {
    marginBottom: spacing.md,
    ...shadows.shadow2,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  studentName: {
    ...commonStyles.heading3,
  },
  studentId: {
    ...commonStyles.body,
    color: colors.smokyBlack,
  },
  imagesContainer: {
    marginTop: spacing.sm,
  },
  imagesTitle: {
    ...commonStyles.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  thumbnailImage: {
    width: 60,
    height: 80,
    borderRadius: 8,
    marginRight: spacing.sm,
  },
  addImageButton: {
    width: 60,
    height: 80,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.orangeYellowCrayola,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processButton: {
    backgroundColor: colors.orangeYellowCrayola,
    marginVertical: spacing.lg,
  },
  modal: {
    backgroundColor: colors.white1,
    padding: spacing.lg,
    margin: spacing.lg,
    borderRadius: 12,
  },
  modalTitle: {
    ...commonStyles.heading3,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  modalDescription: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  modalInput: {
    marginBottom: spacing.md,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 0.4,
  },
});

export default UploadWorkflowScreen;

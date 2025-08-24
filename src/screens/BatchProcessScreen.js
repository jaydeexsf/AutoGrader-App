import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  ProgressBar,
  Chip,
  FAB,
  IconButton,
} from 'react-native-paper';
import * as DocumentPicker from 'expo-document-picker';
import { useGrading } from '../context/GradingContext';
import OCRService from '../services/OCRService';
import AIService from '../services/AIService';

const BatchProcessScreen = ({ navigation }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [currentFile, setCurrentFile] = useState(0);
  const [processedResults, setProcessedResults] = useState([]);
  const { finishStudent, initializeNewStudent, updateCurrentStudent } = useGrading();

  const selectFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setSelectedFiles(result.assets);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select files');
    }
  };

  const removeFile = (index) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);
  };

  const processBatch = async () => {
    if (selectedFiles.length === 0) {
      Alert.alert('Error', 'Please select files to process');
      return;
    }

    setProcessing(true);
    setCurrentFile(0);
    setProcessedResults([]);

    const results = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      setCurrentFile(i + 1);
      const file = selectedFiles[i];

      try {
        // Initialize new student for each file
        const student = initializeNewStudent();
        
        // Extract filename as student info (you might want to improve this)
        const fileName = file.name.replace(/\.[^/.]+$/, "");
        const studentInfo = parseStudentInfoFromFilename(fileName);

        updateCurrentStudent({
          ...studentInfo,
          paperImage: file.uri,
          processingStatus: 'processing',
        });

        // OCR Extraction
        const ocrResult = await OCRService.extractText(file.uri);
        if (!ocrResult.success) {
          results.push({
            fileName: file.name,
            status: 'failed',
            error: ocrResult.error,
          });
          continue;
        }

        updateCurrentStudent({
          extractedText: ocrResult.extractedText,
        });

        // Question Detection
        const detectionResult = await AIService.detectQuestions(ocrResult.extractedText);
        if (!detectionResult.success) {
          results.push({
            fileName: file.name,
            status: 'failed',
            error: detectionResult.error,
          });
          continue;
        }

        updateCurrentStudent({
          questionsDetected: detectionResult.questionsDetected,
          questionsAnswered: detectionResult.questionsAnswered,
          autoFlaggedNotes: detectionResult.autoFlaggedNotes,
        });

        // AI Grading
        const gradingResult = await AIService.gradeQuestions(detectionResult.questions);
        if (!gradingResult.success) {
          results.push({
            fileName: file.name,
            status: 'failed',
            error: gradingResult.error,
          });
          continue;
        }

        const grade = calculateGrade(gradingResult.totalMarks, gradingResult.maxMarks);
        
        updateCurrentStudent({
          questions: gradingResult.gradedQuestions,
          totalMarks: gradingResult.totalMarks,
          grade: grade,
          processingStatus: 'completed',
        });

        // Finish student (add to class record)
        await finishStudent();

        results.push({
          fileName: file.name,
          status: 'success',
          studentInfo,
          totalMarks: gradingResult.totalMarks,
          grade,
          questionsDetected: detectionResult.questionsDetected,
        });

      } catch (error) {
        results.push({
          fileName: file.name,
          status: 'failed',
          error: error.message,
        });
      }
    }

    setProcessedResults(results);
    setProcessing(false);
    setCurrentFile(0);

    const successCount = results.filter(r => r.status === 'success').length;
    Alert.alert(
      'Batch Processing Complete',
      `Successfully processed ${successCount} out of ${results.length} files.`
    );
  };

  const parseStudentInfoFromFilename = (fileName) => {
    // Simple filename parsing - you might want to improve this
    // Expected format: "RollNo_StudentName_Subject" or similar
    const parts = fileName.split('_');
    
    return {
      rollNo: parts[0] || `AUTO_${Date.now()}`,
      name: parts[1] || 'Unknown Student',
      subject: parts[2] || 'Unknown Subject',
    };
  };

  const calculateGrade = (totalMarks, maxMarks) => {
    const percentage = (totalMarks / maxMarks) * 100;
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  };

  const renderFileItem = ({ item, index }) => (
    <Card style={styles.fileCard}>
      <Card.Content>
        <View style={styles.fileHeader}>
          <Text style={styles.fileName}>{item.name}</Text>
          <IconButton
            icon="close"
            size={20}
            onPress={() => removeFile(index)}
          />
        </View>
        <Text style={styles.fileSize}>
          Size: {(item.size / 1024 / 1024).toFixed(2)} MB
        </Text>
      </Card.Content>
    </Card>
  );

  const renderResultItem = ({ item }) => (
    <Card style={styles.resultCard}>
      <Card.Content>
        <View style={styles.resultHeader}>
          <Text style={styles.fileName}>{item.fileName}</Text>
          <Chip 
            mode="outlined" 
            style={[
              styles.statusChip,
              { backgroundColor: item.status === 'success' ? '#e8f5e8' : '#ffeaea' }
            ]}
          >
            {item.status}
          </Chip>
        </View>
        
        {item.status === 'success' ? (
          <View style={styles.successInfo}>
            <Text>Student: {item.studentInfo.name}</Text>
            <Text>Roll No: {item.studentInfo.rollNo}</Text>
            <Text>Questions: {item.questionsDetected}</Text>
            <Text>Marks: {item.totalMarks} | Grade: {item.grade}</Text>
          </View>
        ) : (
          <Text style={styles.errorText}>{item.error}</Text>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>Batch Processing</Title>
            <Text style={styles.description}>
              Select multiple paper images or PDFs to process automatically.
              Files should be named: RollNo_StudentName_Subject for best results.
            </Text>
            
            <Button
              mode="contained"
              icon="file-multiple"
              onPress={selectFiles}
              style={styles.selectButton}
            >
              Select Files ({selectedFiles.length})
            </Button>
          </Card.Content>
        </Card>

        {selectedFiles.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Selected Files</Title>
              <FlatList
                data={selectedFiles}
                renderItem={renderFileItem}
                keyExtractor={(item, index) => index.toString()}
                scrollEnabled={false}
              />
              
              <Button
                mode="contained"
                onPress={processBatch}
                style={styles.processButton}
                disabled={processing}
                loading={processing}
              >
                {processing ? 'Processing...' : 'Process All Files'}
              </Button>
            </Card.Content>
          </Card>
        )}

        {processing && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Processing Progress</Title>
              <Text>Processing file {currentFile} of {selectedFiles.length}</Text>
              <ProgressBar 
                progress={currentFile / selectedFiles.length} 
                style={styles.progressBar}
              />
            </Card.Content>
          </Card>
        )}

        {processedResults.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Processing Results</Title>
              <FlatList
                data={processedResults}
                renderItem={renderResultItem}
                keyExtractor={(item, index) => index.toString()}
                scrollEnabled={false}
              />
              
              <Button
                mode="outlined"
                icon="file-document"
                onPress={() => navigation.navigate('ClassReport')}
                style={styles.viewReportButton}
              >
                View Class Report
              </Button>
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={selectFiles}
        disabled={processing}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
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
  selectButton: {
    marginTop: 8,
  },
  fileCard: {
    marginBottom: 8,
    elevation: 2,
  },
  fileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileName: {
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
  },
  fileSize: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  processButton: {
    marginTop: 16,
  },
  progressBar: {
    marginTop: 12,
    height: 8,
  },
  resultCard: {
    marginBottom: 8,
    elevation: 2,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusChip: {
    height: 24,
  },
  successInfo: {
    gap: 2,
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 12,
  },
  viewReportButton: {
    marginTop: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200ee',
  },
});

export default BatchProcessScreen;

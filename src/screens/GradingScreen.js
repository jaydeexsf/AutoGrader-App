import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  ActivityIndicator,
  Chip,
  TextInput,
  Divider,
} from 'react-native-paper';
import { useGrading } from '../context/GradingContext';
import OCRService from '../services/OCRService';
import AIService from '../services/AIService';

const GradingScreen = ({ navigation }) => {
  const { currentStudent, currentPaper, updateCurrentStudent, finishStudent, calculateGrade } = useGrading();
  const [processing, setProcessing] = useState(true);
  const [currentStep, setCurrentStep] = useState('OCR Extraction');
  const [questions, setQuestions] = useState([]);
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    if (currentPaper) {
      processPaper();
    }
  }, [currentPaper]);

  const processPaper = async () => {
    try {
      // Step 1: OCR Extraction
      setCurrentStep('OCR Extraction');
      const ocrResult = await OCRService.extractText(currentPaper.uri);
      
      if (!ocrResult.success) {
        Alert.alert('Error', ocrResult.error);
        return;
      }

      updateCurrentStudent({
        extractedText: ocrResult.extractedText,
      });

      // Step 2: Question Detection
      setCurrentStep('Question Detection');
      const detectionResult = await AIService.detectQuestions(ocrResult.extractedText);
      
      if (!detectionResult.success) {
        Alert.alert('Error', detectionResult.error);
        return;
      }

      updateCurrentStudent({
        questionsDetected: detectionResult.questionsDetected,
        questionsAnswered: detectionResult.questionsAnswered,
        autoFlaggedNotes: detectionResult.autoFlaggedNotes,
      });

      // Step 3: AI Grading
      setCurrentStep('AI Grading');
      const gradingResult = await AIService.gradeQuestions(detectionResult.questions);
      
      if (!gradingResult.success) {
        Alert.alert('Error', gradingResult.error);
        return;
      }

      const grade = calculateGrade(gradingResult.totalMarks, gradingResult.maxMarks);
      
      updateCurrentStudent({
        questions: gradingResult.gradedQuestions,
        totalMarks: gradingResult.totalMarks,
        grade: grade,
        processingStatus: 'completed',
      });

      setQuestions(gradingResult.gradedQuestions);
      setProcessing(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to process paper');
      setProcessing(false);
    }
  };

  const adjustMarks = (questionIndex, newMarks) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].marksAwarded = parseInt(newMarks) || 0;
    
    const totalMarks = updatedQuestions.reduce((sum, q) => sum + q.marksAwarded, 0);
    const maxMarks = updatedQuestions.reduce((sum, q) => sum + q.maxMarks, 0);
    const grade = calculateGrade(totalMarks, maxMarks);
    
    setQuestions(updatedQuestions);
    updateCurrentStudent({
      questions: updatedQuestions,
      totalMarks,
      grade,
    });
  };

  const handleFinishStudent = () => {
    Alert.alert(
      'Finish Student',
      'Are you sure you want to finish grading this student? The results will be added to the class record.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finish',
          onPress: async () => {
            await finishStudent();
            navigation.navigate('Dashboard');
          },
        },
      ]
    );
  };

  if (processing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>{currentStep}...</Text>
        <Text style={styles.loadingSubtext}>
          This may take a few moments
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Student Info Card */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Student Information</Title>
          <Text>Name: {currentStudent?.name}</Text>
          <Text>Roll No: {currentStudent?.rollNo}</Text>
          <Text>Subject: {currentStudent?.subject}</Text>
          
          <View style={styles.statsRow}>
            <Chip icon="help-circle">
              Questions: {currentStudent?.questionsDetected}
            </Chip>
            <Chip icon="check-circle">
              Answered: {currentStudent?.questionsAnswered}
            </Chip>
            <Chip icon="alert-circle">
              Flagged: {currentStudent?.autoFlaggedNotes}
            </Chip>
          </View>
        </Card.Content>
      </Card>

      {/* Paper Image */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Paper Image</Title>
          <Image 
            source={{ uri: currentStudent?.paperImage }} 
            style={styles.paperImage}
            resizeMode="contain"
          />
        </Card.Content>
      </Card>

      {/* Grading Results */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Grading Results</Title>
          <View style={styles.totalMarksContainer}>
            <Text style={styles.totalMarksText}>
              Total: {currentStudent?.totalMarks} marks
            </Text>
            <Chip mode="outlined" style={styles.gradeChip}>
              Grade: {currentStudent?.grade}
            </Chip>
          </View>
        </Card.Content>
      </Card>

      {/* Questions */}
      {questions.map((question, index) => (
        <Card key={index} style={styles.questionCard}>
          <Card.Content>
            <View style={styles.questionHeader}>
              <Text style={styles.questionNumber}>Q{question.number}</Text>
              <Chip mode="outlined" style={styles.typeChip}>
                {question.type}
              </Chip>
            </View>
            
            <Text style={styles.questionText}>{question.text}</Text>
            
            <Divider style={styles.divider} />
            
            <Text style={styles.answerLabel}>Student Answer:</Text>
            <Text style={styles.answerText}>{question.studentAnswer}</Text>
            
            <Divider style={styles.divider} />
            
            <View style={styles.gradingRow}>
              <View style={styles.marksContainer}>
                <Text>Marks: </Text>
                {editingQuestion === index ? (
                  <TextInput
                    value={question.marksAwarded.toString()}
                    onChangeText={(text) => adjustMarks(index, text)}
                    onBlur={() => setEditingQuestion(null)}
                    style={styles.marksInput}
                    keyboardType="numeric"
                    autoFocus
                  />
                ) : (
                  <Text
                    style={styles.marksText}
                    onPress={() => setEditingQuestion(index)}
                  >
                    {question.marksAwarded}/{question.maxMarks}
                  </Text>
                )}
              </View>
              
              <Button
                mode="outlined"
                compact
                onPress={() => setEditingQuestion(index)}
              >
                Adjust
              </Button>
            </View>
            
            <Text style={styles.feedback}>{question.feedback}</Text>
          </Card.Content>
        </Card>
      ))}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.actionButton}
        >
          Back to Upload
        </Button>
        
        <Button
          mode="contained"
          onPress={handleFinishStudent}
          style={styles.actionButton}
        >
          Finish Student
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    marginTop: 16,
    fontWeight: 'bold',
  },
  loadingSubtext: {
    fontSize: 14,
    marginTop: 8,
    opacity: 0.7,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  paperImage: {
    width: '100%',
    height: 300,
    marginTop: 12,
  },
  totalMarksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  totalMarksText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  gradeChip: {
    backgroundColor: '#e8f5e8',
  },
  questionCard: {
    marginBottom: 12,
    elevation: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  typeChip: {
    height: 24,
  },
  questionText: {
    fontSize: 14,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 8,
  },
  answerLabel: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  answerText: {
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  gradingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  marksContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  marksText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200ee',
    textDecorationLine: 'underline',
  },
  marksInput: {
    width: 60,
    height: 30,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#6200ee',
    borderRadius: 4,
  },
  feedback: {
    fontSize: 12,
    fontStyle: 'italic',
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

export default GradingScreen;

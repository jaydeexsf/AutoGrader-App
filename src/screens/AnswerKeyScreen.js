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
  Divider,
  FAB,
  IconButton,
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AnswerKeyScreen = ({ navigation }) => {
  const [answerKeys, setAnswerKeys] = useState([]);
  const [currentKey, setCurrentKey] = useState({
    subject: '',
    questions: [{ number: 1, answer: '', marks: 10, type: 'objective' }],
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    loadAnswerKeys();
  }, []);

  const loadAnswerKeys = async () => {
    try {
      const saved = await AsyncStorage.getItem('answerKeys');
      if (saved) {
        setAnswerKeys(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading answer keys:', error);
    }
  };

  const saveAnswerKeys = async (keys) => {
    try {
      await AsyncStorage.setItem('answerKeys', JSON.stringify(keys));
      setAnswerKeys(keys);
    } catch (error) {
      console.error('Error saving answer keys:', error);
    }
  };

  const addQuestion = () => {
    const newQuestion = {
      number: currentKey.questions.length + 1,
      answer: '',
      marks: 10,
      type: 'objective',
    };
    setCurrentKey(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion],
    }));
  };

  const updateQuestion = (index, field, value) => {
    const updatedQuestions = [...currentKey.questions];
    updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
    setCurrentKey(prev => ({ ...prev, questions: updatedQuestions }));
  };

  const removeQuestion = (index) => {
    const updatedQuestions = currentKey.questions.filter((_, i) => i !== index);
    setCurrentKey(prev => ({ ...prev, questions: updatedQuestions }));
  };

  const saveCurrentKey = () => {
    if (!currentKey.subject.trim()) {
      Alert.alert('Error', 'Please enter a subject name');
      return;
    }

    const keyId = Date.now().toString();
    const newKey = {
      id: keyId,
      ...currentKey,
      createdAt: new Date().toISOString(),
    };

    const updatedKeys = [...answerKeys, newKey];
    saveAnswerKeys(updatedKeys);
    
    // Reset form
    setCurrentKey({
      subject: '',
      questions: [{ number: 1, answer: '', marks: 10, type: 'objective' }],
    });
    setEditing(false);
    
    Alert.alert('Success', 'Answer key saved successfully');
  };

  const deleteAnswerKey = (keyId) => {
    Alert.alert(
      'Delete Answer Key',
      'Are you sure you want to delete this answer key?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedKeys = answerKeys.filter(key => key.id !== keyId);
            saveAnswerKeys(updatedKeys);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Create/Edit Answer Key */}
        {editing && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Create Answer Key</Title>
              
              <TextInput
                label="Subject"
                value={currentKey.subject}
                onChangeText={(text) => setCurrentKey(prev => ({ ...prev, subject: text }))}
                mode="outlined"
                style={styles.input}
              />

              <Text style={styles.sectionTitle}>Questions & Answers</Text>
              
              {currentKey.questions.map((question, index) => (
                <Card key={index} style={styles.questionCard}>
                  <Card.Content>
                    <View style={styles.questionHeader}>
                      <Text style={styles.questionNumber}>Q{question.number}</Text>
                      <IconButton
                        icon="delete"
                        size={20}
                        onPress={() => removeQuestion(index)}
                      />
                    </View>
                    
                    <TextInput
                      label="Correct Answer"
                      value={question.answer}
                      onChangeText={(text) => updateQuestion(index, 'answer', text)}
                      mode="outlined"
                      style={styles.input}
                      multiline
                    />
                    
                    <View style={styles.questionRow}>
                      <TextInput
                        label="Marks"
                        value={question.marks.toString()}
                        onChangeText={(text) => updateQuestion(index, 'marks', parseInt(text) || 0)}
                        mode="outlined"
                        style={styles.marksInput}
                        keyboardType="numeric"
                      />
                      
                      <Button
                        mode={question.type === 'objective' ? 'contained' : 'outlined'}
                        onPress={() => updateQuestion(index, 'type', 
                          question.type === 'objective' ? 'subjective' : 'objective')}
                        style={styles.typeButton}
                        compact
                      >
                        {question.type}
                      </Button>
                    </View>
                  </Card.Content>
                </Card>
              ))}
              
              <View style={styles.actionButtons}>
                <Button
                  mode="outlined"
                  icon="plus"
                  onPress={addQuestion}
                  style={styles.actionButton}
                >
                  Add Question
                </Button>
                
                <Button
                  mode="contained"
                  onPress={saveCurrentKey}
                  style={styles.actionButton}
                >
                  Save Key
                </Button>
              </View>
              
              <Button
                mode="text"
                onPress={() => setEditing(false)}
                style={styles.cancelButton}
              >
                Cancel
              </Button>
            </Card.Content>
          </Card>
        )}

        {/* Existing Answer Keys */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Saved Answer Keys</Title>
            
            {answerKeys.length === 0 ? (
              <Text style={styles.emptyText}>No answer keys created yet</Text>
            ) : (
              answerKeys.map((key) => (
                <Card key={key.id} style={styles.keyCard}>
                  <Card.Content>
                    <View style={styles.keyHeader}>
                      <Text style={styles.keySubject}>{key.subject}</Text>
                      <IconButton
                        icon="delete"
                        size={20}
                        onPress={() => deleteAnswerKey(key.id)}
                      />
                    </View>
                    
                    <Text style={styles.keyInfo}>
                      {key.questions.length} questions • Created: {new Date(key.createdAt).toLocaleDateString()}
                    </Text>
                    
                    <Divider style={styles.divider} />
                    
                    {key.questions.slice(0, 3).map((q, index) => (
                      <Text key={index} style={styles.previewQuestion}>
                        Q{q.number}: {q.answer.substring(0, 50)}{q.answer.length > 50 ? '...' : ''} ({q.marks} marks)
                      </Text>
                    ))}
                    
                    {key.questions.length > 3 && (
                      <Text style={styles.moreQuestions}>
                        +{key.questions.length - 3} more questions
                      </Text>
                    )}
                  </Card.Content>
                </Card>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => setEditing(true)}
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
  input: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    color: '#6200ee',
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
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  marksInput: {
    flex: 1,
  },
  typeButton: {
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  actionButton: {
    flex: 0.48,
  },
  cancelButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
    marginVertical: 20,
  },
  keyCard: {
    marginBottom: 12,
    elevation: 2,
  },
  keyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  keySubject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  keyInfo: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 8,
  },
  previewQuestion: {
    fontSize: 12,
    marginBottom: 4,
  },
  moreQuestions: {
    fontSize: 12,
    fontStyle: 'italic',
    opacity: 0.7,
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200ee',
  },
});

export default AnswerKeyScreen;

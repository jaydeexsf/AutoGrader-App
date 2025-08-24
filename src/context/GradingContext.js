import React, { createContext, useContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GradingContext = createContext();

export const useGrading = () => {
  const context = useContext(GradingContext);
  if (!context) {
    throw new Error('useGrading must be used within a GradingProvider');
  }
  return context;
};

export const GradingProvider = ({ children }) => {
  const [classRecord, setClassRecord] = useState([]);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [currentPaper, setCurrentPaper] = useState(null);

  const initializeNewStudent = () => {
    const student = {
      id: Date.now().toString(),
      rollNo: '',
      name: '',
      subject: '',
      date: new Date().toISOString().split('T')[0],
      questionsDetected: 0,
      questionsAnswered: 0,
      autoFlaggedNotes: 0,
      questions: [],
      totalMarks: 0,
      grade: '',
      paperImage: null,
      extractedText: '',
      processingStatus: 'pending', // pending, processing, completed
    };
    setCurrentStudent(student);
    return student;
  };

  const updateCurrentStudent = (updates) => {
    setCurrentStudent(prev => ({ ...prev, ...updates }));
  };

  const finishStudent = async () => {
    if (!currentStudent) return;

    const updatedRecord = [...classRecord, currentStudent];
    setClassRecord(updatedRecord);
    
    // Save to AsyncStorage
    try {
      await AsyncStorage.setItem('classRecord', JSON.stringify(updatedRecord));
    } catch (error) {
      console.error('Error saving class record:', error);
    }

    // Reset current student
    setCurrentStudent(null);
    setCurrentPaper(null);
  };

  const loadClassRecord = async () => {
    try {
      const saved = await AsyncStorage.getItem('classRecord');
      if (saved) {
        setClassRecord(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading class record:', error);
    }
  };

  const clearClassRecord = async () => {
    try {
      await AsyncStorage.removeItem('classRecord');
      setClassRecord([]);
    } catch (error) {
      console.error('Error clearing class record:', error);
    }
  };

  const calculateGrade = (totalMarks, maxMarks = 100) => {
    const percentage = (totalMarks / maxMarks) * 100;
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  };

  const value = {
    classRecord,
    currentStudent,
    currentPaper,
    setCurrentPaper,
    initializeNewStudent,
    updateCurrentStudent,
    finishStudent,
    loadClassRecord,
    clearClassRecord,
    calculateGrade,
  };

  return (
    <GradingContext.Provider value={value}>
      {children}
    </GradingContext.Provider>
  );
};

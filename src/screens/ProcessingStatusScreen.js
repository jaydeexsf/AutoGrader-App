import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  ActivityIndicator,
  IconButton,
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { colors, commonStyles, spacing, shadows } from '../styles/theme';

const ProcessingStatusScreen = ({ navigation, route }) => {
  const { batchId, rubric } = route.params;
  const [batchData, setBatchData] = useState(null);
  const [processing, setProcessing] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'gradingBatches', batchId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setBatchData(data);
        
        // Calculate progress
        const totalStudents = data.students?.length || 0;
        const processedStudents = data.students?.filter(s => s.processed)?.length || 0;
        const currentProgress = totalStudents > 0 ? processedStudents / totalStudents : 0;
        setProgress(currentProgress);
        
        // Check if processing is complete
        if (data.status === 'completed' || currentProgress === 1) {
          setProcessing(false);
        }
      }
    });

    return () => unsubscribe();
  }, [batchId]);

  const handleViewResults = () => {
    navigation.navigate('Reports', { 
      batchId,
      batchData 
    });
  };

  const handleRetryProcessing = async () => {
    try {
      await updateDoc(doc(db, 'gradingBatches', batchId), {
        status: 'processing',
        updatedAt: new Date()
      });
      setProcessing(true);
      setProgress(0);
    } catch (error) {
      console.error('Error retrying processing:', error);
      Alert.alert('Error', 'Failed to retry processing');
    }
  };

  if (!batchData) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <ActivityIndicator size="large" color={colors.orangeYellowCrayola} />
        <Text style={styles.loadingText}>Loading batch data...</Text>
      </View>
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
            onPress={() => navigation.goBack()}
          />
          <Text style={styles.headerTitle}>Processing Status</Text>
          <View style={{ width: 48 }} />
        </View>

        <View style={styles.content}>
          <Card style={styles.statusCard}>
            <Card.Content>
              <View style={styles.statusHeader}>
                {processing ? (
                  <ActivityIndicator size={32} color={colors.orangeYellowCrayola} />
                ) : (
                  <IconButton 
                    icon="check-circle" 
                    size={32} 
                    iconColor={colors.orangeYellowCrayola} 
                  />
                )}
                <Text style={styles.statusTitle}>
                  {processing ? 'Processing Scripts...' : 'Processing Complete!'}
                </Text>
              </View>

              <Text style={styles.batchTitle}>{batchData.rubricTitle}</Text>
              <Text style={styles.batchInfo}>
                {batchData.students?.length || 0} students • {rubric.totalMarks} total marks
              </Text>

              <View style={styles.progressContainer}>
                <ProgressBar 
                  progress={progress} 
                  color={colors.orangeYellowCrayola}
                  style={styles.progressBar}
                />
                <Text style={styles.progressText}>
                  {Math.round(progress * 100)}% Complete
                </Text>
              </View>

              {batchData.students && (
                <View style={styles.studentsContainer}>
                  <Text style={styles.studentsTitle}>Student Progress:</Text>
                  {batchData.students.map((student, index) => (
                    <View key={student.id} style={styles.studentRow}>
                      <Text style={styles.studentName}>{student.name}</Text>
                      <View style={styles.studentStatus}>
                        {student.processed ? (
                          <IconButton 
                            icon="check" 
                            size={16} 
                            iconColor={colors.orangeYellowCrayola} 
                          />
                        ) : (
                          <ActivityIndicator size={16} color={colors.smokyBlack} />
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </Card.Content>
          </Card>

          <View style={styles.actionButtons}>
            {!processing && (
              <Button
                mode="contained"
                onPress={handleViewResults}
                style={styles.viewResultsButton}
                icon="chart-line"
              >
                View Results & Reports
              </Button>
            )}

            {!processing && progress < 1 && (
              <Button
                mode="outlined"
                onPress={handleRetryProcessing}
                style={styles.retryButton}
                icon="refresh"
              >
                Retry Processing
              </Button>
            )}

            <Button
              mode="text"
              onPress={() => navigation.navigate('Dashboard')}
              style={styles.backButton}
            >
              Back to Dashboard
            </Button>
          </View>
        </View>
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
  statusCard: {
    marginBottom: spacing.lg,
    ...shadows.shadow2,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusTitle: {
    ...commonStyles.heading3,
    marginLeft: spacing.sm,
    flex: 1,
  },
  batchTitle: {
    ...commonStyles.heading3,
    color: colors.orangeYellowCrayola,
    marginBottom: spacing.xs,
  },
  batchInfo: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    marginBottom: spacing.lg,
  },
  progressContainer: {
    marginBottom: spacing.lg,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.veryDarkGray,
    marginBottom: spacing.sm,
  },
  progressText: {
    ...commonStyles.body,
    textAlign: 'center',
    fontWeight: '600',
  },
  studentsContainer: {
    marginTop: spacing.md,
  },
  studentsTitle: {
    ...commonStyles.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.veryDarkGray,
  },
  studentName: {
    ...commonStyles.body,
    flex: 1,
  },
  studentStatus: {
    width: 32,
    alignItems: 'center',
  },
  actionButtons: {
    paddingVertical: spacing.lg,
  },
  viewResultsButton: {
    backgroundColor: colors.orangeYellowCrayola,
    marginBottom: spacing.md,
  },
  retryButton: {
    borderColor: colors.orangeYellowCrayola,
    marginBottom: spacing.md,
  },
  backButton: {
    alignSelf: 'center',
  },
  loadingText: {
    ...commonStyles.body,
    marginTop: spacing.md,
    color: colors.jet,
  },
});

export default ProcessingStatusScreen;

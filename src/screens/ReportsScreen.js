import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  ActivityIndicator,
  IconButton,
  Chip,
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import ReportService from '../services/ReportService';
import { colors, commonStyles, spacing, shadows } from '../styles/theme';

const ReportsScreen = ({ navigation, route }) => {
  const { batchId, rubric } = route.params || {};
  const { user } = useAuth();
  
  const [batchData, setBatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('pdf');

  useEffect(() => {
    if (batchId) {
      loadBatchData();
    } else {
      loadAllBatches();
    }
  }, [batchId]);

  const loadBatchData = async () => {
    try {
      // In a real app, you would fetch from Firestore
      // For demo, we'll create sample data
      const sampleBatchData = {
        id: batchId || 'demo-batch',
        rubricTitle: rubric?.title || 'Mathematics Assessment',
        teacherName: user?.name || 'Demo Teacher',
        maxMarks: rubric?.totalMarks || 100,
        createdAt: new Date(),
        students: [
          {
            id: 'STU001',
            name: 'Alice Johnson',
            totalScore: 85,
            percentage: 85,
            sectionScores: {
              'Algebra': { totalMarks: 22, maxMarks: 25, percentage: 88 },
              'Geometry': { totalMarks: 26, maxMarks: 30, percentage: 87 },
              'Calculus': { totalMarks: 18, maxMarks: 25, percentage: 72 },
              'Statistics': { totalMarks: 19, maxMarks: 20, percentage: 95 }
            },
            gradedQuestions: [
              {
                number: 1,
                text: 'Solve for x: 2x + 5 = 15',
                studentAnswer: 'x = 5',
                marksAwarded: 5,
                maxMarks: 5,
                feedback: 'Correct answer',
                rubricSection: 'Algebra'
              },
              {
                number: 2,
                text: 'Find the area of a circle with radius 7cm',
                studentAnswer: 'Area = πr² = π × 7² = 49π cm²',
                marksAwarded: 8,
                maxMarks: 10,
                feedback: 'Good calculation, minor presentation issues',
                rubricSection: 'Geometry'
              }
            ]
          },
          {
            id: 'STU002',
            name: 'Bob Smith',
            totalScore: 72,
            percentage: 72,
            sectionScores: {
              'Algebra': { totalMarks: 20, maxMarks: 25, percentage: 80 },
              'Geometry': { totalMarks: 21, maxMarks: 30, percentage: 70 },
              'Calculus': { totalMarks: 15, maxMarks: 25, percentage: 60 },
              'Statistics': { totalMarks: 16, maxMarks: 20, percentage: 80 }
            }
          },
          {
            id: 'STU003',
            name: 'Carol Davis',
            totalScore: 91,
            percentage: 91,
            sectionScores: {
              'Algebra': { totalMarks: 24, maxMarks: 25, percentage: 96 },
              'Geometry': { totalMarks: 28, maxMarks: 30, percentage: 93 },
              'Calculus': { totalMarks: 22, maxMarks: 25, percentage: 88 },
              'Statistics': { totalMarks: 17, maxMarks: 20, percentage: 85 }
            }
          },
          {
            id: 'STU004',
            name: 'David Wilson',
            totalScore: 58,
            percentage: 58,
            sectionScores: {
              'Algebra': { totalMarks: 15, maxMarks: 25, percentage: 60 },
              'Geometry': { totalMarks: 18, maxMarks: 30, percentage: 60 },
              'Calculus': { totalMarks: 12, maxMarks: 25, percentage: 48 },
              'Statistics': { totalMarks: 13, maxMarks: 20, percentage: 65 }
            }
          }
        ]
      };

      setBatchData(sampleBatchData);
      
      // Generate analytics
      const analyticsResult = await ReportService.generateAnalyticsReport(sampleBatchData);
      if (analyticsResult.success) {
        setAnalytics(analyticsResult.analytics);
      }
    } catch (error) {
      console.error('Error loading batch data:', error);
      Alert.alert('Error', 'Failed to load batch data');
    } finally {
      setLoading(false);
    }
  };

  const loadAllBatches = async () => {
    // For demo, redirect to a specific batch
    setLoading(false);
  };

  const generateReport = async (format) => {
    if (!batchData) return;

    setGenerating(true);
    try {
      let result;
      
      switch (format) {
        case 'pdf':
          result = await ReportService.generatePDFReport(batchData, 'detailed');
          break;
        case 'excel':
          result = await ReportService.generateExcelReport(batchData);
          break;
        case 'csv':
          result = await ReportService.generateCSVReport(batchData, true);
          break;
        default:
          throw new Error('Invalid format');
      }

      if (result.success) {
        // Download the file
        const downloadResult = await ReportService.downloadFile(
          result[`${format}Blob`] || result.pdfBlob || result.excelBlob || result.csvBlob,
          result.fileName
        );
        
        if (downloadResult.success) {
          Alert.alert('Success', `${format.toUpperCase()} report generated successfully!`);
        } else {
          Alert.alert('Download Error', downloadResult.error);
        }
      } else {
        Alert.alert('Generation Error', result.error);
      }
    } catch (error) {
      console.error('Report generation error:', error);
      Alert.alert('Error', 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const StatCard = ({ title, value, subtitle, color = colors.orangeYellowCrayola }) => (
    <Card style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <Card.Content style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
        {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
      </Card.Content>
    </Card>
  );

  const SectionCard = ({ sectionName, sectionData }) => (
    <Card style={styles.sectionCard}>
      <Card.Content>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionName}>{sectionName}</Text>
          <Chip style={styles.sectionChip}>
            {sectionData.average?.toFixed(1)}%
          </Chip>
        </View>
        <ProgressBar 
          progress={sectionData.average / 100} 
          color={colors.orangeYellowCrayola}
          style={styles.progressBar}
        />
        <View style={styles.sectionStats}>
          <Text style={styles.sectionStat}>
            Pass Rate: {sectionData.passRate?.toFixed(1)}%
          </Text>
          <Text style={styles.sectionStat}>
            Students: {sectionData.totalStudents}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <ActivityIndicator size="large" color={colors.orangeYellowCrayola} />
        <Text style={styles.loadingText}>Loading report data...</Text>
      </View>
    );
  }

  if (!batchData) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <Text style={styles.emptyText}>No batch data available</Text>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          Go Back
        </Button>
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
          <Text style={styles.headerTitle}>Reports & Analytics</Text>
          <IconButton
            icon="share"
            size={24}
            onPress={() => Alert.alert('Share', 'Share functionality coming soon!')}
          />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={true}>
          {/* Report Info */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <Text style={styles.reportTitle}>{batchData.rubricTitle}</Text>
              <Text style={styles.reportSubtitle}>
                Teacher: {batchData.teacherName}
              </Text>
              <Text style={styles.reportDate}>
                Generated: {new Date().toLocaleDateString()}
              </Text>
            </Card.Content>
          </Card>

          {/* Class Statistics */}
          {analytics && (
            <View style={styles.statsContainer}>
              <Text style={styles.sectionTitle}>Class Performance</Text>
              <View style={styles.statsGrid}>
                <StatCard
                  title="Average Score"
                  value={`${analytics.classPerformance.averageScore.toFixed(1)}%`}
                  color={colors.orangeYellowCrayola}
                />
                <StatCard
                  title="Pass Rate"
                  value={`${analytics.classPerformance.passRate.toFixed(1)}%`}
                  color={colors.success}
                />
                <StatCard
                  title="Highest Score"
                  value={`${analytics.classPerformance.highestScore.toFixed(1)}%`}
                  color={colors.vegasGold}
                />
                <StatCard
                  title="Total Students"
                  value={batchData.students.length}
                  color={colors.info}
                />
              </View>
            </View>
          )}

          {/* Section Analysis */}
          {analytics?.sectionAnalysis && (
            <View style={styles.sectionsContainer}>
              <Text style={styles.sectionTitle}>Section Performance</Text>
              {Object.entries(analytics.sectionAnalysis).map(([section, data]) => (
                <SectionCard
                  key={section}
                  sectionName={section}
                  sectionData={data}
                />
              ))}
            </View>
          )}

          {/* Performance Distribution */}
          {analytics?.trends && (
            <Card style={styles.trendsCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Grade Distribution</Text>
                <View style={styles.distributionContainer}>
                  <View style={styles.distributionItem}>
                    <Text style={styles.distributionLabel}>Excellent (90%+)</Text>
                    <Text style={styles.distributionValue}>
                      {analytics.trends.distribution.excellent}
                    </Text>
                  </View>
                  <View style={styles.distributionItem}>
                    <Text style={styles.distributionLabel}>Good (70-89%)</Text>
                    <Text style={styles.distributionValue}>
                      {analytics.trends.distribution.good}
                    </Text>
                  </View>
                  <View style={styles.distributionItem}>
                    <Text style={styles.distributionLabel}>Satisfactory (50-69%)</Text>
                    <Text style={styles.distributionValue}>
                      {analytics.trends.distribution.satisfactory}
                    </Text>
                  </View>
                  <View style={styles.distributionItem}>
                    <Text style={styles.distributionLabel}>Needs Improvement (&lt;50%)</Text>
                    <Text style={styles.distributionValue}>
                      {analytics.trends.distribution.needsImprovement}
                    </Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          )}

          {/* Recommendations */}
          {analytics?.recommendations && analytics.recommendations.length > 0 && (
            <Card style={styles.recommendationsCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Recommendations</Text>
                {analytics.recommendations.map((recommendation, index) => (
                  <View key={index} style={styles.recommendationItem}>
                    <IconButton icon="lightbulb-outline" size={20} />
                    <Text style={styles.recommendationText}>{recommendation}</Text>
                  </View>
                ))}
              </Card.Content>
            </Card>
          )}

          {/* Student Results Table */}
          {batchData && batchData.students && (
            <Card style={styles.tableCard}>
              <Card.Content>
                <Text style={styles.cardTitle}>Student Results</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                  <View style={styles.tableContainer}>
                    {/* Table Header */}
                    <View style={styles.tableHeader}>
                      <Text style={[styles.tableHeaderCell, styles.idColumn]}>ID</Text>
                      <Text style={[styles.tableHeaderCell, styles.nameColumn]}>Name</Text>
                      {Object.keys(batchData.students[0]?.sectionScores || {}).map((section) => (
                        <Text key={section} style={[styles.tableHeaderCell, styles.scoreColumn]}>
                          {section}
                        </Text>
                      ))}
                      <Text style={[styles.tableHeaderCell, styles.totalColumn]}>Total Score</Text>
                      <Text style={[styles.tableHeaderCell, styles.remarksColumn]}>Remarks</Text>
                    </View>

                    {/* Table Rows */}
                    {batchData.students.map((student, index) => (
                      <View key={student.id} style={[styles.tableRow, index % 2 === 0 && styles.evenRow]}>
                        <Text style={[styles.tableCell, styles.idColumn, styles.leftAlign]}>{student.id}</Text>
                        <Text style={[styles.tableCell, styles.nameColumn, styles.leftAlign]}>{student.name}</Text>
                        {Object.entries(student.sectionScores || {}).map(([section, score]) => (
                          <Text key={section} style={[styles.tableCell, styles.scoreColumn, styles.rightAlign]}>
                            {score.totalMarks}/{score.maxMarks}
                          </Text>
                        ))}
                        <Text style={[styles.tableCell, styles.totalColumn, styles.rightAlign]}>
                          {student.totalScore}/{batchData.maxMarks}
                        </Text>
                        <Text style={[styles.tableCell, styles.remarksColumn, styles.leftAlign]}>
                          {student.percentage >= 90 ? 'Excellent' : 
                           student.percentage >= 70 ? 'Good' : 
                           student.percentage >= 50 ? 'Satisfactory' : 'Needs Improvement'}
                        </Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </Card.Content>
            </Card>
          )}

          {/* Export Options */}
          <Card style={styles.exportCard}>
            <Card.Content>
              <Text style={styles.cardTitle}>Export Report</Text>
              <Text style={styles.exportDescription}>
                Generate comprehensive reports in your preferred format
              </Text>
              
              <View style={styles.formatSelector}>
                {['pdf', 'excel', 'csv'].map((format) => (
                  <TouchableOpacity
                    key={format}
                    style={[
                      styles.formatButton,
                      selectedFormat === format && styles.formatButtonSelected
                    ]}
                    onPress={() => setSelectedFormat(format)}
                  >
                    <Text style={[
                      styles.formatButtonText,
                      selectedFormat === format && styles.formatButtonTextSelected
                    ]}>
                      {format.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Button
                mode="contained"
                onPress={() => generateReport(selectedFormat)}
                style={styles.generateButton}
                disabled={generating}
                loading={generating}
              >
                {generating ? 'Generating...' : `Generate ${selectedFormat.toUpperCase()} Report`}
              </Button>
            </Card.Content>
          </Card>
        </ScrollView>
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
    paddingBottom: spacing.xl,
  },
  infoCard: {
    marginBottom: spacing.lg,
    ...shadows.shadow2,
  },
  reportTitle: {
    ...commonStyles.heading2,
    marginBottom: spacing.xs,
  },
  reportSubtitle: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    marginBottom: spacing.xs,
  },
  reportDate: {
    ...commonStyles.caption,
    color: colors.smokyBlack,
  },
  statsContainer: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...commonStyles.heading3,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.md,
    ...shadows.shadow1,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  statValue: {
    ...commonStyles.heading2,
    color: colors.orangeYellowCrayola,
    marginBottom: spacing.xs,
  },
  statTitle: {
    ...commonStyles.body,
    textAlign: 'center',
    color: colors.jet,
  },
  statSubtitle: {
    ...commonStyles.caption,
    textAlign: 'center',
    color: colors.smokyBlack,
  },
  sectionsContainer: {
    marginBottom: spacing.lg,
  },
  sectionCard: {
    marginBottom: spacing.md,
    ...shadows.shadow1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionName: {
    ...commonStyles.body,
    fontWeight: '600',
  },
  sectionChip: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: spacing.sm,
  },
  sectionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionStat: {
    ...commonStyles.caption,
    color: colors.smokyBlack,
  },
  trendsCard: {
    marginBottom: spacing.lg,
    ...shadows.shadow2,
  },
  cardTitle: {
    ...commonStyles.heading3,
    marginBottom: spacing.md,
  },
  distributionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  distributionItem: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
    backgroundColor: colors.eerieBlack1,
    borderRadius: 8,
  },
  distributionLabel: {
    ...commonStyles.caption,
    color: colors.white1,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  distributionValue: {
    ...commonStyles.heading3,
    color: colors.orangeYellowCrayola,
  },
  recommendationsCard: {
    marginBottom: spacing.lg,
    ...shadows.shadow2,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  recommendationText: {
    ...commonStyles.body,
    flex: 1,
    marginLeft: spacing.sm,
    color: colors.jet,
  },
  tableCard: {
    marginBottom: spacing.lg,
    ...shadows.shadow2,
  },
  tableContainer: {
    minWidth: 800,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.deepBluishBlack,
    borderBottomWidth: 2,
    borderBottomColor: colors.orangeYellow,
    paddingVertical: spacing.sm,
  },
  tableHeaderCell: {
    ...commonStyles.bodyHeading,
    fontWeight: '600',
    color: colors.white,
    paddingHorizontal: spacing.xs,
    textAlign: 'center',
    borderRightWidth: 1,
    borderRightColor: colors.veryDarkGray,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.veryDarkGray,
    paddingVertical: spacing.xs,
    backgroundColor: colors.almostBlack,
  },
  evenRow: {
    backgroundColor: colors.deepBluishBlack,
  },
  tableCell: {
    ...commonStyles.body,
    color: colors.offWhite,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRightWidth: 1,
    borderRightColor: colors.veryDarkGray,
  },
  idColumn: {
    width: 80,
  },
  nameColumn: {
    width: 150,
  },
  scoreColumn: {
    width: 100,
  },
  totalColumn: {
    width: 100,
  },
  remarksColumn: {
    width: 120,
  },
  leftAlign: {
    textAlign: 'left',
  },
  rightAlign: {
    textAlign: 'right',
  },
  exportCard: {
    marginBottom: spacing.xl,
    ...shadows.shadow2,
  },
  exportDescription: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    marginBottom: spacing.lg,
  },
  formatSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },
  formatButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.orangeYellowCrayola,
  },
  formatButtonSelected: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  formatButtonText: {
    ...commonStyles.body,
    color: colors.orangeYellowCrayola,
    fontWeight: '500',
  },
  formatButtonTextSelected: {
    color: colors.white1,
  },
  generateButton: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  loadingText: {
    ...commonStyles.body,
    marginTop: spacing.md,
    color: colors.jet,
  },
  emptyText: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    marginBottom: spacing.lg,
  },
  backButton: {
    borderColor: colors.orangeYellowCrayola,
  },
});

export default ReportsScreen;

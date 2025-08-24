import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  IconButton,
  Chip,
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useGrading } from '../context/GradingContext';
import { colors, commonStyles, spacing, shadows, borderRadius } from '../styles/theme';

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { classRecord, loadClassRecord } = useGrading();
  const [recentBatches, setRecentBatches] = useState([]);

  useEffect(() => {
    loadClassRecord();
    loadRecentBatches();
  }, []);

  const loadRecentBatches = () => {
    // Mock recent batches data
    setRecentBatches([
      { id: '1', rubricTitle: 'Mathematics Assessment', studentsCount: 25, date: '2024-01-20', status: 'completed' },
      { id: '2', rubricTitle: 'Physics Quiz', studentsCount: 18, date: '2024-01-18', status: 'processing' },
      { id: '3', rubricTitle: 'Chemistry Lab Report', studentsCount: 22, date: '2024-01-15', status: 'completed' }
    ]);
  };

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
  };

  const totalStudents = classRecord.length;
  const avgMarks = totalStudents > 0 
    ? classRecord.reduce((sum, student) => sum + student.totalMarks, 0) / totalStudents 
    : 0;
  const completedBatches = recentBatches.filter(b => b.status === 'completed').length;
  const processingBatches = recentBatches.filter(b => b.status === 'processing').length;

  const QuickActionCard = ({ title, subtitle, icon, onPress, gradient, disabled = false }) => (
    <TouchableOpacity 
      style={[styles.quickActionCard, disabled && styles.disabledCard]} 
      onPress={onPress}
      disabled={disabled}
    >
      <LinearGradient
        colors={gradient}
        style={styles.quickActionGradient}
      >
        <View style={styles.quickActionContent}>
          <IconButton icon={icon} size={32} iconColor={colors.white1} />
          <Text style={styles.quickActionTitle}>{title}</Text>
          <Text style={styles.quickActionSubtitle}>{subtitle}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const StatCard = ({ title, value, subtitle, color }) => (
    <Card style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <Card.Content style={styles.statContent}>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
        {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
      </Card.Content>
    </Card>
  );

  return (
    <LinearGradient
      colors={colors.gradients.darkBluish}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.userInfo}>
              <Text style={styles.welcomeText}>Welcome back,</Text>
              <Text style={styles.userName}>{user?.name || 'Educator'}!</Text>
            </View>
            <TouchableOpacity onPress={handleLogout}>
              <IconButton icon="logout" size={24} iconColor={colors.smokyBlack} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.content}>
          {/* Main Action - Start Grading */}
          <Card style={styles.primaryActionCard}>
            <LinearGradient
              colors={colors.gradients.yellowTones}
              style={styles.primaryActionGradient}
            >
              <Card.Content style={styles.primaryActionContent}>
                <Text style={styles.primaryActionTitle}>Start New Grading Session</Text>
                <Text style={styles.primaryActionSubtitle}>
                  Select a rubric and begin grading student scripts
                </Text>
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('RubricSelection')}
                  style={styles.primaryActionButton}
                  labelStyle={styles.primaryActionButtonText}
                >
                  Select Rubric & Start
                </Button>
              </Card.Content>
            </LinearGradient>
          </Card>

          {/* Statistics Overview */}
          <View style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="Total Students"
                value={totalStudents}
                subtitle="Graded"
                color={colors.orangeYellow}
              />
              <StatCard
                title="Average Score"
                value={`${avgMarks.toFixed(1)}%`}
                subtitle="Class Performance"
                color={colors.vegasGold}
              />
              <StatCard
                title="Completed Batches"
                value={completedBatches}
                subtitle="This Month"
                color={colors.success}
              />
              <StatCard
                title="In Progress"
                value={processingBatches}
                subtitle="Processing"
                color={colors.info}
              />
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionsContainer}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <QuickActionCard
                title="View Reports"
                subtitle="Analytics & Downloads"
                icon="chart-line"
                gradient={colors.gradients.dark}
                onPress={() => navigation.navigate('Reports', { 
                  batchId: recentBatches[0]?.id,
                  rubric: { title: recentBatches[0]?.rubricTitle }
                })}
                disabled={completedBatches === 0}
              />
              <QuickActionCard
                title="Manage Settings"
                subtitle="API Keys & Config"
                icon="cog"
                gradient={colors.gradients.onyx}
                onPress={() => navigation.navigate('Settings')}
              />
            </View>
          </View>

          {/* Recent Activity */}
          {recentBatches.length > 0 && (
            <View style={styles.recentContainer}>
              <Text style={styles.sectionTitle}>Recent Grading Sessions</Text>
              {recentBatches.map((batch) => (
                <Card key={batch.id} style={styles.recentCard}>
                  <Card.Content>
                    <View style={styles.recentHeader}>
                      <Text style={styles.recentTitle}>{batch.rubricTitle}</Text>
                      <Chip 
                        style={[
                          styles.statusChip,
                          { backgroundColor: batch.status === 'completed' ? colors.success : colors.warning }
                        ]}
                        textStyle={styles.statusChipText}
                      >
                        {batch.status}
                      </Chip>
                    </View>
                    <View style={styles.recentDetails}>
                      <Text style={styles.recentInfo}>
                        {batch.studentsCount} students • {new Date(batch.date).toLocaleDateString()}
                      </Text>
                      {batch.status === 'completed' && (
                        <TouchableOpacity
                          onPress={() => navigation.navigate('Reports', { 
                            batchId: batch.id,
                            rubric: { title: batch.rubricTitle }
                          })}
                        >
                          <Text style={styles.viewReportLink}>View Report →</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}

          {/* Getting Started Guide */}
          {totalStudents === 0 && (
            <Card style={styles.guideCard}>
              <Card.Content>
                <Text style={styles.guideTitle}>Getting Started</Text>
                <Text style={styles.guideText}>
                  Welcome to AutoGrader! Follow these steps to start grading:
                </Text>
                <View style={styles.guideSteps}>
                  <Text style={styles.guideStep}>1. Select a rubric or memorandum</Text>
                  <Text style={styles.guideStep}>2. Upload student scripts (bulk or individual)</Text>
                  <Text style={styles.guideStep}>3. Process with AI-powered grading</Text>
                  <Text style={styles.guideStep}>4. Generate comprehensive reports</Text>
                </View>
              </Card.Content>
            </Card>
          )}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.deepBluishBlack,
    ...shadows.subtle,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  welcomeText: {
    ...commonStyles.finePrint,
    color: colors.offWhite,
  },
  userName: {
    ...commonStyles.mainHeading,
    color: colors.white,
    fontFamily: 'Poppins-SemiBold',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  primaryActionCard: {
    marginVertical: spacing.lg,
    borderRadius: 20,
    overflow: 'hidden',
    ...shadows.shadow3,
  },
  primaryActionGradient: {
    borderRadius: 20,
  },
  primaryActionContent: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  primaryActionTitle: {
    ...commonStyles.mainHeading,
    color: colors.nearBlack,
    textAlign: 'center',
    marginBottom: spacing.sm,
    fontFamily: 'Poppins-SemiBold',
  },
  primaryActionSubtitle: {
    ...commonStyles.body,
    color: colors.nearBlack,
    textAlign: 'center',
    marginBottom: spacing.lg,
    opacity: 0.8,
  },
  primaryActionButton: {
    backgroundColor: colors.nearBlack,
    paddingHorizontal: spacing.xl,
  },
  primaryActionButtonText: {
    color: colors.white,
    fontFamily: 'Poppins-SemiBold',
  },
  sectionTitle: {
    ...commonStyles.secondaryHeading,
    color: colors.white,
    marginBottom: spacing.md,
    fontFamily: 'Poppins-SemiBold',
  },
  statsContainer: {
    marginBottom: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.md,
    borderRadius: borderRadius.card,
    backgroundColor: colors.deepBluishBlack,
    ...shadows.shadow2,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  statValue: {
    ...commonStyles.heading1,
    fontFamily: 'Poppins-Bold',
    marginBottom: spacing.xs,
  },
  statTitle: {
    ...commonStyles.body,
    color: colors.white,
    textAlign: 'center',
    fontFamily: 'Poppins-Medium',
  },
  statSubtitle: {
    ...commonStyles.finePrint,
    color: colors.offWhite,
    textAlign: 'center',
  },
  quickActionsContainer: {
    marginBottom: spacing.lg,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    borderRadius: borderRadius.card,
    overflow: 'hidden',
    ...shadows.shadow2,
  },
  disabledCard: {
    opacity: 0.6,
  },
  quickActionGradient: {
    borderRadius: 14,
  },
  quickActionContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  quickActionTitle: {
    ...commonStyles.bodyHeading,
    color: colors.white,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  quickActionSubtitle: {
    ...commonStyles.finePrint,
    color: colors.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  recentContainer: {
    marginBottom: spacing.xl,
  },
  recentCard: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.card,
    backgroundColor: colors.deepBluishBlack,
    ...shadows.shadow1,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  recentTitle: {
    ...commonStyles.bodyHeading,
    color: colors.white,
    fontFamily: 'Poppins-SemiBold',
    flex: 1,
  },
  statusChip: {
    height: 24,
  },
  statusChipText: {
    ...commonStyles.finePrint,
    color: colors.white,
    fontSize: 10,
  },
  recentDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentInfo: {
    ...commonStyles.finePrint,
    color: colors.offWhite,
  },
  viewReportLink: {
    ...commonStyles.finePrint,
    color: colors.orangeYellow,
    fontFamily: 'Poppins-SemiBold',
  },
  guideCard: {
    marginBottom: spacing.xl,
    borderRadius: borderRadius.card,
    backgroundColor: colors.deepBluishBlack,
    ...shadows.shadow2,
  },
  guideTitle: {
    ...commonStyles.secondaryHeading,
    color: colors.white,
    marginBottom: spacing.md,
    fontFamily: 'Poppins-SemiBold',
  },
  guideText: {
    ...commonStyles.body,
    color: colors.offWhite,
    marginBottom: spacing.md,
  },
  guideSteps: {
    paddingLeft: spacing.md,
  },
  guideStep: {
    ...commonStyles.body,
    color: colors.white,
    marginBottom: spacing.xs,
    fontFamily: 'Poppins-Medium',
  },
});

export default DashboardScreen;

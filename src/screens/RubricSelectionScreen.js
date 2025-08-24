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
  Searchbar,
  Chip,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, getDocs, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { colors, commonStyles, spacing, shadows } from '../styles/theme';

const RubricSelectionScreen = ({ navigation }) => {
  const [rubrics, setRubrics] = useState([]);
  const [filteredRubrics, setFilteredRubrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const { user } = useAuth();

  const subjects = ['all', 'Mathematics', 'Science', 'English', 'History', 'Geography'];

  useEffect(() => {
    loadRubrics();
  }, []);

  useEffect(() => {
    filterRubrics();
  }, [searchQuery, selectedSubject, rubrics]);

  const loadRubrics = async () => {
    try {
      // For demo purposes, we'll create some sample rubrics
      const sampleRubrics = [
        {
          id: 'math-algebra-1',
          title: 'Algebra I Assessment',
          subject: 'Mathematics',
          description: 'Basic algebraic equations and problem solving',
          totalMarks: 100,
          sections: [
            { name: 'Linear Equations', marks: 25 },
            { name: 'Quadratic Functions', marks: 30 },
            { name: 'Word Problems', marks: 25 },
            { name: 'Graphing', marks: 20 }
          ],
          createdAt: new Date(),
        },
        {
          id: 'science-biology-1',
          title: 'Cell Biology Test',
          subject: 'Science',
          description: 'Cell structure, function, and processes',
          totalMarks: 80,
          sections: [
            { name: 'Cell Structure', marks: 20 },
            { name: 'Cell Division', marks: 25 },
            { name: 'Photosynthesis', marks: 20 },
            { name: 'Respiration', marks: 15 }
          ],
          createdAt: new Date(),
        },
        {
          id: 'english-essay-1',
          title: 'Creative Writing Assessment',
          subject: 'English',
          description: 'Essay writing and literary analysis',
          totalMarks: 50,
          sections: [
            { name: 'Content & Ideas', marks: 15 },
            { name: 'Organization', marks: 10 },
            { name: 'Grammar & Style', marks: 15 },
            { name: 'Creativity', marks: 10 }
          ],
          createdAt: new Date(),
        }
      ];
      
      setRubrics(sampleRubrics);
    } catch (error) {
      console.error('Error loading rubrics:', error);
      Alert.alert('Error', 'Failed to load rubrics');
    } finally {
      setLoading(false);
    }
  };

  const filterRubrics = () => {
    let filtered = rubrics;
    
    if (selectedSubject !== 'all') {
      filtered = filtered.filter(rubric => rubric.subject === selectedSubject);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(rubric =>
        rubric.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rubric.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredRubrics(filtered);
  };

  const selectRubric = async (rubric) => {
    try {
      // Save selected rubric to Firestore
      const selectionRef = doc(db, 'rubricSelections', `${user.uid}_${Date.now()}`);
      await setDoc(selectionRef, {
        userId: user.uid,
        rubricId: rubric.id,
        rubricTitle: rubric.title,
        selectedAt: serverTimestamp(),
      });

      // Navigate to upload screen with rubric data
      navigation.navigate('UploadWorkflow', { 
        rubric,
        selectionId: selectionRef.id 
      });
    } catch (error) {
      console.error('Error selecting rubric:', error);
      Alert.alert('Error', 'Failed to select rubric');
    }
  };

  const RubricCard = ({ rubric }) => (
    <Card style={styles.rubricCard}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text style={styles.rubricTitle}>{rubric.title}</Text>
          <Chip style={styles.subjectChip}>{rubric.subject}</Chip>
        </View>
        
        <Text style={styles.rubricDescription}>{rubric.description}</Text>
        
        <View style={styles.sectionsContainer}>
          <Text style={styles.sectionsTitle}>Assessment Sections:</Text>
          {rubric.sections.map((section, index) => (
            <View key={index} style={styles.sectionRow}>
              <Text style={styles.sectionName}>{section.name}</Text>
              <Text style={styles.sectionMarks}>{section.marks} marks</Text>
            </View>
          ))}
        </View>
        
        <View style={styles.cardFooter}>
          <Text style={styles.totalMarks}>Total: {rubric.totalMarks} marks</Text>
          <Button
            mode="contained"
            onPress={() => selectRubric(rubric)}
            style={styles.selectButton}
          >
            Select Rubric
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <ActivityIndicator size="large" color={colors.orangeYellowCrayola} />
        <Text style={styles.loadingText}>Loading rubrics...</Text>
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
          <Text style={styles.headerTitle}>Select Rubric</Text>
          <IconButton
            icon="plus"
            size={24}
            onPress={() => navigation.navigate('CreateRubric')}
          />
        </View>

        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search rubrics..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.subjectFilter}
        >
          {subjects.map((subject) => (
            <Chip
              key={subject}
              selected={selectedSubject === subject}
              onPress={() => setSelectedSubject(subject)}
              style={[
                styles.subjectChip,
                selectedSubject === subject && styles.selectedSubjectChip
              ]}
            >
              {subject === 'all' ? 'All Subjects' : subject}
            </Chip>
          ))}
        </ScrollView>

        <ScrollView style={styles.content}>
          {filteredRubrics.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No rubrics found</Text>
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('CreateRubric')}
                style={styles.createButton}
              >
                Create New Rubric
              </Button>
            </View>
          ) : (
            filteredRubrics.map((rubric) => (
              <RubricCard key={rubric.id} rubric={rubric} />
            ))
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
  searchContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  searchBar: {
    backgroundColor: colors.white1,
    ...shadows.shadow1,
  },
  subjectFilter: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  subjectChip: {
    marginRight: spacing.sm,
    backgroundColor: colors.white1,
  },
  selectedSubjectChip: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  rubricCard: {
    marginBottom: spacing.md,
    ...shadows.shadow2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  rubricTitle: {
    ...commonStyles.heading3,
    flex: 1,
    marginRight: spacing.sm,
  },
  rubricDescription: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    marginBottom: spacing.md,
  },
  sectionsContainer: {
    marginBottom: spacing.md,
  },
  sectionsTitle: {
    ...commonStyles.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  sectionName: {
    ...commonStyles.body,
    color: colors.smokyBlack,
  },
  sectionMarks: {
    ...commonStyles.body,
    fontWeight: '500',
    color: colors.orangeYellowCrayola,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  totalMarks: {
    ...commonStyles.body,
    fontWeight: '600',
    color: colors.jet,
  },
  selectButton: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  emptyState: {
    ...commonStyles.centerContent,
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    ...commonStyles.body,
    color: colors.smokyBlack,
    marginBottom: spacing.lg,
  },
  createButton: {
    borderColor: colors.orangeYellowCrayola,
  },
  loadingText: {
    ...commonStyles.body,
    marginTop: spacing.md,
    color: colors.jet,
  },
});

export default RubricSelectionScreen;

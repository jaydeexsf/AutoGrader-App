import axios from 'axios';

class AIService {
  constructor() {
    // DeepSeek API configuration
    this.baseURL = 'https://api.deepseek.com/v1';
    this.apiKey = null; // Set your DeepSeek API key here
  }

  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  async detectQuestions(extractedText) {
    try {
      // Simulate AI processing for demo
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Parse questions from extracted text
      const questions = this.parseQuestionsFromText(extractedText);
      const validQuestions = questions.filter(q => q.isValid);
      const invalidContent = questions.filter(q => !q.isValid);

      return {
        success: true,
        questionsDetected: validQuestions.length,
        questionsAnswered: validQuestions.filter(q => q.hasAnswer).length,
        autoFlaggedNotes: invalidContent.length,
        questions: validQuestions,
        flaggedContent: invalidContent,
      };
    } catch (error) {
      console.error('Question detection error:', error);
      return {
        success: false,
        error: 'Failed to detect questions',
      };
    }
  }

  async gradeQuestions(questions, rubric = null, answerKey = null) {
    try {
      const gradedQuestions = [];
      const rubricSections = rubric?.sections || [];

      for (const question of questions) {
        // Find matching rubric section
        const rubricSection = this.findMatchingRubricSection(question, rubricSections);
        const grade = await this.gradeIndividualQuestion(question, rubricSection, answerKey);
        
        gradedQuestions.push({
          ...question,
          ...grade,
          rubricSection: rubricSection?.name || 'General',
        });
      }

      // Calculate section-wise scores
      const sectionScores = this.calculateSectionScores(gradedQuestions, rubricSections);
      const totalMarks = gradedQuestions.reduce((sum, q) => sum + q.marksAwarded, 0);
      const maxMarks = rubric?.totalMarks || gradedQuestions.reduce((sum, q) => sum + q.maxMarks, 0);

      return {
        success: true,
        gradedQuestions,
        sectionScores,
        totalMarks,
        maxMarks,
        percentage: maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0,
        rubricTitle: rubric?.title || 'General Assessment',
      };
    } catch (error) {
      console.error('Grading error:', error);
      return {
        success: false,
        error: 'Failed to grade questions',
      };
    }
  }

  async gradeIndividualQuestion(question, rubricSection = null, answerKey = null) {
    const maxMarks = rubricSection?.marks || question.maxMarks || 10;
    let marksAwarded = 0;
    let feedback = '';

    if (question.type === 'objective') {
      // Rule-based grading for objective questions
      const correctAnswer = answerKey?.[question.number];
      if (correctAnswer && question.studentAnswer.toLowerCase().includes(correctAnswer.toLowerCase())) {
        marksAwarded = maxMarks;
        feedback = 'Correct answer';
      } else {
        marksAwarded = 0;
        feedback = 'Incorrect answer';
      }
    } else {
      // Try DeepSeek API for rubric-based semantic grading if available
      if (this.apiKey) {
        const aiResult = await this.gradeWithRubric(question, rubricSection, maxMarks);
        if (aiResult.success) {
          return {
            marksAwarded: aiResult.marksAwarded,
            maxMarks,
            feedback: aiResult.feedback,
            gradedAt: new Date().toISOString(),
            isAIGraded: true,
            rubricCriteria: aiResult.criteria,
          };
        }
        console.warn('DeepSeek API failed, falling back to simulated grading');
      }

      // Fallback to simulated semantic grading with rubric consideration
      await new Promise(resolve => setTimeout(resolve, 800));
      marksAwarded = this.simulateRubricBasedGrading(question.studentAnswer, rubricSection, maxMarks);
      feedback = this.generateRubricFeedback(marksAwarded, maxMarks, rubricSection);
    }

    return {
      marksAwarded,
      maxMarks,
      feedback,
      gradedAt: new Date().toISOString(),
      isDemo: !this.apiKey,
    };
  }

  async callDeepSeekAPI(prompt, systemMessage = '') {
    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: systemMessage || 'You are an AI assistant helping with exam grading.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 1000,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        response: response.data.choices[0].message.content,
      };
    } catch (error) {
      console.error('DeepSeek API Error:', error);
      return {
        success: false,
        error: 'Failed to call DeepSeek API',
      };
    }
  }

  parseQuestionsFromText(text) {
    const lines = text.split('\n');
    const questions = [];
    let currentQuestion = null;

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Enhanced question detection patterns
      const questionPatterns = [
        /^Question\s+(\d+)[:.]?\s*(.*)/i,
        /^Q\.?\s*(\d+)[:.]?\s*(.*)/i,
        /^(\d+)\.?\s+(.*\?)/i,  // Numbered questions ending with ?
        /^(\d+)\)\s+(.*)/i,     // Numbered questions with parentheses
      ];
      
      const answerPatterns = [
        /^Answer[:.]?\s*(.*)/i,
        /^Ans[:.]?\s*(.*)/i,
        /^Solution[:.]?\s*(.*)/i,
        /^Sol[:.]?\s*(.*)/i,
      ];
      
      let questionMatch = null;
      let answerMatch = null;
      
      // Try to match question patterns
      for (const pattern of questionPatterns) {
        questionMatch = trimmedLine.match(pattern);
        if (questionMatch) break;
      }
      
      // Try to match answer patterns
      for (const pattern of answerPatterns) {
        answerMatch = trimmedLine.match(pattern);
        if (answerMatch) break;
      }
      
      if (questionMatch) {
        // Save previous question if exists
        if (currentQuestion) {
          questions.push(currentQuestion);
        }
        
        // Start new question
        currentQuestion = {
          number: parseInt(questionMatch[1]),
          text: questionMatch[2] || '',
          studentAnswer: '',
          type: this.determineQuestionType(questionMatch[2] || ''),
          maxMarks: this.estimateMarks(questionMatch[2] || ''),
          isValid: true,
          hasAnswer: false,
        };
      } else if (answerMatch && currentQuestion) {
        currentQuestion.studentAnswer = answerMatch[1] || '';
        currentQuestion.hasAnswer = true;
      } else if (currentQuestion && trimmedLine && !this.isIrrelevantContent(trimmedLine)) {
        // Continue building question or answer
        if (!currentQuestion.hasAnswer && this.looksLikeQuestionContinuation(trimmedLine)) {
          currentQuestion.text += ' ' + trimmedLine;
        } else if (currentQuestion.hasAnswer || this.looksLikeAnswer(trimmedLine)) {
          if (!currentQuestion.hasAnswer) {
            currentQuestion.hasAnswer = true;
          }
          currentQuestion.studentAnswer += (currentQuestion.studentAnswer ? ' ' : '') + trimmedLine;
        }
      } else if (trimmedLine && this.isIrrelevantContent(trimmedLine)) {
        // Flag irrelevant content
        questions.push({
          number: -1,
          text: trimmedLine,
          type: 'irrelevant',
          isValid: false,
          hasAnswer: false,
        });
      }
    });

    // Add last question
    if (currentQuestion) {
      questions.push(currentQuestion);
    }

    return questions;
  }

  determineQuestionType(questionText) {
    const objectiveKeywords = ['choose', 'select', 'true or false', 'yes or no', 'multiple choice'];
    const lowerText = questionText.toLowerCase();
    
    return objectiveKeywords.some(keyword => lowerText.includes(keyword)) ? 'objective' : 'subjective';
  }

  isIrrelevantContent(text) {
    const irrelevantPatterns = [
      /rough work/i,
      /doodles?/i,
      /notes?/i,
      /scratch/i,
      /^[^\w]*$/,
      /^\d+[\s\-\+\*\/\=]+\d+/,
    ];
    
    return irrelevantPatterns.some(pattern => pattern.test(text)) || text.length < 5;
  }

  simulateRubricBasedGrading(answer, rubricSection, maxMarks) {
    // Simulate AI rubric-based grading
    const answerLength = answer.trim().length;
    const hasKeywords = /formula|equation|solve|calculate|result|because|therefore|hence/i.test(answer);
    const hasNumbers = /\d/.test(answer);
    const hasUnits = /cm|kg|m\/s|°|%|\$/.test(answer);
    const hasExplanation = answer.split('.').length > 2;
    
    let score = 0;
    
    // Base scoring criteria
    if (answerLength > 20) score += 0.2; // Minimum effort
    if (answerLength > 50) score += 0.1; // Adequate length
    if (hasKeywords) score += 0.3; // Shows understanding
    if (hasNumbers) score += 0.2; // Includes calculations
    if (hasUnits) score += 0.1; // Proper units
    if (hasExplanation) score += 0.1; // Shows reasoning
    
    // Rubric-specific adjustments
    if (rubricSection) {
      const sectionName = rubricSection.name.toLowerCase();
      if (sectionName.includes('calculation') && hasNumbers) score += 0.1;
      if (sectionName.includes('explanation') && hasExplanation) score += 0.1;
      if (sectionName.includes('formula') && /=/.test(answer)) score += 0.1;
    }
    
    // Add some randomness for realistic simulation
    score += (Math.random() - 0.5) * 0.15;
    score = Math.max(0, Math.min(1, score));
    
    return Math.round(score * maxMarks);
  }

  async gradeWithRubric(question, rubricSection, maxMarks) {
    try {
      const rubricCriteria = rubricSection ? `
Rubric Section: ${rubricSection.name}
Assessment Criteria:
${rubricSection.criteria || 'General assessment based on accuracy, completeness, and methodology'}
Section Marks: ${rubricSection.marks}` : '';

      const prompt = `
Grade this student's answer using the provided rubric:

Question: ${question.text}
Student Answer: ${question.studentAnswer}
Maximum Marks: ${maxMarks}${rubricCriteria}

Please provide:
1. Marks awarded (0-${maxMarks})
2. Brief feedback explaining the grading based on rubric criteria
3. Which criteria were met/not met

Respond in JSON format:
{
  "marksAwarded": number,
  "feedback": "string",
  "criteria": {
    "accuracy": "met/partial/not met",
    "completeness": "met/partial/not met",
    "methodology": "met/partial/not met",
    "clarity": "met/partial/not met"
  }
}`;

      const systemMessage = `You are an expert teacher grading exam papers using a specific rubric. Be consistent and fair in applying the rubric criteria. Consider accuracy, completeness, methodology, and clarity of explanation as specified in the rubric.`;

      const result = await this.callDeepSeekAPI(prompt, systemMessage);
      
      if (result.success) {
        try {
          const parsed = JSON.parse(result.response);
          return {
            success: true,
            marksAwarded: Math.min(Math.max(0, parsed.marksAwarded), maxMarks),
            feedback: parsed.feedback || 'AI graded response using rubric',
            criteria: parsed.criteria || {},
          };
        } catch (parseError) {
          console.error('Failed to parse DeepSeek response:', parseError);
          return { success: false };
        }
      }
      
      return { success: false };
    } catch (error) {
      console.error('DeepSeek rubric grading error:', error);
      return { success: false };
    }
  }

  estimateMarks(questionText) {
    // Estimate marks based on question complexity
    const text = questionText.toLowerCase();
    
    if (text.includes('explain') || text.includes('describe') || text.includes('analyze')) {
      return 15; // Higher marks for descriptive questions
    } else if (text.includes('solve') || text.includes('calculate') || text.includes('find')) {
      return 10; // Medium marks for calculation questions
    } else if (text.includes('define') || text.includes('what is') || text.includes('true or false')) {
      return 5; // Lower marks for simple questions
    }
    
    return 10; // Default marks
  }

  looksLikeQuestionContinuation(text) {
    // Check if text looks like it continues a question
    const questionIndicators = ['where', 'when', 'how', 'why', 'what', 'which', 'who'];
    const lowerText = text.toLowerCase();
    
    return questionIndicators.some(indicator => lowerText.includes(indicator)) ||
           text.endsWith('?') ||
           text.includes('given that') ||
           text.includes('if');
  }

  looksLikeAnswer(text) {
    // Check if text looks like an answer
    const answerIndicators = ['=', 'therefore', 'hence', 'thus', 'result', 'answer is'];
    const lowerText = text.toLowerCase();
    
    return answerIndicators.some(indicator => lowerText.includes(indicator)) ||
           /^\d+/.test(text) || // Starts with a number
           text.includes('cm') || text.includes('kg') || text.includes('m/s'); // Units
  }

  generateRubricFeedback(marksAwarded, maxMarks, rubricSection) {
    const percentage = (marksAwarded / maxMarks) * 100;
    const sectionName = rubricSection?.name || 'this section';
    
    if (percentage >= 90) {
      return `Excellent work on ${sectionName}. Shows complete understanding and clear methodology.`;
    } else if (percentage >= 70) {
      return `Good understanding of ${sectionName}. Minor improvements in explanation or accuracy needed.`;
    } else if (percentage >= 50) {
      return `Satisfactory attempt at ${sectionName}. Some key concepts or steps are missing.`;
    } else if (percentage >= 30) {
      return `Partial understanding of ${sectionName} shown. Needs more work on methodology and accuracy.`;
    } else {
      return `${sectionName} needs significant improvement. Review the concepts and practice more examples.`;
    }
  }

  findMatchingRubricSection(question, rubricSections) {
    if (!rubricSections || rubricSections.length === 0) return null;
    
    // Try to match based on question content or number
    const questionText = question.text.toLowerCase();
    
    // First, try exact section matching based on question number ranges
    for (const section of rubricSections) {
      if (section.questionRange) {
        const [start, end] = section.questionRange;
        if (question.number >= start && question.number <= end) {
          return section;
        }
      }
    }
    
    // Then try keyword matching
    for (const section of rubricSections) {
      const sectionKeywords = section.keywords || [];
      if (sectionKeywords.some(keyword => questionText.includes(keyword.toLowerCase()))) {
        return section;
      }
    }
    
    // Default to first section or create a general one
    return rubricSections[0] || {
      name: 'General',
      marks: question.maxMarks || 10,
      criteria: 'General assessment based on accuracy and completeness'
    };
  }

  calculateSectionScores(gradedQuestions, rubricSections) {
    const sectionScores = {};
    
    // Initialize section scores
    rubricSections.forEach(section => {
      sectionScores[section.name] = {
        totalMarks: 0,
        maxMarks: section.marks,
        percentage: 0,
        questionsCount: 0
      };
    });
    
    // Calculate scores for each section
    gradedQuestions.forEach(question => {
      const sectionName = question.rubricSection || 'General';
      if (sectionScores[sectionName]) {
        sectionScores[sectionName].totalMarks += question.marksAwarded;
        sectionScores[sectionName].questionsCount += 1;
      } else {
        // Handle questions not matching any section
        if (!sectionScores['General']) {
          sectionScores['General'] = {
            totalMarks: 0,
            maxMarks: 0,
            percentage: 0,
            questionsCount: 0
          };
        }
        sectionScores['General'].totalMarks += question.marksAwarded;
        sectionScores['General'].maxMarks += question.maxMarks;
        sectionScores['General'].questionsCount += 1;
      }
    });
    
    // Calculate percentages
    Object.keys(sectionScores).forEach(sectionName => {
      const section = sectionScores[sectionName];
      section.percentage = section.maxMarks > 0 ? (section.totalMarks / section.maxMarks) * 100 : 0;
    });
    
    return sectionScores;
  }
}

export default new AIService();

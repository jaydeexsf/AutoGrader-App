import * as FileSystem from 'expo-file-system';
import { createWorker } from 'tesseract.js';

class OCRService {
  constructor() {
    this.googleVisionApiKey = null;
    this.deepSeekApiKey = null;
    this.tesseractWorker = null;
  }

  setApiKeys({ googleVision, deepSeek }) {
    this.googleVisionApiKey = googleVision;
    this.deepSeekApiKey = deepSeek;
  }

  async initializeTesseract() {
    if (!this.tesseractWorker) {
      this.tesseractWorker = await createWorker();
      await this.tesseractWorker.loadLanguage('eng');
      await this.tesseractWorker.initialize('eng');
    }
    return this.tesseractWorker;
  }

  async extractText(imageUri, preferredMethod = 'auto') {
    try {
      let result;
      
      // Try methods in order of preference
      if (preferredMethod === 'deepseek' || preferredMethod === 'auto') {
        if (this.deepSeekApiKey) {
          result = await this.extractTextWithDeepSeekVL2(imageUri);
          if (result.success) {
            return { ...result, method: 'deepseek' };
          }
          console.warn('DeepSeek VL2 failed, trying next method');
        }
      }
      
      if (preferredMethod === 'google' || preferredMethod === 'auto') {
        if (this.googleVisionApiKey) {
          result = await this.extractTextWithGoogleVision(imageUri);
          if (result.success) {
            return { ...result, method: 'google' };
          }
          console.warn('Google Vision API failed, trying next method');
        }
      }
      
      if (preferredMethod === 'tesseract' || preferredMethod === 'auto') {
        result = await this.extractTextWithTesseract(imageUri);
        if (result.success) {
          return { ...result, method: 'tesseract' };
        }
        console.warn('Tesseract failed, falling back to demo mode');
      }

      // Fallback to simulated OCR for demo
      await new Promise(resolve => setTimeout(resolve, 2000));
      const simulatedText = this.getSimulatedOCRText();
      
      return {
        success: true,
        extractedText: simulatedText,
        confidence: 0.85,
        method: 'demo',
        isDemo: true,
      };
    } catch (error) {
      console.error('OCR Error:', error);
      return {
        success: false,
        error: 'Failed to extract text from image',
      };
    }
  }

  async extractTextWithGoogleVision(imageUri) {
    try {
      // Convert image to base64
      const base64Image = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Google Vision API request
      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${this.googleVisionApiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requests: [
              {
                image: {
                  content: base64Image,
                },
                features: [
                  {
                    type: 'TEXT_DETECTION',
                    maxResults: 1,
                  },
                ],
              },
            ],
          }),
        }
      );

      const result = await response.json();
      
      if (result.responses && result.responses[0].textAnnotations) {
        return {
          success: true,
          extractedText: result.responses[0].textAnnotations[0].description,
          confidence: result.responses[0].textAnnotations[0].confidence || 0.8,
        };
      } else {
        return {
          success: false,
          error: 'No text detected in image',
        };
      }
    } catch (error) {
      console.error('Google Vision API Error:', error);
      return {
        success: false,
        error: 'Failed to process image with Google Vision API',
      };
    }
  }

  async extractTextWithDeepSeekVL2(imageUri) {
    try {
      // Convert image to base64
      const base64Image = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // DeepSeek VL2 API request
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.deepSeekApiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-vl2',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Extract all text from this image. Focus on handwritten text, questions, answers, and any student information. Preserve the structure and formatting as much as possible.',
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.1,
        }),
      });

      const result = await response.json();
      
      if (result.choices && result.choices[0].message.content) {
        return {
          success: true,
          extractedText: result.choices[0].message.content,
          confidence: 0.9, // DeepSeek VL2 typically has high accuracy
        };
      } else {
        return {
          success: false,
          error: 'No text extracted by DeepSeek VL2',
        };
      }
    } catch (error) {
      console.error('DeepSeek VL2 Error:', error);
      return {
        success: false,
        error: 'Failed to process image with DeepSeek VL2',
      };
    }
  }

  async extractTextWithTesseract(imageUri) {
    try {
      const worker = await this.initializeTesseract();
      
      const { data: { text, confidence } } = await worker.recognize(imageUri);
      
      return {
        success: true,
        extractedText: text,
        confidence: confidence / 100, // Convert to 0-1 scale
      };
    } catch (error) {
      console.error('Tesseract Error:', error);
      return {
        success: false,
        error: 'Failed to process image with Tesseract',
      };
    }
  }

  async cleanup() {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
      this.tesseractWorker = null;
    }
  }

  getSimulatedOCRText() {
    const sampleTexts = [
      `Student Name: John Doe
Roll Number: 12345
Subject: Mathematics
Date: 2024-01-15

Question 1: Solve for x: 2x + 5 = 15
Answer: x = 5

Question 2: Find the area of a circle with radius 7cm
Answer: Area = πr² = π × 7² = 49π cm²

Question 3: Differentiate y = x³ + 2x² - 5x + 3
Answer: dy/dx = 3x² + 4x - 5

Question 4: What is the value of sin(30°)?
Answer: sin(30°) = 1/2

Question 5: Solve the quadratic equation: x² - 5x + 6 = 0
Answer: x = 2 or x = 3`,
      
      `Student Name: Sarah Smith
ID: STU789
Subject: Biology

Q1. Describe the process of photosynthesis
Ans: Photosynthesis is the process by which plants convert light energy into chemical energy. It occurs in chloroplasts using chlorophyll.

Q2. What are the main parts of a cell?
Ans: Cell membrane, nucleus, cytoplasm, mitochondria, ribosomes

Q3. Explain cellular respiration
Ans: The process of breaking down glucose to release energy (ATP) in cells`,
      
      `Name: Mike Johnson
Student ID: 456789
Subject: English Literature

Essay: The Theme of Love in Romeo and Juliet

Shakespeare's Romeo and Juliet explores the theme of love through various relationships. The passionate love between Romeo and Juliet represents young, idealistic love that transcends family feuds.

The play shows how love can be both destructive and redemptive...`
    ];
    
    return sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
  }

  parseStudentInfo(extractedText) {
    const lines = extractedText.split('\n');
    const studentInfo = {
      name: '',
      rollNo: '',
      studentId: '',
      subject: '',
      date: '',
    };

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (lowerLine.includes('name:') || lowerLine.includes('student name:')) {
        studentInfo.name = line.split(':')[1]?.trim() || '';
      } else if (lowerLine.includes('roll') && lowerLine.includes('number')) {
        studentInfo.rollNo = line.split(':')[1]?.trim() || '';
      } else if (lowerLine.includes('student id') || lowerLine.includes('id:')) {
        studentInfo.studentId = line.split(':')[1]?.trim() || '';
      } else if (lowerLine.includes('subject:')) {
        studentInfo.subject = line.split(':')[1]?.trim() || '';
      } else if (lowerLine.includes('date:')) {
        studentInfo.date = line.split(':')[1]?.trim() || '';
      }
    });

    return studentInfo;
  }

  extractQuestions(extractedText) {
    const questions = [];
    const lines = extractedText.split('\n');
    let currentQuestion = null;
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Detect question patterns: Q1, Question 1, 1., 1)
      const questionMatch = trimmedLine.match(/^(?:Q(?:uestion)?\s*)(\d+)[\.\):]?\s*(.*)$/i) ||
                           trimmedLine.match(/^(\d+)[\.\)]\s*(.*)$/);
      
      if (questionMatch) {
        // Save previous question if exists
        if (currentQuestion) {
          questions.push(currentQuestion);
        }
        
        // Start new question
        currentQuestion = {
          number: parseInt(questionMatch[1]),
          question: questionMatch[2] || '',
          answer: '',
          startLine: index,
        };
      } else if (currentQuestion && trimmedLine) {
        // Check if this is an answer line
        if (trimmedLine.toLowerCase().startsWith('ans') || 
            trimmedLine.toLowerCase().startsWith('answer')) {
          currentQuestion.answer += trimmedLine.replace(/^(?:ans(?:wer)?:?\s*)/i, '') + '\n';
        } else if (!trimmedLine.toLowerCase().includes('question')) {
          // Add to current question or answer
          if (currentQuestion.answer) {
            currentQuestion.answer += trimmedLine + '\n';
          } else {
            currentQuestion.question += ' ' + trimmedLine;
          }
        }
      }
    });
    
    // Add the last question
    if (currentQuestion) {
      questions.push(currentQuestion);
    }
    
    return questions.map(q => ({
      ...q,
      question: q.question.trim(),
      answer: q.answer.trim(),
    }));
  }
}

export default new OCRService();

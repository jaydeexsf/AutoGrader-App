# AutoGrader - AI-Powered Exam Grading System

A React Native mobile application that helps teachers automatically grade handwritten exam papers using OCR and AI technology.

## Features

- **Teacher Authentication**: Secure login system for teachers
- **Paper Upload**: Capture photos or select images/PDFs of student papers
- **Enhanced OCR Text Extraction**: 
  - Google Vision API integration for production use
  - Fallback to simulated OCR for demo mode
- **Advanced AI Question Detection**: 
  - Multiple question format recognition (Q1, Question 1, 1., 1))
  - Smart identification of valid questions vs. irrelevant content
  - Automatic marks estimation based on question complexity
- **Intelligent Automated Grading**: 
  - Objective questions: Rule-based matching with answer keys
  - Subjective questions: DeepSeek API semantic grading with detailed feedback
  - Fallback to simulated grading for demo mode
- **Answer Key Management**: Create and manage answer keys for different subjects
- **Manual Review**: Teachers can adjust marks and review AI decisions
- **Class Management**: Track all students in a single class record
- **Export Options**: Generate comprehensive reports in CSV and PDF formats
- **API Configuration**: Settings screen for Google Vision and DeepSeek API keys
- **Demo Mode**: Full functionality without requiring API keys

## Workflow

1. **Login**: Teacher authenticates with username/password
2. **Upload Paper**: Capture or select student paper image
3. **Enter Student Info**: Roll number, name, subject
4. **AI Processing**:
   - OCR extracts text from paper
   - AI detects questions and filters out irrelevant content

### Smart Upload Workflows
- **Bulk Upload Mode** for processing multiple student scripts simultaneously
- **Student-by-Student Mode** for individual paper processing
- **Camera Integration** with Expo Camera for live capture
- **Gallery Selection** for existing images
- **Firebase Storage** for secure image storage and management

### Advanced OCR Technology
- **Multiple OCR Engines**: Tesseract.js, Google Vision API, DeepSeek VL2
- **Intelligent Fallback System** ensuring reliable text extraction
- **Student Information Parsing** for automatic identification
- **Question Detection** and text structuring

### AI-Powered Grading
- **DeepSeek API Integration** for advanced AI grading
- **Rubric-Based Assessment** with section-wise scoring
- **Semantic Analysis** for understanding student responses
- **Detailed Feedback Generation** with constructive comments
- **Flexible Scoring Systems** supporting various marking schemes

### Comprehensive Reporting
- **PDF Reports** with detailed student analysis and class statistics
- **Excel Exports** for data manipulation and further analysis
- **CSV Downloads** for integration with other systems
- **Analytics Dashboard** with performance trends and insights
- **Class Performance Metrics** including pass rates and distributions
- **Section Analysis** with detailed breakdown by topic areas
- **Recommendations Engine** for teaching improvements

### Data Management
- **Firestore Database** for scalable data storage
- **Real-time Synchronization** across devices
- **Batch Processing** with progress tracking
- **Secure File Storage** with Firebase Storage
- **User Data Privacy** with proper access controls

## 🛠 Technologies Used

### Frontend
- **React Native** with Expo SDK 50
- **React Navigation** for seamless navigation
- **React Native Paper** for Material Design components
- **Expo Linear Gradient** for modern UI effects
- **Expo Camera & Image Picker** for media handling

### Backend & Services
- **Firebase Authentication** for secure login
- **Firestore Database** for data storage
- **Firebase Storage** for file management
- **DeepSeek API** for AI-powered grading and OCR
- **Google Vision API** for OCR fallback
- **Tesseract.js** for client-side OCR

### Reporting & Analytics
- **jsPDF** for PDF generation
- **SheetJS (xlsx)** for Excel file creation
- **Custom Analytics Engine** for performance insights
- **File Download System** for report distribution

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- Expo CLI (`npm install -g @expo/cli`)
- React Native development environment
- Firebase project with Authentication, Firestore, and Storage enabled

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd AutoGrader
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Configuration
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication with Google, Facebook, and Microsoft providers
3. Create Firestore database with appropriate security rules
4. Enable Firebase Storage
5. Update `src/config/firebase.js` with your Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

### 4. API Keys Setup
Update the following services with your API keys:

**OCR Service** (`src/services/OCRService.js`):
```javascript
this.googleVisionApiKey = 'your-google-vision-api-key';
this.deepSeekApiKey = 'your-deepseek-api-key';
```

**AI Service** (`src/services/AIService.js`):
```javascript
this.deepSeekApiKey = 'your-deepseek-api-key';
```

### 5. Font Installation
The app uses Poppins font. Install it using:
```bash
npx expo install expo-font
```

### 6. Start Development Server
```bash
npx expo start
```

## 📱 Usage Guide

### Getting Started
1. **Launch the App** and choose your preferred login method
2. **Select Authentication**: Google, Facebook, Microsoft, or Demo login
3. **Navigate to Rubric Selection** to choose your assessment criteria
4. **Choose Upload Workflow**: Bulk processing or student-by-student

### Grading Workflow
1. **Upload Student Scripts** via camera or gallery
2. **OCR Processing** automatically extracts text from images
3. **AI Grading** analyzes responses against rubric criteria
4. **Review Results** with detailed feedback and scoring
5. **Generate Reports** in PDF, Excel, or CSV formats

### Report Generation
1. **Access Reports Screen** from the main navigation
2. **View Analytics** including class performance and trends
3. **Select Export Format**: PDF for detailed reports, Excel for data analysis, CSV for integration
4. **Download Reports** for sharing and record-keeping

## 🏗 Project Structure

```
src/
├── config/
│   └── firebase.js              # Firebase configuration
├── context/
│   ├── AuthContext.js           # Authentication state management
│   └── GradingContext.js        # Grading workflow state
├── screens/
│   ├── LoginScreen.js           # Authentication interface
│   ├── RubricSelectionScreen.js # Rubric management
│   ├── UploadWorkflowScreen.js  # Upload and processing
│   ├── ReportsScreen.js         # Analytics and reporting
│   └── [other screens...]
├── services/
│   ├── OCRService.js            # Text extraction services
│   ├── AIService.js             # AI grading engine
│   └── ReportService.js         # Report generation
└── styles/
    └── theme.js                 # Design system and styling
│   ├── AnswerKeyScreen.js  # Answer key management
│   └── SettingsScreen.js   # API configuration and settings
└── services/
    ├── OCRService.js       # Enhanced OCR with Google Vision API
    └── AIService.js        # Enhanced AI with DeepSeek API integration
```

## Configuration

### API Keys Setup
1. **Google Vision API**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Enable Vision API and create credentials
   - Copy your API key to Settings screen in the app

2. **DeepSeek API**:
   - Sign up at [DeepSeek Platform](https://platform.deepseek.com/)
   - Generate an API key from your dashboard
   - Enter the key in the app's Settings screen

### OCR Service
- **Production**: Uses Google Vision API for accurate handwriting recognition
- **Demo Mode**: Simulated OCR with realistic sample data
- Supports camera capture, gallery selection, and PDF upload
- Automatic fallback to demo mode if API key not configured

### AI Grading
- **Production**: DeepSeek API for intelligent semantic grading
- **Demo Mode**: Simulated AI grading with realistic scoring
- Enhanced question detection with multiple format support
- Automatic marks estimation based on question complexity
- Detailed feedback generation for each answer

### Answer Keys
- Create subject-specific answer keys through the app
- Support for both objective and subjective questions
- Automatic integration with grading system
- Persistent storage using AsyncStorage

## Class Report Format

The exported class report includes:
- Roll Number, Student Name, Subject
- Number of questions detected by AI
- Number of questions answered by student
- Auto-flagged irrelevant content count
- Individual question scores
- Total marks and calculated grade

## Demo Mode

The app includes demo functionality:
- Any username/password combination works for login
- Simulated OCR extraction with sample text
- Mock AI grading with realistic scoring
- All features work without external API keys

## Security Notes

- Store API keys securely (use environment variables in production)
- Implement proper authentication in production
- Consider data encryption for sensitive student information
- Regular security audits recommended

## Future Enhancements

- Cloud storage integration
- Multi-class management
- Advanced analytics and insights
- Batch processing capabilities
- Integration with school management systems
- Support for multiple languages

## Support

For issues or questions, please refer to the documentation or contact the development team.

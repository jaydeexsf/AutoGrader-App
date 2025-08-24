import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';

class ReportService {
  constructor() {
    this.reportTemplates = {
      detailed: 'Detailed Student Performance Report',
      summary: 'Class Summary Report',
      analytics: 'Performance Analytics Report'
    };
  }

  async generatePDFReport(batchData, reportType = 'detailed') {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 20;

      // Header
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(this.reportTemplates[reportType], pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Report metadata
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Subject/Module: ${batchData.rubricTitle}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Teacher: ${batchData.teacherName || 'N/A'}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Total Students: ${batchData.students.length}`, 20, yPosition);
      yPosition += 15;

      // Class Statistics
      const stats = this.calculateClassStatistics(batchData.students);
      doc.setFont('helvetica', 'bold');
      doc.text('Class Statistics:', 20, yPosition);
      yPosition += 10;
      
      doc.setFont('helvetica', 'normal');
      doc.text(`Average Score: ${stats.averageScore.toFixed(1)}%`, 25, yPosition);
      yPosition += 6;
      doc.text(`Highest Score: ${stats.highestScore.toFixed(1)}%`, 25, yPosition);
      yPosition += 6;
      doc.text(`Lowest Score: ${stats.lowestScore.toFixed(1)}%`, 25, yPosition);
      yPosition += 6;
      doc.text(`Pass Rate: ${stats.passRate.toFixed(1)}% (≥50%)`, 25, yPosition);
      yPosition += 15;

      // Always add student results table
      yPosition = this.addStudentResultsTable(doc, batchData, yPosition, pageWidth, pageHeight);

      if (reportType === 'detailed') {
        // Add detailed breakdown after table
        yPosition += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Detailed Section Analysis:', 20, yPosition);
        yPosition += 10;

        for (const student of batchData.students) {
          // Check if we need a new page
          if (yPosition > pageHeight - 40) {
            doc.addPage();
            yPosition = 20;
          }

          doc.setFont('helvetica', 'bold');
          doc.text(`${student.name} (ID: ${student.id})`, 20, yPosition);
          yPosition += 8;

          // Section scores breakdown
          if (student.sectionScores) {
            doc.setFont('helvetica', 'normal');
            Object.entries(student.sectionScores).forEach(([section, score]) => {
              doc.text(`  ${section}: ${score.totalMarks}/${score.maxMarks} (${score.percentage.toFixed(1)}%)`, 25, yPosition);
              yPosition += 5;
            });
          }
          yPosition += 8;
        }
      }

      return {
        success: true,
        pdfBlob: doc.output('blob'),
        fileName: `${batchData.rubricTitle}_Report_${new Date().toISOString().split('T')[0]}.pdf`
      };
    } catch (error) {
      console.error('PDF generation error:', error);
      return {
        success: false,
        error: 'Failed to generate PDF report'
      };
    }
  }

  async generateExcelReport(batchData) {
    try {
      const workbook = XLSX.utils.book_new();

      // Student Results Sheet (Main Table)
      const tableData = this.createStudentResultsTableData(batchData);
      const studentSheet = XLSX.utils.aoa_to_sheet(tableData);
      
      // Style the header row
      const headerRange = XLSX.utils.decode_range(studentSheet['!ref']);
      for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
        if (!studentSheet[cellAddress]) continue;
        studentSheet[cellAddress].s = {
          font: { bold: true, color: { rgb: 'FFFFFF' } },
          fill: { fgColor: { rgb: '2C3E50' } },
          alignment: { horizontal: 'center' }
        };
      }
      
      XLSX.utils.book_append_sheet(workbook, studentSheet, 'Student Results');

      // Summary Sheet
      const summaryData = [
        ['AutoGrader Report'],
        [''],
        ['Subject/Module:', batchData.rubricTitle],
        ['Teacher:', batchData.teacherName || 'N/A'],
        ['Date Generated:', new Date().toLocaleDateString()],
        ['Total Students:', batchData.students.length],
        [''],
        ['Class Statistics:'],
        ...this.getClassStatisticsForExcel(batchData.students)
      ];

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      // Detailed Questions Sheet (if available)
      if (batchData.students[0]?.gradedQuestions) {
        this.addQuestionsSheet(workbook, batchData);
      }

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

      return {
        success: true,
        excelBlob: blob,
        fileName: `${batchData.rubricTitle}_Report_${new Date().toISOString().split('T')[0]}.xlsx`
      };
    } catch (error) {
      console.error('Excel generation error:', error);
      return {
        success: false,
        error: 'Failed to generate Excel report'
      };
    }
  }

  async generateCSVReport(batchData) {
    try {
      const csvData = [];
      
      // Header information
      csvData.push(['AutoGrader Report']);
      csvData.push(['Subject/Module', batchData.rubricTitle]);
      csvData.push(['Teacher', batchData.teacherName || 'N/A']);
      csvData.push(['Date Generated', new Date().toLocaleDateString()]);
      csvData.push(['Total Students', batchData.students.length]);
      csvData.push([]);

      // Student results table (same structure as Excel/PDF)
      const tableData = this.createStudentResultsTableData(batchData);
      csvData.push(...tableData);

      // Convert to CSV string
      const csvString = csvData.map(row => 
        row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ).join('\n');

      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8' });

      return {
        success: true,
        csvBlob: blob,
        fileName: `${batchData.rubricTitle}_Report_${new Date().toISOString().split('T')[0]}.csv`
      };
    } catch (error) {
      console.error('CSV generation error:', error);
      return {
        success: false,
        error: 'Failed to generate CSV report'
      };
    }
  }

  // Create standardized table data for all export formats
  createStudentResultsTableData(batchData) {
    const sectionNames = Object.keys(batchData.students[0]?.sectionScores || {});
    const tableHeaders = ['ID', 'Name', ...sectionNames, 'Total Score', 'Remarks'];
    const tableData = [tableHeaders];
    
    batchData.students.forEach(student => {
      const row = [
        student.id,
        student.name
      ];
      
      // Add section scores
      sectionNames.forEach(section => {
        const sectionScore = student.sectionScores?.[section];
        row.push(sectionScore ? `${sectionScore.totalMarks}/${sectionScore.maxMarks}` : 'N/A');
      });
      
      // Add total score and remarks
      row.push(`${student.totalScore}/${batchData.maxMarks}`);
      row.push(student.percentage >= 90 ? 'Excellent' : 
               student.percentage >= 70 ? 'Good' : 
               student.percentage >= 50 ? 'Satisfactory' : 'Needs Improvement');
      
      tableData.push(row);
    });
    
    return tableData;
  }

  // Add properly formatted table to PDF
  addStudentResultsTable(doc, batchData, startY, pageWidth, pageHeight) {
    const tableData = this.createStudentResultsTableData(batchData);
    const headers = tableData[0];
    const rows = tableData.slice(1);
    
    let yPosition = startY;
    const leftMargin = 20;
    const columnWidth = (pageWidth - 40) / headers.length;
    const rowHeight = 8;
    
    // Add table title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Student Results Table', leftMargin, yPosition);
    yPosition += 15;
    
    // Draw table headers
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    
    // Header background
    doc.setFillColor(44, 62, 80); // Dark blue
    doc.rect(leftMargin, yPosition - 6, pageWidth - 40, rowHeight + 2, 'F');
    
    // Header text (white)
    doc.setTextColor(255, 255, 255);
    headers.forEach((header, index) => {
      const x = leftMargin + (index * columnWidth) + 2;
      doc.text(header, x, yPosition, { maxWidth: columnWidth - 4 });
    });
    
    yPosition += rowHeight + 2;
    doc.setTextColor(0, 0, 0); // Reset to black
    doc.setFont('helvetica', 'normal');
    
    // Draw table rows
    rows.forEach((row, rowIndex) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
      }
      
      // Alternating row colors
      if (rowIndex % 2 === 0) {
        doc.setFillColor(248, 249, 250); // Light gray
        doc.rect(leftMargin, yPosition - 6, pageWidth - 40, rowHeight + 2, 'F');
      }
      
      // Row data
      row.forEach((cell, cellIndex) => {
        const x = leftMargin + (cellIndex * columnWidth) + 2;
        const cellText = String(cell);
        
        // Right align numbers, left align text
        const isNumber = cellIndex >= 2 && cellIndex < row.length - 1; // Section scores and total
        const align = isNumber ? 'right' : 'left';
        const textX = isNumber ? x + columnWidth - 4 : x;
        
        doc.text(cellText, textX, yPosition, { 
          maxWidth: columnWidth - 4,
          align: align
        });
      });
      
      yPosition += rowHeight + 2;
    });
    
    // Draw table borders
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    
    // Outer border
    const tableHeight = (rows.length + 1) * (rowHeight + 2);
    doc.rect(leftMargin, startY + 15 - 6, pageWidth - 40, tableHeight);
    
    // Column borders
    for (let i = 1; i < headers.length; i++) {
      const x = leftMargin + (i * columnWidth);
      doc.line(x, startY + 15 - 6, x, startY + 15 - 6 + tableHeight);
    }
    
    // Row borders
    for (let i = 1; i <= rows.length; i++) {
      const y = startY + 15 - 6 + (i * (rowHeight + 2));
      doc.line(leftMargin, y, pageWidth - 20, y);
    }
    
    return yPosition + 10;
  }

  calculateClassStatistics(students) {
    if (students.length === 0) {
      return {
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        passRate: 0
      };
    }

    const scores = students.map(s => s.percentage || 0);
    const passCount = students.filter(s => (s.percentage || 0) >= 50).length;

    return {
      averageScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      passRate: (passCount / students.length) * 100
    };
  }

  calculateGrade(percentage) {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  }

  getClassStatisticsForExcel(students) {
    const stats = this.calculateClassStatistics(students);
    return [
      ['Average Score:', `${stats.averageScore.toFixed(1)}%`],
      ['Highest Score:', `${stats.highestScore.toFixed(1)}%`],
      ['Lowest Score:', `${stats.lowestScore.toFixed(1)}%`],
      ['Pass Rate:', `${stats.passRate.toFixed(1)}%`],
      ['']
    ];
  }

  addSummaryTable(doc, students, startY) {
    const headers = ['Student Name', 'ID', 'Score', 'Percentage', 'Grade'];
    const columnWidths = [60, 30, 25, 25, 20];
    let yPos = startY;

    // Table header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    let xPos = 20;
    
    headers.forEach((header, index) => {
      doc.text(header, xPos, yPos);
      xPos += columnWidths[index];
    });
    
    yPos += 8;
    doc.line(20, yPos - 2, 180, yPos - 2); // Header underline

    // Table rows
    doc.setFont('helvetica', 'normal');
    students.forEach(student => {
      if (yPos > 270) { // New page if needed
        doc.addPage();
        yPos = 20;
      }

      xPos = 20;
      const rowData = [
        student.name.substring(0, 25), // Truncate long names
        student.id,
        `${student.totalScore}/${student.maxMarks || 100}`,
        `${student.percentage.toFixed(1)}%`,
        this.calculateGrade(student.percentage)
      ];

      rowData.forEach((data, index) => {
        doc.text(String(data), xPos, yPos);
        xPos += columnWidths[index];
      });
      
      yPos += 6;
    });
  }

  addQuestionsSheet(workbook, batchData) {
    const questionData = [['Student Name', 'Student ID', 'Question #', 'Question Text', 'Student Answer', 'Marks Awarded', 'Max Marks', 'Feedback', 'Section']];

    batchData.students.forEach(student => {
      student.gradedQuestions?.forEach(question => {
        questionData.push([
          student.name,
          student.id,
          question.number,
          question.text,
          question.studentAnswer,
          question.marksAwarded,
          question.maxMarks,
          question.feedback,
          question.rubricSection || 'General'
        ]);
      });
    });

    const questionSheet = XLSX.utils.aoa_to_sheet(questionData);
    XLSX.utils.book_append_sheet(workbook, questionSheet, 'Question Details');
  }

  async downloadFile(blob, fileName) {
    try {
      // For web environments
      if (typeof window !== 'undefined' && window.document) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        return { success: true };
      }
      
      // For React Native, you would use expo-sharing or similar
      // This is a placeholder for mobile implementation
      return { success: true, message: 'File ready for download' };
    } catch (error) {
      console.error('Download error:', error);
      return { success: false, error: 'Failed to download file' };
    }
  }

  async generateAnalyticsReport(batchData) {
    try {
      const analytics = {
        classPerformance: this.calculateClassStatistics(batchData.students),
        sectionAnalysis: this.analyzeSectionPerformance(batchData.students),
        questionAnalysis: this.analyzeQuestionPerformance(batchData.students),
        trends: this.identifyPerformanceTrends(batchData.students),
        recommendations: this.generateRecommendations(batchData.students)
      };

      return {
        success: true,
        analytics
      };
    } catch (error) {
      console.error('Analytics generation error:', error);
      return {
        success: false,
        error: 'Failed to generate analytics'
      };
    }
  }

  analyzeSectionPerformance(students) {
    const sectionStats = {};
    
    students.forEach(student => {
      if (student.sectionScores) {
        Object.entries(student.sectionScores).forEach(([section, score]) => {
          if (!sectionStats[section]) {
            sectionStats[section] = {
              scores: [],
              totalStudents: 0
            };
          }
          sectionStats[section].scores.push(score.percentage);
          sectionStats[section].totalStudents++;
        });
      }
    });

    // Calculate statistics for each section
    Object.keys(sectionStats).forEach(section => {
      const scores = sectionStats[section].scores;
      sectionStats[section].average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      sectionStats[section].highest = Math.max(...scores);
      sectionStats[section].lowest = Math.min(...scores);
      sectionStats[section].passRate = (scores.filter(score => score >= 50).length / scores.length) * 100;
    });

    return sectionStats;
  }

  analyzeQuestionPerformance(students) {
    const questionStats = {};
    
    students.forEach(student => {
      student.gradedQuestions?.forEach(question => {
        if (!questionStats[question.number]) {
          questionStats[question.number] = {
            text: question.text,
            scores: [],
            totalStudents: 0,
            section: question.rubricSection
          };
        }
        
        const percentage = (question.marksAwarded / question.maxMarks) * 100;
        questionStats[question.number].scores.push(percentage);
        questionStats[question.number].totalStudents++;
      });
    });

    // Calculate statistics for each question
    Object.keys(questionStats).forEach(questionNum => {
      const scores = questionStats[questionNum].scores;
      questionStats[questionNum].average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      questionStats[questionNum].difficulty = this.calculateDifficulty(questionStats[questionNum].average);
    });

    return questionStats;
  }

  calculateDifficulty(averageScore) {
    if (averageScore >= 80) return 'Easy';
    if (averageScore >= 60) return 'Medium';
    if (averageScore >= 40) return 'Hard';
    return 'Very Hard';
  }

  identifyPerformanceTrends(students) {
    // This would analyze trends across multiple assessments
    // For now, return basic insights
    const scores = students.map(s => s.percentage);
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    
    return {
      classAverage: average,
      distribution: {
        excellent: scores.filter(s => s >= 90).length,
        good: scores.filter(s => s >= 70 && s < 90).length,
        satisfactory: scores.filter(s => s >= 50 && s < 70).length,
        needsImprovement: scores.filter(s => s < 50).length
      }
    };
  }

  generateRecommendations(students) {
    const stats = this.calculateClassStatistics(students);
    const recommendations = [];

    if (stats.averageScore < 60) {
      recommendations.push('Class average is below 60%. Consider reviewing teaching methods and providing additional support.');
    }

    if (stats.passRate < 70) {
      recommendations.push('Pass rate is below 70%. Consider offering remedial classes or additional practice sessions.');
    }

    if (stats.highestScore - stats.lowestScore > 50) {
      recommendations.push('Large performance gap detected. Consider differentiated instruction approaches.');
    }

    return recommendations;
  }
}

export default new ReportService();

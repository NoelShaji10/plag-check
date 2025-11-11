const mongoose = require('mongoose');

/**
 * Submission Schema
 * Stores uploaded documents and their metadata
 */
const SubmissionSchema = new mongoose.Schema({
  // Basic information
  fileName: {
    type: String,
    required: [true, 'File name is required'],
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true,
    enum: ['txt', 'pdf', 'docx']
  },
  fileSize: {
    type: Number,
    required: true
  },
  
  // Content
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true
  },
  wordCount: {
    type: Number,
    default: 0
  },
  
  // User information
  studentName: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true,
    maxlength: [100, 'Student name cannot exceed 100 characters']
  },
  studentEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  
  // Processing status
  status: {
    type: String,
    enum: ['uploaded', 'processed', 'analyzed', 'error'],
    default: 'uploaded'
  },
  
  // Analysis results
  plagiarismScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  totalWords: {
    type: Number,
    default: 0
  },
  matchedWords: {
    type: Number,
    default: 0
  },
  
  // Similarity matches
  matches: [{
    sourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: true
    },
    sourceName: {
      type: String,
      required: true
    },
    similarity: {
      type: Number,
      required: true,
      min: 0,
      max: 1
    },
    matchedText: {
      type: String,
      required: true
    },
    startIndex: {
      type: Number,
      required: true
    },
    endIndex: {
      type: Number,
      required: true
    },
    matchedWords: {
      type: Number,
      default: 0
    }
  }],
  
  // Metadata
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  analyzedAt: {
    type: Date
  },
  lastChecked: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
SubmissionSchema.index({ studentName: 1 });
SubmissionSchema.index({ uploadedAt: -1 });
SubmissionSchema.index({ plagiarismScore: -1 });
SubmissionSchema.index({ status: 1 });

// Virtual for formatted plagiarism score
SubmissionSchema.virtual('formattedScore').get(function() {
  return `${this.plagiarismScore.toFixed(1)}%`;
});

// Virtual for analysis status
SubmissionSchema.virtual('isAnalyzed').get(function() {
  return this.status === 'analyzed';
});

// Pre-save middleware to calculate word count
SubmissionSchema.pre('save', function(next) {
  if (this.content && this.isModified('content')) {
    this.wordCount = this.content.split(/\s+/).filter(word => word.length > 0).length;
  }
  next();
});

// Static method to find similar submissions
SubmissionSchema.statics.findSimilarSubmissions = async function(currentSubmissionId, threshold = 0.7) {
  const currentSubmission = await this.findById(currentSubmissionId);
  if (!currentSubmission) {
    throw new Error('Submission not found');
  }
  
  // Find other submissions to compare against
  const otherSubmissions = await this.find({
    _id: { $ne: currentSubmissionId },
    status: 'analyzed',
    content: { $exists: true, $ne: '' }
  });
  
  return otherSubmissions;
};

// Instance method to update plagiarism analysis
SubmissionSchema.methods.updateAnalysis = function(score, matches) {
  this.plagiarismScore = score;
  this.matches = matches;
  this.matchedWords = matches.reduce((total, match) => total + match.matchedWords, 0);
  this.totalWords = this.wordCount;
  this.status = 'analyzed';
  this.analyzedAt = new Date();
  return this.save();
};

// Instance method to get summary
SubmissionSchema.methods.getSummary = function() {
  return {
    id: this._id,
    fileName: this.fileName,
    studentName: this.studentName,
    plagiarismScore: this.plagiarismScore,
    totalWords: this.totalWords,
    matchedWords: this.matchedWords,
    matchesCount: this.matches.length,
    uploadedAt: this.uploadedAt,
    status: this.status
  };
};

module.exports = mongoose.model('Submission', SubmissionSchema);

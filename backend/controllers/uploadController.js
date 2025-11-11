const Submission = require('../models/Submission');
const { extractText, isValidFileType, isValidFileSize, getFileSizeInMB } = require('../utils/textExtractor');

/**
 * Upload Controller
 * Handles file uploads and text extraction
 */

/**
 * Upload a file and extract its text content
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadFile = async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { studentName, studentEmail } = req.body;
    const { originalname, mimetype, size, buffer } = req.file;

    // Validate required fields
    if (!studentName || studentName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Student name is required'
      });
    }

    // Validate file type
    if (!isValidFileType(originalname, mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported file type. Please upload TXT, PDF, or DOCX files only.'
      });
    }

    // Validate file size
    if (!isValidFileSize(size)) {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB.'
      });
    }

    console.log(`Processing file: ${originalname} (${getFileSizeInMB(size)} MB)`);

    // Extract text from file
    const extractionResult = await extractText(buffer, originalname, mimetype);

    if (!extractionResult.success) {
      return res.status(400).json({
        success: false,
        message: extractionResult.error || 'Failed to extract text from file'
      });
    }

    // Check if content is empty
    if (!extractionResult.content || extractionResult.content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No text content found in the file'
      });
    }

    // Check minimum word count
    if (extractionResult.wordCount < 10) {
      return res.status(400).json({
        success: false,
        message: 'Document must contain at least 10 words'
      });
    }

    // Get file extension
    const fileExtension = originalname.split('.').pop().toLowerCase();

    // Create new submission
    const submission = new Submission({
      fileName: originalname,
      originalName: originalname,
      fileType: fileExtension,
      fileSize: size,
      content: extractionResult.content,
      wordCount: extractionResult.wordCount,
      studentName: studentName.trim(),
      studentEmail: studentEmail ? studentEmail.trim() : undefined,
      status: 'uploaded'
    });

    // Save to database
    await submission.save();

    console.log(`✅ File uploaded successfully: ${originalname} (${extractionResult.wordCount} words)`);

    // Return success response
    res.status(201).json({
      success: true,
      message: 'File uploaded and processed successfully',
      submission: {
        id: submission._id,
        fileName: submission.fileName,
        originalName: submission.originalName,
        fileType: submission.fileType,
        fileSize: submission.fileSize,
        fileSizeMB: getFileSizeInMB(submission.fileSize),
        wordCount: submission.wordCount,
        studentName: submission.studentName,
        studentEmail: submission.studentEmail,
        status: submission.status,
        uploadedAt: submission.uploadedAt,
        content: submission.content.substring(0, 200) + '...' // Preview only
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during file upload',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Upload text directly (manual input)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadText = async (req, res) => {
  try {
    const { studentName, studentEmail, content } = req.body;

    // Validate required fields
    if (!studentName || studentName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Student name is required'
      });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Content is required'
      });
    }

    // Count words
    const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;

    // Check minimum word count
    if (wordCount < 10) {
      return res.status(400).json({
        success: false,
        message: 'Content must contain at least 10 words'
      });
    }

    // Create new submission
    const submission = new Submission({
      fileName: 'manual_input.txt',
      originalName: 'manual_input.txt',
      fileType: 'txt',
      fileSize: Buffer.byteLength(content, 'utf8'),
      content: content.trim(),
      wordCount: wordCount,
      studentName: studentName.trim(),
      studentEmail: studentEmail ? studentEmail.trim() : undefined,
      status: 'uploaded'
    });

    // Save to database
    await submission.save();

    console.log(`✅ Text uploaded successfully: ${wordCount} words`);

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Text uploaded successfully',
      submission: {
        id: submission._id,
        fileName: submission.fileName,
        fileType: submission.fileType,
        wordCount: submission.wordCount,
        studentName: submission.studentName,
        studentEmail: submission.studentEmail,
        status: submission.status,
        uploadedAt: submission.uploadedAt,
        content: submission.content.substring(0, 200) + '...' // Preview only
      }
    });

  } catch (error) {
    console.error('Text upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during text upload',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get submission by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await Submission.findById(id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    res.json({
      success: true,
      submission: {
        id: submission._id,
        fileName: submission.fileName,
        originalName: submission.originalName,
        fileType: submission.fileType,
        fileSize: submission.fileSize,
        fileSizeMB: getFileSizeInMB(submission.fileSize),
        wordCount: submission.wordCount,
        studentName: submission.studentName,
        studentEmail: submission.studentEmail,
        status: submission.status,
        plagiarismScore: submission.plagiarismScore,
        totalWords: submission.totalWords,
        matchedWords: submission.matchedWords,
        matches: submission.matches,
        uploadedAt: submission.uploadedAt,
        analyzedAt: submission.analyzedAt,
        content: submission.content // Full content for analysis
      }
    });

  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all submissions with pagination
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getSubmissions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};
    if (req.query.studentName) {
      filter.studentName = { $regex: req.query.studentName, $options: 'i' };
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Get submissions with pagination
    const submissions = await Submission.find(filter)
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-content'); // Exclude content for list view

    const total = await Submission.countDocuments(filter);

    res.json({
      success: true,
      submissions: submissions.map(submission => ({
        id: submission._id,
        fileName: submission.fileName,
        originalName: submission.originalName,
        fileType: submission.fileType,
        fileSizeMB: getFileSizeInMB(submission.fileSize),
        wordCount: submission.wordCount,
        studentName: submission.studentName,
        status: submission.status,
        plagiarismScore: submission.plagiarismScore,
        uploadedAt: submission.uploadedAt,
        analyzedAt: submission.analyzedAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  uploadFile,
  uploadText,
  getSubmission,
  getSubmissions
};

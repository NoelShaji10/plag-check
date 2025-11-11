const express = require('express');
const multer = require('multer');
const { uploadFile, uploadText, getSubmission, getSubmissions } = require('../controllers/uploadController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1 // Only one file at a time
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    const allowedMimeTypes = [
      'text/plain',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    const allowedExtensions = ['.txt', '.pdf', '.docx', '.doc'];
    const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    
    if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only TXT, PDF, and DOCX files are allowed.'), false);
    }
  }
});

// Error handling middleware for multer
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Only one file is allowed per upload.'
      });
    }
  }
  
  if (error.message) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
};

/**
 * @route   POST /api/upload/file
 * @desc    Upload a file and extract text content
 * @access  Public
 * @body    {file: File, studentName: string, studentEmail?: string}
 */
router.post('/file', upload.single('file'), handleMulterError, uploadFile);

/**
 * @route   POST /api/upload/text
 * @desc    Upload text content directly
 * @access  Public
 * @body    {content: string, studentName: string, studentEmail?: string}
 */
router.post('/text', uploadText);

/**
 * @route   GET /api/upload/submission/:id
 * @desc    Get a specific submission by ID
 * @access  Public
 * @params  {id: string} - Submission ID
 */
router.get('/submission/:id', getSubmission);

/**
 * @route   GET /api/upload/submissions
 * @desc    Get all submissions with pagination and filtering
 * @access  Public
 * @query   {page?: number, limit?: number, studentName?: string, status?: string}
 */
router.get('/submissions', getSubmissions);

module.exports = router;

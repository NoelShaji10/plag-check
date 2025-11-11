const express = require('express');
const { checkPlagiarism, getReport, getReports, getSubmissionStatus } = require('../controllers/checkController');

const router = express.Router();

/**
 * @route   POST /api/check/plagiarism
 * @desc    Check for plagiarism against existing submissions
 * @access  Public
 * @body    {submissionId: string, threshold?: number}
 */
router.post('/plagiarism', checkPlagiarism);

/**
 * @route   GET /api/check/status/:id
 * @desc    Get the status of a submission
 * @access  Public
 * @params  {id: string} - Submission ID
 */
router.get('/status/:id', getSubmissionStatus);

/**
 * @route   GET /api/check/report/:id
 * @desc    Get plagiarism report by submission ID
 * @access  Public
 * @params  {id: string} - Submission ID
 */
router.get('/report/:id', getReport);

/**
 * @route   GET /api/check/reports
 * @desc    Get all plagiarism reports with pagination and filtering
 * @access  Public
 * @query   {page?: number, limit?: number, studentName?: string, minScore?: number}
 */
router.get('/reports', getReports);

module.exports = router;

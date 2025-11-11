const Submission = require('../models/Submission');
const { 
  computeComprehensiveSimilarity, 
  findSimilarSegments, 
  calculatePlagiarismPercentage,
  getSimilarityStats 
} = require('../utils/similarity');

/**
 * Check Controller
 * Handles plagiarism detection and analysis
 */

const runPlagiarismCheckInBackground = async (submissionId, threshold) => {
  try {
    const targetSubmission = await Submission.findById(submissionId);
    if (!targetSubmission) {
      console.error(`Submission ${submissionId} not found for background check.`);
      return;
    }

    console.log(`🔍 Starting background plagiarism check for: ${targetSubmission.fileName}`);

    const otherSubmissions = await Submission.find({
      _id: { $ne: submissionId },
      status: { $in: ['uploaded', 'analyzed'] },
      content: { $exists: true, $ne: '' },
      wordCount: { $gte: 10 }
    });

    if (otherSubmissions.length === 0) {
      await targetSubmission.updateAnalysis(0, []);
      console.log(`✅ No other submissions to compare against for ${targetSubmission.fileName}.`);
      return;
    }

    const startTime = Date.now();
    const matches = [];
    let totalComparisons = 0;

    for (const otherSubmission of otherSubmissions) {
      try {
        totalComparisons++;
        const similarityResult = computeComprehensiveSimilarity(
          targetSubmission.content,
          otherSubmission.content
        );

        if (similarityResult.overall >= threshold) {
          const segments = findSimilarSegments(
            otherSubmission.content,
            targetSubmission.content,
            threshold
          );

          for (const segment of segments) {
            const matchedWords = segment.targetText.split(/\s+/).length;
            matches.push({
              sourceId: otherSubmission._id,
              sourceName: otherSubmission.fileName,
              studentName: otherSubmission.studentName,
              similarity: segment.similarity,
              matchedText: segment.targetText,
              startIndex: segment.targetStartIndex,
              endIndex: segment.targetEndIndex,
              matchedWords: matchedWords,
              sourceText: segment.sourceText,
              sourceStartIndex: segment.sourceStartIndex,
              sourceEndIndex: segment.sourceEndIndex,
              algorithm: 'tfidf',
              confidence: segment.similarity
            });
          }
        }
      } catch (error) {
        console.error(`Error comparing with ${otherSubmission.fileName}:`, error);
        continue;
      }
    }

    const uniqueMatches = removeDuplicateMatches(matches);
    const plagiarismPercentage = calculatePlagiarismPercentage(
      uniqueMatches,
      targetSubmission.wordCount
    );

    await targetSubmission.updateAnalysis(plagiarismPercentage, uniqueMatches);

    const processingTime = Date.now() - startTime;
    console.log(`✅ Plagiarism check completed: ${plagiarismPercentage.toFixed(1)}% similarity in ${processingTime}ms`);

  } catch (error) {
    console.error('Background plagiarism check error:', error);
    try {
      await Submission.findByIdAndUpdate(submissionId, { status: 'error' });
    } catch (updateError) {
      console.error('Error updating submission status to error:', updateError);
    }
  }
};


/**
 * Check for plagiarism against existing submissions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const checkPlagiarism = async (req, res) => {
  try {
    const { submissionId, threshold = 0.7 } = req.body;

    if (!submissionId) {
      return res.status(400).json({
        success: false,
        message: 'Submission ID is required'
      });
    }

    const targetSubmission = await Submission.findById(submissionId);
    if (!targetSubmission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    targetSubmission.status = 'processing';
    await targetSubmission.save();

    // Run the check in the background
    runPlagiarismCheckInBackground(submissionId, threshold);

    res.json({
      success: true,
      message: 'Plagiarism check started.',
      submissionId: submissionId
    });

  } catch (error) {
    console.error('Plagiarism check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during plagiarism check',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get submission status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getSubmissionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const submission = await Submission.findById(id).select('status plagiarismScore');

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    res.json({
      success: true,
      status: submission.status,
      plagiarismScore: submission.plagiarismScore
    });

  } catch (error) {
    console.error('Get submission status error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Get plagiarism report by submission ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getReport = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await Submission.findById(id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (submission.status !== 'analyzed') {
      return res.status(400).json({
        success: false,
        message: 'Submission has not been analyzed yet'
      });
    }

    // Get source submission details for matches
    const matchesWithDetails = await Promise.all(
      submission.matches.map(async (match) => {
        const sourceSubmission = await Submission.findById(match.sourceId)
          .select('fileName studentName uploadedAt');
        
        return {
          ...match.toObject(),
          sourceFileName: sourceSubmission?.fileName || 'Unknown',
          sourceStudentName: sourceSubmission?.studentName || 'Unknown',
          sourceUploadedAt: sourceSubmission?.uploadedAt || null
        };
      })
    );

    res.json({
      success: true,
      report: {
        submissionId: submission._id,
        fileName: submission.fileName,
        studentName: submission.studentName,
        plagiarismScore: submission.plagiarismScore,
        totalWords: submission.totalWords,
        matchedWords: submission.matchedWords,
        matches: matchesWithDetails,
        uploadedAt: submission.uploadedAt,
        analyzedAt: submission.analyzedAt,
        content: submission.content
      }
    });

  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all reports with pagination
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter for analyzed submissions
    const filter = { status: 'analyzed' };
    if (req.query.studentName) {
      filter.studentName = { $regex: req.query.studentName, $options: 'i' };
    }
    if (req.query.minScore) {
      filter.plagiarismScore = { $gte: parseFloat(req.query.minScore) };
    }

    // Get reports with pagination
    const submissions = await Submission.find(filter)
      .sort({ analyzedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-content -matches'); // Exclude heavy fields for list view

    const total = await Submission.countDocuments(filter);

    res.json({
      success: true,
      reports: submissions.map(submission => ({
        id: submission._id,
        fileName: submission.fileName,
        studentName: submission.studentName,
        plagiarismScore: submission.plagiarismScore,
        totalWords: submission.totalWords,
        matchedWords: submission.matchedWords,
        matchesCount: submission.matches.length,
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
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Remove duplicate matches based on text content and position
 * @param {Array} matches - Array of matches
 * @returns {Array} Unique matches
 */
function removeDuplicateMatches(matches) {
  const uniqueMatches = [];
  const seen = new Set();

  for (const match of matches) {
    const key = `${match.startIndex}-${match.endIndex}-${match.matchedText.substring(0, 50)}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      uniqueMatches.push(match);
    }
  }

  // Sort by similarity (highest first)
  return uniqueMatches.sort((a, b) => b.similarity - a.similarity);
}

module.exports = {
  checkPlagiarism,
  getReport,
  getReports,
  getSubmissionStatus
};

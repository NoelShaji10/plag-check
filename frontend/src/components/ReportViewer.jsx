import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  User, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Download,
  BarChart3,
  Eye,
  EyeOff
} from 'lucide-react';
import { checkPlagiarism, getSubmissionStatus, getReport } from '../services/api';
import { PlagiarismChart } from './PlagiarismChart';
import { HighlightedText } from './HighlightedText';
import { MatchesList } from './MatchesList';

export const ReportViewer = ({ data, onCheckComplete, onError, setLoading }) => {
  const [showFullContent, setShowFullContent] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const pollingRef = useRef(null);

  useEffect(() => {
    if (data.status === 'analyzing') {
      performPlagiarismCheck();
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [data.status]);

  const pollForResults = (submissionId) => {
    const pollStartTime = Date.now();
    const maxPollTime = 2 * 60 * 1000; // 2 minutes

    pollingRef.current = setInterval(async () => {
      if (Date.now() - pollStartTime > maxPollTime) {
        clearInterval(pollingRef.current);
        onError(new Error('Analysis timed out. Please try again later.'));
        return;
      }

      try {
        const statusRes = await getSubmissionStatus(submissionId);
        if (statusRes.status === 'analyzed') {
          clearInterval(pollingRef.current);
          const reportRes = await getReport(submissionId);
          onCheckComplete(reportRes.report);
        } else if (statusRes.status === 'error') {
          clearInterval(pollingRef.current);
          onError(new Error('An error occurred during analysis.'));
        }
      } catch (error) {
        clearInterval(pollingRef.current);
        onError(error);
      }
    }, 3000);
  };

  const performPlagiarismCheck = async () => {
    try {
      const response = await checkPlagiarism({
        submissionId: data.submission.id,
        threshold: 0.7
      });
      if (response.success) {
        pollForResults(response.submissionId);
      } else {
        onError(new Error(response.message || 'Failed to start plagiarism check.'));
      }
    } catch (error) {
      onError(error);
    }
  };

  const getScoreColor = (score) => {
    if (score < 20) return 'text-success-600 bg-success-100';
    if (score < 50) return 'text-warning-600 bg-warning-100';
    return 'text-danger-600 bg-danger-100';
  };

  const getScoreLabel = (score) => {
    if (score < 20) return 'Low Risk';
    if (score < 50) return 'Medium Risk';
    return 'High Risk';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!data) return null;

  const { submission, report, status } = data;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Plagiarism Analysis Report
        </h2>
        <p className="text-lg text-gray-600">
          Analysis results for {submission.fileName}
        </p>
      </div>

      {/* Processing Status */}
      {status === 'analyzing' && (
        <div className="card">
          <div className="flex items-center justify-center space-x-3">
            <Clock className="w-5 h-5 text-primary-600 animate-spin" />
            <span className="text-lg font-medium text-gray-900">
              Analyzing document for plagiarism...
            </span>
          </div>
          <p className="text-sm text-gray-500 text-center mt-2">
            This may take a few moments depending on document size and database content.
          </p>
        </div>
      )}

      {/* Report Content */}
      {status === 'completed' && report && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Plagiarism Score */}
            <div className="card text-center">
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${getScoreColor(report.plagiarismScore)}`}>
                <span className="text-2xl font-bold">
                  {report.plagiarismScore.toFixed(1)}%
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Plagiarism Score</h3>
              <p className={`text-sm font-medium ${getScoreColor(report.plagiarismScore).split(' ')[0]}`}>
                {getScoreLabel(report.plagiarismScore)}
              </p>
            </div>

            {/* Total Words */}
            <div className="card text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
                <FileText className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Total Words</h3>
              <p className="text-2xl font-bold text-primary-600">{report.totalWords}</p>
            </div>

            {/* Matched Words */}
            <div className="card text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-warning-100 rounded-full mb-4">
                <AlertTriangle className="w-8 h-8 text-warning-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Matched Words</h3>
              <p className="text-2xl font-bold text-warning-600">{report.matchedWords}</p>
            </div>

            {/* Matches Found */}
            <div className="card text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-danger-100 rounded-full mb-4">
                <BarChart3 className="w-8 h-8 text-danger-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Matches Found</h3>
              <p className="text-2xl font-bold text-danger-600">{report.matches.length}</p>
            </div>
          </div>

          {/* Document Information */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">File Name</p>
                  <p className="font-medium text-gray-900">{submission.fileName}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Student</p>
                  <p className="font-medium text-gray-900">{submission.studentName}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Uploaded</p>
                  <p className="font-medium text-gray-900">{formatDate(submission.uploadedAt)}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Analyzed</p>
                  <p className="font-medium text-gray-900">{formatDate(report.analyzedAt)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Plagiarism Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Similarity Distribution</h3>
            <PlagiarismChart matches={report.matches} />
          </div>

          {/* Document Content with Highlighting */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Document Content</h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowFullContent(!showFullContent)}
                  className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
                >
                  {showFullContent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{showFullContent ? 'Hide' : 'Show'} Full Content</span>
                </button>
                <button className="flex items-center space-x-2 text-sm text-primary-600 hover:text-primary-700 transition-colors duration-200">
                  <Download className="w-4 h-4" />
                  <span>Download Report</span>
                </button>
              </div>
            </div>
            
            <HighlightedText
              text={submission.content}
              matches={report.matches}
              showFullContent={showFullContent}
              onMatchSelect={setSelectedMatch}
            />
          </div>

          {/* Matches List */}
          {report.matches.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Similarity Matches ({report.matches.length})
              </h3>
              <MatchesList 
                matches={report.matches} 
                selectedMatch={selectedMatch}
                onMatchSelect={setSelectedMatch}
              />
            </div>
          )}

          {/* Analysis Statistics */}
          {report.stats && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Statistics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{report.stats.totalComparisons}</p>
                  <p className="text-sm text-gray-500">Documents Compared</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {(report.stats.processingTime / 1000).toFixed(1)}s
                  </p>
                  <p className="text-sm text-gray-500">Processing Time</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {report.stats.averageSimilarity.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500">Avg Similarity</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

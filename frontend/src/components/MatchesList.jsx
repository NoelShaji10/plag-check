import React, { useState } from 'react';
import { 
  FileText, 
  User, 
  Calendar, 
  Percent, 
  Copy, 
  Check, 
  ExternalLink,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

export const MatchesList = ({ matches, selectedMatch, onMatchSelect }) => {
  const [expandedMatch, setExpandedMatch] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const getSimilarityColor = (similarity) => {
    const percentage = similarity * 100;
    if (percentage >= 90) return 'text-danger-600 bg-danger-100';
    if (percentage >= 80) return 'text-danger-500 bg-danger-50';
    if (percentage >= 70) return 'text-warning-600 bg-warning-100';
    return 'text-warning-500 bg-warning-50';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (!matches || matches.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-success-100 rounded-full mb-4">
          <Check className="w-8 h-8 text-success-600" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Matches Found</h3>
        <p className="text-gray-500">
          No significant similarities were detected in your document.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {matches.map((match, index) => {
        const isExpanded = expandedMatch === index;
        const isSelected = selectedMatch && selectedMatch.startIndex === match.startIndex;
        
        return (
          <div
            key={index}
            className={`border rounded-lg transition-all duration-200 ${
              isSelected 
                ? 'border-primary-500 bg-primary-50' 
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            {/* Match Header */}
            <div
              className="p-4 cursor-pointer"
              onClick={() => setExpandedMatch(isExpanded ? null : index)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  {/* Similarity Score */}
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${getSimilarityColor(match.similarity)}`}>
                    <span className="text-sm font-bold">
                      {(match.similarity * 100).toFixed(0)}%
                    </span>
                  </div>

                  {/* Match Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-900 truncate">
                        {match.sourceName}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <User className="w-3 h-3" />
                        <span>{match.studentName}</span>
                      </div>
                      
                      {match.sourceUploadedAt && (
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(match.sourceUploadedAt)}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-1">
                        <Percent className="w-3 h-3" />
                        <span>{match.matchedWords} words</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(match.matchedText, index);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                      title="Copy matched text"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 text-success-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMatchSelect && onMatchSelect(match);
                      }}
                      className="p-2 text-gray-400 hover:text-primary-600 transition-colors duration-200"
                      title="View in document"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
              <div className="border-t border-gray-200 p-4 bg-gray-50">
                <div className="space-y-4">
                  {/* Matched Text Preview */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Matched Text</h4>
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <p className="text-sm text-gray-800 leading-relaxed">
                        {match.matchedText}
                      </p>
                    </div>
                  </div>

                  {/* Source Text Preview */}
                  {match.sourceText && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Source Text</h4>
                      <div className="bg-white border border-gray-200 rounded-lg p-3">
                        <p className="text-sm text-gray-800 leading-relaxed">
                          {truncateText(match.sourceText)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Match Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                        Similarity Score
                      </h5>
                      <p className="text-lg font-semibold text-gray-900">
                        {(match.similarity * 100).toFixed(1)}%
                      </p>
                    </div>
                    
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                        Matched Words
                      </h5>
                      <p className="text-lg font-semibold text-gray-900">
                        {match.matchedWords}
                      </p>
                    </div>
                    
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                        Confidence
                      </h5>
                      <p className="text-lg font-semibold text-gray-900">
                        {match.confidence ? `${(match.confidence * 100).toFixed(0)}%` : 'High'}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => copyToClipboard(match.matchedText, `expanded-${index}`)}
                      className="btn-secondary text-sm"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Text
                    </button>
                    
                    <button
                      onClick={() => onMatchSelect && onMatchSelect(match)}
                      className="btn-primary text-sm"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View in Document
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Percent className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Analysis Summary</h3>
            <div className="mt-1 text-sm text-blue-700">
              <p>
                Found <strong>{matches.length}</strong> similarity matches with an average similarity of{' '}
                <strong>{((matches.reduce((sum, match) => sum + match.similarity, 0) / matches.length) * 100).toFixed(1)}%</strong>.
              </p>
              <p className="mt-1">
                Total of <strong>{matches.reduce((sum, match) => sum + match.matchedWords, 0)}</strong> words 
                across all matches.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

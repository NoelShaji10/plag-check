import React, { useState } from 'react';
import Highlighter from 'react-highlight-words';
import { Copy, Check } from 'lucide-react';

export const HighlightedText = ({ 
  text, 
  matches, 
  showFullContent, 
  onMatchSelect 
}) => {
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

  // Create search terms for highlighting
  const searchTerms = matches.map(match => match.matchedText.trim());

  // Create highlighted chunks with match information
  const createHighlightedChunks = () => {
    if (!matches || matches.length === 0) {
      return (
        <div className="prose max-w-none">
          <p className="text-gray-700 leading-relaxed">
            {showFullContent ? text : text.substring(0, 500) + (text.length > 500 ? '...' : '')}
          </p>
        </div>
      );
    }

    // Sort matches by start index
    const sortedMatches = [...matches].sort((a, b) => a.startIndex - b.startIndex);
    
    const chunks = [];
    let lastIndex = 0;

    sortedMatches.forEach((match, index) => {
      // Add text before match
      if (match.startIndex > lastIndex) {
        const beforeText = text.substring(lastIndex, match.startIndex);
        if (beforeText.trim()) {
          chunks.push({
            text: beforeText,
            type: 'normal',
            key: `before-${index}`
          });
        }
      }

      // Add highlighted match
      chunks.push({
        text: match.matchedText,
        type: 'highlight',
        match: match,
        key: `match-${index}`
      });

      lastIndex = match.endIndex;
    });

    // Add remaining text
    if (lastIndex < text.length) {
      const remainingText = text.substring(lastIndex);
      if (remainingText.trim()) {
        chunks.push({
          text: remainingText,
          type: 'normal',
          key: 'after'
        });
      }
    }

    return (
      <div className="prose max-w-none">
        <div className="space-y-2">
          {chunks.map((chunk) => {
            if (chunk.type === 'normal') {
              return (
                <span key={chunk.key} className="text-gray-700 leading-relaxed">
                  {chunk.text}
                </span>
              );
            } else {
              return (
                <span
                  key={chunk.key}
                  className="bg-danger-200 border-l-4 border-danger-500 px-2 py-1 cursor-pointer hover:bg-danger-300 transition-colors duration-200"
                  onClick={() => onMatchSelect && onMatchSelect(chunk.match)}
                  title={`Click to view details (${(chunk.match.similarity * 100).toFixed(1)}% similar)`}
                >
                  {chunk.text}
                </span>
              );
            }
          })}
        </div>
      </div>
    );
  };

  const displayText = showFullContent ? text : text.substring(0, 500) + (text.length > 500 ? '...' : '');

  return (
    <div className="space-y-4">
      {/* Text content with highlighting */}
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-medium text-gray-700">
            {showFullContent ? 'Full Document' : 'Document Preview'}
          </h4>
          <button
            onClick={() => copyToClipboard(displayText, 'full')}
            className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700 transition-colors duration-200"
          >
            {copiedIndex === 'full' ? (
              <>
                <Check className="w-3 h-3" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        
        {createHighlightedChunks()}
        
        {!showFullContent && text.length > 500 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Showing first 500 characters of {text.length.toLocaleString()} total characters.
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center space-x-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-danger-200 border-l-4 border-danger-500"></div>
          <span className="text-gray-600">Plagiarized content</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-200"></div>
          <span className="text-gray-600">Original content</span>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Highlighted text indicates potential plagiarism. 
          Click on highlighted sections to view detailed similarity information.
        </p>
      </div>
    </div>
  );
};

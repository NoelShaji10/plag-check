const natural = require('natural');
const stringSimilarity = require('string-similarity');

/**
 * Text Similarity Detection Utilities
 * Implements various algorithms for plagiarism detection
 */

/**
 * Compute TF-IDF based cosine similarity between two texts
 * @param {string} text1 - First text to compare
 * @param {string} text2 - Second text to compare
 * @returns {number} Similarity score between 0 and 1
 */
function computeTfIdfSimilarity(text1, text2) {
  try {
    // Tokenize texts
    const tokenizer = new natural.WordTokenizer();
    const tokens1 = tokenizer.tokenize(text1.toLowerCase());
    const tokens2 = tokenizer.tokenize(text2.toLowerCase());
    
    // Remove stopwords for better accuracy
    const stopwords = natural.stopwords;
    const filteredTokens1 = tokens1.filter(token => 
      token.length > 2 && !stopwords.includes(token)
    );
    const filteredTokens2 = tokens2.filter(token => 
      token.length > 2 && !stopwords.includes(token)
    );
    
    // Create TF-IDF vectors
    const tfidf = new natural.TfIdf();
    tfidf.addDocument(filteredTokens1.join(' '));
    tfidf.addDocument(filteredTokens2.join(' '));
    
    // Get TF-IDF vectors for both documents
    const vector1 = tfidf.listTerms(0).map(term => term.tfidf);
    const vector2 = tfidf.listTerms(1).map(term => term.tfidf);
    
    // Compute cosine similarity
    const similarity = natural.Similarity.cosine(vector1, vector2);
    
    return similarity || 0;
  } catch (error) {
    console.error('Error computing TF-IDF similarity:', error);
    return 0;
  }
}

/**
 * Compute Jaccard similarity between two texts
 * @param {string} text1 - First text to compare
 * @param {string} text2 - Second text to compare
 * @returns {number} Jaccard similarity between 0 and 1
 */
function computeJaccardSimilarity(text1, text2) {
  try {
    // Tokenize and create sets
    const tokenizer = new natural.WordTokenizer();
    const tokens1 = new Set(tokenizer.tokenize(text1.toLowerCase()));
    const tokens2 = new Set(tokenizer.tokenize(text2.toLowerCase()));
    
    // Compute intersection and union
    const intersection = new Set([...tokens1].filter(token => tokens2.has(token)));
    const union = new Set([...tokens1, ...tokens2]);
    
    return intersection.size / union.size;
  } catch (error) {
    console.error('Error computing Jaccard similarity:', error);
    return 0;
  }
}

/**
 * Compute string similarity using Dice coefficient
 * @param {string} text1 - First text to compare
 * @param {string} text2 - Second text to compare
 * @returns {number} Similarity score between 0 and 1
 */
function computeStringSimilarity(text1, text2) {
  try {
    return stringSimilarity.compareTwoStrings(text1, text2);
  } catch (error) {
    console.error('Error computing string similarity:', error);
    return 0;
  }
}

/**
 * Compute comprehensive similarity using multiple algorithms
 * @param {string} text1 - First text to compare
 * @param {string} text2 - Second text to compare
 * @returns {Object} Combined similarity metrics
 */
function computeComprehensiveSimilarity(text1, text2) {
  const tfidfSimilarity = computeTfIdfSimilarity(text1, text2);
  const jaccardSimilarity = computeJaccardSimilarity(text1, text2);
  const stringSimilarity = computeStringSimilarity(text1, text2);
  
  // Weighted average (TF-IDF gets higher weight as it's more accurate)
  const weightedSimilarity = (tfidfSimilarity * 0.6) + (jaccardSimilarity * 0.2) + (stringSimilarity * 0.2);
  
  return {
    overall: weightedSimilarity,
    tfidf: tfidfSimilarity,
    jaccard: jaccardSimilarity,
    string: stringSimilarity
  };
}

/**
 * Find similar text segments between two documents
 * @param {string} text1 - Source text
 * @param {string} text2 - Target text to find similarities in
 * @param {number} threshold - Minimum similarity threshold (0-1)
 * @returns {Array} Array of similar segments with metadata
 */
function findSimilarSegments(text1, text2, threshold = 0.7) {
  const segments = [];
  const segmentSize = 50; // words per segment
  const overlap = 10; // overlapping words between segments
  
  // Split texts into segments
  const segments1 = splitIntoSegments(text1, segmentSize, overlap);
  const segments2 = splitIntoSegments(text2, segmentSize, overlap);
  
  for (let i = 0; i < segments2.length; i++) {
    const segment2 = segments2[i];
    let maxSimilarity = 0;
    let bestMatch = null;
    let bestSegment1 = null;
    
    for (let j = 0; j < segments1.length; j++) {
      const segment1 = segments1[j];
      const similarity = computeTfIdfSimilarity(segment1.text, segment2.text);
      
      if (similarity > maxSimilarity && similarity >= threshold) {
        maxSimilarity = similarity;
        bestMatch = segment1;
        bestSegment1 = segment1;
      }
    }
    
    if (bestMatch) {
      segments.push({
        sourceText: bestMatch.text,
        targetText: segment2.text,
        similarity: maxSimilarity,
        sourceStartIndex: bestMatch.startIndex,
        sourceEndIndex: bestMatch.endIndex,
        targetStartIndex: segment2.startIndex,
        targetEndIndex: segment2.endIndex,
        sourceWordIndex: bestMatch.wordIndex,
        targetWordIndex: segment2.wordIndex
      });
    }
  }
  
  return segments;
}

/**
 * Split text into overlapping segments
 * @param {string} text - Text to split
 * @param {number} segmentSize - Size of each segment in words
 * @param {number} overlap - Number of overlapping words
 * @returns {Array} Array of segments with metadata
 */
function splitIntoSegments(text, segmentSize, overlap) {
  const words = text.split(/\s+/);
  const segments = [];
  
  for (let i = 0; i < words.length; i += segmentSize - overlap) {
    const segmentWords = words.slice(i, i + segmentSize);
    if (segmentWords.length >= segmentSize / 2) { // Only include substantial segments
      segments.push({
        text: segmentWords.join(' '),
        startIndex: i,
        endIndex: Math.min(i + segmentSize, words.length),
        wordIndex: i
      });
    }
  }
  
  return segments;
}

/**
 * Calculate plagiarism percentage from matches
 * @param {Array} matches - Array of similarity matches
 * @param {number} totalWords - Total words in the document
 * @returns {number} Plagiarism percentage (0-100)
 */
function calculatePlagiarismPercentage(matches, totalWords) {
  if (!matches || matches.length === 0 || totalWords === 0) {
    return 0;
  }
  
  // Calculate total matched words (avoid double counting)
  const matchedWords = new Set();
  matches.forEach(match => {
    for (let i = match.startIndex; i <= match.endIndex; i++) {
      matchedWords.add(i);
    }
  });
  
  const uniqueMatchedWords = matchedWords.size;
  const percentage = (uniqueMatchedWords / totalWords) * 100;
  
  return Math.min(percentage, 100); // Cap at 100%
}

/**
 * Preprocess text for better similarity detection
 * @param {string} text - Text to preprocess
 * @returns {string} Preprocessed text
 */
function preprocessText(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')           // Remove punctuation
    .replace(/\s+/g, ' ')               // Normalize whitespace
    .trim();
}

/**
 * Get similarity statistics
 * @param {Array} matches - Array of similarity matches
 * @returns {Object} Statistics object
 */
function getSimilarityStats(matches) {
  if (!matches || matches.length === 0) {
    return {
      totalMatches: 0,
      averageSimilarity: 0,
      maxSimilarity: 0,
      minSimilarity: 0,
      highSimilarityMatches: 0
    };
  }
  
  const similarities = matches.map(match => match.similarity);
  const highSimilarityThreshold = 0.8;
  
  return {
    totalMatches: matches.length,
    averageSimilarity: similarities.reduce((a, b) => a + b, 0) / similarities.length,
    maxSimilarity: Math.max(...similarities),
    minSimilarity: Math.min(...similarities),
    highSimilarityMatches: similarities.filter(sim => sim >= highSimilarityThreshold).length
  };
}

module.exports = {
  computeTfIdfSimilarity,
  computeJaccardSimilarity,
  computeStringSimilarity,
  computeComprehensiveSimilarity,
  findSimilarSegments,
  calculatePlagiarismPercentage,
  preprocessText,
  getSimilarityStats
};

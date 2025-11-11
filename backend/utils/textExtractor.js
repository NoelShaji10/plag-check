const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Text Extraction Utilities
 * Handles extraction of text from various file formats
 */

/**
 * Extract text from TXT file
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - Original file name
 * @returns {Promise<{content: string, wordCount: number}>}
 */
async function extractFromTxt(fileBuffer, fileName) {
  try {
    const content = fileBuffer.toString('utf8');
    
    // Clean up the content
    const cleanedContent = content
      .replace(/\r\n/g, '\n')           // Normalize line endings
      .replace(/\r/g, '\n')             // Handle old Mac line endings
      .replace(/\n{3,}/g, '\n\n')       // Reduce multiple line breaks
      .replace(/[ \t]+/g, ' ')          // Normalize spaces and tabs
      .trim();
    
    const wordCount = countWords(cleanedContent);
    
    return {
      content: cleanedContent,
      wordCount,
      success: true
    };
  } catch (error) {
    console.error('Error extracting text from TXT:', error);
    return {
      content: '',
      wordCount: 0,
      success: false,
      error: 'Failed to extract text from TXT file'
    };
  }
}

/**
 * Extract text from PDF file
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - Original file name
 * @returns {Promise<{content: string, wordCount: number}>}
 */
async function extractFromPdf(fileBuffer, fileName) {
  try {
    const pdfData = await pdfParse(fileBuffer);
    
    // Clean up the extracted text
    const content = pdfData.text
      .replace(/\r\n/g, '\n')           // Normalize line endings
      .replace(/\r/g, '\n')             // Handle old Mac line endings
      .replace(/\n{3,}/g, '\n\n')       // Reduce multiple line breaks
      .replace(/[ \t]+/g, ' ')          // Normalize spaces and tabs
      .replace(/\f/g, '\n')             // Replace form feeds with line breaks
      .trim();
    
    const wordCount = countWords(content);
    
    return {
      content,
      wordCount,
      success: true,
      metadata: {
        pages: pdfData.numpages,
        info: pdfData.info
      }
    };
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    return {
      content: '',
      wordCount: 0,
      success: false,
      error: 'Failed to extract text from PDF file'
    };
  }
}

/**
 * Extract text from DOCX file
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - Original file name
 * @returns {Promise<{content: string, wordCount: number}>}
 */
async function extractFromDocx(fileBuffer, fileName) {
  try {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    
    // Clean up the extracted text
    const content = result.value
      .replace(/\r\n/g, '\n')           // Normalize line endings
      .replace(/\r/g, '\n')             // Handle old Mac line endings
      .replace(/\n{3,}/g, '\n\n')       // Reduce multiple line breaks
      .replace(/[ \t]+/g, ' ')          // Normalize spaces and tabs
      .trim();
    
    const wordCount = countWords(content);
    
    return {
      content,
      wordCount,
      success: true,
      warnings: result.messages
    };
  } catch (error) {
    console.error('Error extracting text from DOCX:', error);
    return {
      content: '',
      wordCount: 0,
      success: false,
      error: 'Failed to extract text from DOCX file'
    };
  }
}

/**
 * Extract text from any supported file format
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - Original file name
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<{content: string, wordCount: number, success: boolean, error?: string}>}
 */
async function extractText(fileBuffer, fileName, mimeType) {
  const fileExtension = path.extname(fileName).toLowerCase();
  
  console.log(`Extracting text from: ${fileName} (${mimeType})`);
  
  switch (fileExtension) {
    case '.txt':
      return await extractFromTxt(fileBuffer, fileName);
      
    case '.pdf':
      return await extractFromPdf(fileBuffer, fileName);
      
    case '.docx':
    case '.doc':
      return await extractFromDocx(fileBuffer, fileName);
      
    default:
      return {
        content: '',
        wordCount: 0,
        success: false,
        error: `Unsupported file format: ${fileExtension}`
      };
  }
}

/**
 * Count words in text
 * @param {string} text - Text to count words in
 * @returns {number} Word count
 */
function countWords(text) {
  if (!text || typeof text !== 'string') {
    return 0;
  }
  
  // Remove extra whitespace and split by word boundaries
  const words = text
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0);
  
  return words.length;
}

/**
 * Validate file type
 * @param {string} fileName - File name
 * @param {string} mimeType - MIME type
 * @returns {boolean} Whether file type is supported
 */
function isValidFileType(fileName, mimeType) {
  const supportedExtensions = ['.txt', '.pdf', '.docx', '.doc'];
  const supportedMimeTypes = [
    'text/plain',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ];
  
  const fileExtension = path.extname(fileName).toLowerCase();
  
  return supportedExtensions.includes(fileExtension) && 
         supportedMimeTypes.includes(mimeType);
}

/**
 * Get file size in MB
 * @param {number} bytes - File size in bytes
 * @returns {number} File size in MB
 */
function getFileSizeInMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(2);
}

/**
 * Validate file size (max 10MB)
 * @param {number} bytes - File size in bytes
 * @returns {boolean} Whether file size is valid
 */
function isValidFileSize(bytes) {
  const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
  return bytes <= maxSizeInBytes;
}

module.exports = {
  extractText,
  extractFromTxt,
  extractFromPdf,
  extractFromDocx,
  countWords,
  isValidFileType,
  isValidFileSize,
  getFileSizeInMB
};

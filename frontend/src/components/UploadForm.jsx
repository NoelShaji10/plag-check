import React, { useState, useRef } from 'react';
import { Upload, FileText, User, Mail, Send, AlertCircle } from 'lucide-react';
import { uploadFile, uploadText } from '../services/api';

export const UploadForm = ({ onUploadSuccess, onError, setLoading }) => {
  const [formData, setFormData] = useState({
    studentName: '',
    studentEmail: '',
    content: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadMode, setUploadMode] = useState('file'); // 'file' or 'text'
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileSelect = (file) => {
    // Validate file type
    const allowedTypes = ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const allowedExtensions = ['.txt', '.pdf', '.docx'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
      onError({ message: 'Please select a TXT, PDF, or DOCX file' });
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      onError({ message: 'File size must be less than 10MB' });
      return;
    }

    setSelectedFile(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.studentName.trim()) {
      onError({ message: 'Student name is required' });
      return;
    }

    if (uploadMode === 'file' && !selectedFile) {
      onError({ message: 'Please select a file to upload' });
      return;
    }

    if (uploadMode === 'text' && !formData.content.trim()) {
      onError({ message: 'Please enter text content' });
      return;
    }

    setLoading(true);

    try {
      let response;
      
      if (uploadMode === 'file') {
        const formDataToSend = new FormData();
        formDataToSend.append('file', selectedFile);
        formDataToSend.append('studentName', formData.studentName);
        if (formData.studentEmail) {
          formDataToSend.append('studentEmail', formData.studentEmail);
        }
        
        response = await uploadFile(formDataToSend);
      } else {
        response = await uploadText({
          studentName: formData.studentName,
          studentEmail: formData.studentEmail,
          content: formData.content
        });
      }

      onUploadSuccess(response.submission);
    } catch (error) {
      onError(error);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Upload Document for Plagiarism Check
        </h2>
        <p className="text-lg text-gray-600">
          Upload a file or paste text content to check for similarities with existing submissions
        </p>
      </div>

      <div className="card">
        {/* Upload Mode Toggle */}
        <div className="flex space-x-1 p-1 bg-gray-100 rounded-lg mb-6">
          <button
            type="button"
            onClick={() => setUploadMode('file')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              uploadMode === 'file'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setUploadMode('text')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
              uploadMode === 'text'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Paste Text
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="studentName" className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                Student Name *
              </label>
              <input
                type="text"
                id="studentName"
                name="studentName"
                value={formData.studentName}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Enter student name"
                required
              />
            </div>
            
            <div>
              <label htmlFor="studentEmail" className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Student Email (Optional)
              </label>
              <input
                type="email"
                id="studentEmail"
                name="studentEmail"
                value={formData.studentEmail}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Enter email address"
              />
            </div>
          </div>

          {/* File Upload Section */}
          {uploadMode === 'file' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Select Document
              </label>
              
              <div
                className={`file-upload-area ${dragActive ? 'dragover' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".txt,.pdf,.docx"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
                
                {selectedFile ? (
                  <div className="text-center">
                    <FileText className="w-12 h-12 text-primary-600 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatFileSize(selectedFile.size)}
                    </p>
                    <p className="text-sm text-primary-600 mt-2">
                      Click to select a different file
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900 mb-2">
                      Drop your file here or click to browse
                    </p>
                    <p className="text-sm text-gray-500">
                      Supports TXT, PDF, and DOCX files up to 10MB
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Text Input Section */}
          {uploadMode === 'text' && (
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Document Content *
              </label>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                rows={12}
                className="textarea-field"
                placeholder="Paste your document content here..."
                required
              />
              <p className="text-sm text-gray-500 mt-2">
                Minimum 10 words required
              </p>
            </div>
          )}

          {/* Supported Formats Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">Supported Formats</h3>
                <div className="mt-1 text-sm text-blue-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li><strong>TXT:</strong> Plain text documents</li>
                    <li><strong>PDF:</strong> PDF documents with extractable text</li>
                    <li><strong>DOCX:</strong> Microsoft Word documents</li>
                  </ul>
                  <p className="mt-2">
                    Maximum file size: 10MB | Minimum content: 10 words
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="btn-primary flex items-center space-x-2 px-6 py-3"
              disabled={!formData.studentName.trim() || (uploadMode === 'file' && !selectedFile) || (uploadMode === 'text' && !formData.content.trim())}
            >
              <Send className="w-4 h-4" />
              <span>Check for Plagiarism</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

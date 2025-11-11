import React from 'react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-sm text-gray-500 mb-4 md:mb-0">
            © 2024 Plagiarism Checker. Built with React, Node.js, and MongoDB.
          </div>
          
          <div className="flex space-x-6 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-700 transition-colors duration-200">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors duration-200">
              Terms of Service
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors duration-200">
              Documentation
            </a>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400 text-center">
          <p>
            This tool uses TF-IDF and cosine similarity algorithms to detect text similarities. 
            Results are for educational purposes only.
          </p>
        </div>
      </div>
    </footer>
  );
};

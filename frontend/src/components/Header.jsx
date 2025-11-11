import React from 'react';
import { Shield, RotateCcw } from 'lucide-react';

export const Header = ({ onReset }) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
              <Shield className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Plagiarism Checker</h1>
              <p className="text-sm text-gray-500">Advanced document similarity detection</p>
            </div>
          </div>
          
          <button
            onClick={onReset}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
            title="Start new check"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-sm font-medium">New Check</span>
          </button>
        </div>
      </div>
    </header>
  );
};

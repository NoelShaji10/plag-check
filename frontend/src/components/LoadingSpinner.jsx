import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ message = 'Processing...' }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 shadow-lg max-w-sm w-full mx-4">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">Processing</h3>
            <p className="text-sm text-gray-500 mt-1">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

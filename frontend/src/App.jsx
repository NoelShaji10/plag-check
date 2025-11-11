import React, { useState } from 'react';
import { UploadForm } from './components/UploadForm';
import { ReportViewer } from './components/ReportViewer';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Alert } from './components/Alert';

function App() {
  const [currentView, setCurrentView] = useState('upload');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const showAlert = (message, type = 'info') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleUploadSuccess = (submission) => {
    showAlert('File uploaded successfully! Starting plagiarism check...', 'success');
    setCurrentView('report');
    setReportData({ submission, status: 'analyzing' });
  };

  const handleCheckComplete = (report) => {
    setReportData({ ...reportData, report, status: 'completed' });
    showAlert('Plagiarism analysis completed!', 'success');
  };

  const handleError = (error) => {
    showAlert(error.message || 'An error occurred', 'error');
    setLoading(false);
  };

  const resetApp = () => {
    setCurrentView('upload');
    setReportData(null);
    setLoading(false);
    setAlert(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onReset={resetApp} />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {alert && (
          <Alert 
            message={alert.message} 
            type={alert.type} 
            onClose={() => setAlert(null)} 
          />
        )}

        {loading && <LoadingSpinner />}

        {currentView === 'upload' && (
          <UploadForm
            onUploadSuccess={handleUploadSuccess}
            onError={handleError}
            setLoading={setLoading}
          />
        )}

        {currentView === 'report' && reportData && (
          <ReportViewer
            data={reportData}
            onCheckComplete={handleCheckComplete}
            onError={handleError}
            setLoading={setLoading}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;

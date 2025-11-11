# Plagiarism Checker - MERN Stack Application

A comprehensive plagiarism detection system built with MongoDB, Express.js, React, and Node.js.

## 🚀 Features

- **File Upload Support**: TXT, PDF, and DOCX files
- **Text Extraction**: Automatic text extraction from various file formats
- **Similarity Detection**: TF-IDF and cosine similarity using natural.js
- **Real-time Analysis**: Live plagiarism detection against database submissions
- **Visual Reports**: Highlighted plagiarized sections with similarity scores
- **MongoDB Storage**: Persistent storage of submissions and reports

## 📁 Project Structure

```
plagiarism-checker/
├── backend/
│   ├── server.js                 # Main Express server
│   ├── routes/
│   │   ├── uploadRoutes.js       # File upload endpoints
│   │   └── checkRoutes.js        # Plagiarism check endpoints
│   ├── controllers/
│   │   ├── uploadController.js   # Upload logic
│   │   └── checkController.js    # Plagiarism detection logic
│   ├── models/
│   │   └── Submission.js         # MongoDB schema
│   ├── utils/
│   │   ├── textExtractor.js      # Text extraction utilities
│   │   └── similarity.js         # Similarity algorithms
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadForm.jsx    # File upload component
│   │   │   ├── ReportViewer.jsx  # Results display
│   │   │   └── HighlightedText.jsx # Text highlighting
│   │   ├── App.jsx               # Main app component
│   │   └── main.jsx              # React entry point
│   └── package.json
└── package.json                  # Root package.json
```

## 🛠️ Installation

1. **Install dependencies**:
   ```bash
   npm run setup
   ```

2. **Set up MongoDB**:
   - Install MongoDB locally or use MongoDB Atlas
   - Update connection string in `backend/server.js`

3. **Start development servers**:
   ```bash
   npm run dev
   ```

## 📊 API Endpoints

### POST /api/upload
Upload a file and extract text content.

**Request**:
```json
{
  "file": "multipart/form-data",
  "studentName": "John Doe"
}
```

**Response**:
```json
{
  "success": true,
  "submission": {
    "id": "64f1a2b3c4d5e6f7g8h9i0j1",
    "fileName": "essay.pdf",
    "studentName": "John Doe",
    "content": "Extracted text content...",
    "createdAt": "2023-09-01T10:00:00Z"
  }
}
```

### POST /api/check
Check for plagiarism against existing submissions.

**Request**:
```json
{
  "submissionId": "64f1a2b3c4d5e6f7g8h9i0j1"
}
```

**Response**:
```json
{
  "success": true,
  "report": {
    "plagiarismScore": 42.3,
    "totalWords": 1250,
    "matchedWords": 529,
    "matches": [
      {
        "sourceId": "64f1a2b3c4d5e6f7g8h9i0j2",
        "sourceName": "previous_essay.pdf",
        "similarity": 0.78,
        "matchedText": "Lorem ipsum dolor sit amet...",
        "startIndex": 150,
        "endIndex": 300
      }
    ],
    "createdAt": "2023-09-01T10:05:00Z"
  }
}
```

### GET /api/reports/:id
Retrieve a specific plagiarism report.

## 🧮 Similarity Algorithm

The system uses TF-IDF (Term Frequency-Inverse Document Frequency) combined with cosine similarity:

1. **Tokenization**: Split text into words
2. **TF-IDF Calculation**: Compute term frequencies
3. **Cosine Similarity**: Measure vector similarity
4. **Threshold Filtering**: Only report matches above 70% similarity

## 🎨 Frontend Components

- **UploadForm**: Handles file selection and text input
- **ReportViewer**: Displays plagiarism results with charts
- **HighlightedText**: Shows matched text with highlighting
- **ProgressBar**: Real-time analysis progress

## 🔧 Technologies Used

### Backend
- **Express.js**: Web framework
- **MongoDB + Mongoose**: Database and ODM
- **Multer**: File upload handling
- **pdf-parse**: PDF text extraction
- **mammoth**: DOCX text extraction
- **natural**: NLP and similarity algorithms

### Frontend
- **React**: UI framework
- **Vite**: Build tool
- **TailwindCSS**: Styling
- **Axios**: HTTP client
- **react-chartjs-2**: Charts
- **react-highlight-words**: Text highlighting

## 🚀 Deployment

1. **Backend**: Deploy to Render, Railway, or Heroku
2. **Frontend**: Deploy to Vercel or Netlify
3. **Database**: Use MongoDB Atlas for production

## 📝 Usage Example

```javascript
// Upload a file
const formData = new FormData();
formData.append('file', file);
formData.append('studentName', 'John Doe');

const uploadResponse = await axios.post('/api/upload', formData);

// Check for plagiarism
const checkResponse = await axios.post('/api/check', {
  submissionId: uploadResponse.data.submission.id
});

console.log(`Plagiarism Score: ${checkResponse.data.report.plagiarismScore}%`);
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

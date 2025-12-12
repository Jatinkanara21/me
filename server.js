const express = require('express');
const multer = require('multer');
const path = require('path');

const app = express();
const port = 3000;

// Middleware
app.use(express.json());

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Serve static files
app.use(express.static(path.join(__dirname)));

// API endpoint for scanning
app.post('/scan', upload.single('medicineImage'), (req, res) => {
  // Mock AI processing
  const results = {
    genuine: Math.random() > 0.5 ? 'Genuine' : 'Fake',
    expiry: '2025-12-31',
    sideEffects: 'Nausea, dizziness',
    dosage: 'Take one tablet daily',
    interactions: 'Avoid with alcohol',
    reportUrl: '/report.pdf'
  };
  res.json(results);
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

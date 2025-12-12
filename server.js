const fs = require('fs');
const express = require('express');
const multer = require('multer');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Rate limiter for API endpoints
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 6,
  message: { error: 'Too many requests, please try again later.' }
});

// Contact route
app.post('/api/contact', apiLimiter, async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'name, email and message are required.' });
    }

    // Basic validation
    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      return res.status(400).json({ error: 'Invalid input types.' });
    }

    const to = process.env.CONTACT_TO || '';
    const subject = `Website contact from ${name}`;
    const text = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;

    let transporter = null;
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    }

    if (transporter && to) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        replyTo: email
      });
      return res.json({ ok: true, message: 'Message sent.' });
    } else {
      console.log('Contact submission (no SMTP configured):', { name, email, message });
      return res.json({ ok: true, message: 'Message received (not sent — no SMTP configured).' });
    }

  } catch (err) {
    console.error('Error in /api/contact:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Existing scan endpoint preserved
app.post('/scan', upload.single('medicineImage'), (req, res) => {
  // Mock AI processing (replace with real model/service later)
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

// Healthcheck
app.get('/healthz', (req, res) => res.send('ok'));

// Serve static files (assumes index.html at repo root)
app.use(express.static(path.join(__dirname, '/')));

// Fallback to index.html for SPA
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

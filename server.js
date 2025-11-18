const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Storage
const storage = multer.diskStorage({
  destination: '../public/uploads',
  filename: (req, file, cb) => cb(null, 'hero-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// In-memory points (replace with DB later)
let livePoints = [];

// GET points
app.get('/api/points', (req, res) => res.json(livePoints));

// POST CSV points
app.post('/api/points', (req, res) => {
  const { csv } = req.body;
  const rows = csv.trim().split('\n').map(line => {
    const [driver, points, races] = line.split(',');
    return { driver: driver.trim(), points: parseInt(points), races: parseInt(races || 0) };
  });
  livePoints = rows;
  fs.writeFileSync('../public/points.json', JSON.stringify(rows));
  res.json({ message: 'Points updated!' });
});

// POST hero upload
app.post('/api/hero', upload.single('hero'), (req, res) => {
  res.json({ url: `/uploads/${req.file.filename}` });
});

app.listen(4000, () => console.log('Backend live on 4000'));
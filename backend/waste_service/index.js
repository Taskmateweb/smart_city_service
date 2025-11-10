require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeConnections } = require('./db');

const app = express();
const PORT = process.env.WASTE_PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize DB connections (morning, afternoon, evening)
initializeConnections();

// Health check
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Waste Management Service',
    time: new Date().toISOString()
  });
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Waste Management Service',
    time: new Date().toISOString()
  });
});

app.get('/favicon.ico', (_req, res) => res.status(204).end());

// Routes
const collectionSchedulesRouter = require('./routes/collection_schedules');
const trucksRouter = require('./routes/trucks');
const wasteReportsRouter = require('./routes/waste_reports');

app.use('/collection_schedules', collectionSchedulesRouter);
app.use('/trucks', trucksRouter);
app.use('/waste_reports', wasteReportsRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Waste Management Service running on http://localhost:${PORT}`);
});
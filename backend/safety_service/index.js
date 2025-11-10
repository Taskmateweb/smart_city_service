require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const { getAllConnections } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize all connections
getAllConnections();

// Health check
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Safety Service with Horizontal Fragmentation',
    fragmentation: 'By Area (North->DB1, South->DB2, East/West/Central->DB3)',
    time: new Date().toISOString()
  });
});

app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'Safety Service',
    databases: ['safetydb1', 'safetydb2', 'safetydb3'],
    time: new Date().toISOString() 
  });
});

// Routes
app.use('/stations', require('./routes/stations'));
app.use('/incident', require('./routes/incident'));
app.use('/emergency_teams', require('./routes/emergency_teams'));

const PORT = process.env.SAFETY_PORT || 5004;
app.listen(PORT, () => console.log(`🚨 Safety Service with Fragmentation running on port ${PORT}`));

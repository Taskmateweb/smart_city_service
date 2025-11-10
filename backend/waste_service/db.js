const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Atlas connection configs for 3 waste databases
// Horizontal fragmentation by schedule: morning, afternoon, evening
const DB_CONFIGS = {
  morning: {
    uri: process.env.WASTE_DB1_URI,
    name: 'wastedb1 (Morning Schedule)'
  },
  afternoon: {
    uri: process.env.WASTE_DB2_URI,
    name: 'wastedb2 (Afternoon Schedule)'
  },
  evening: {
    uri: process.env.WASTE_DB3_URI,
    name: 'wastedb3 (Evening Schedule)'
  }
};

// Cache connections
const connections = {};

/**
 * Get MongoDB connection based on schedule (morning/afternoon/evening)
 * @param {string} schedule - morning, afternoon, or evening
 * @returns {mongoose.Connection}
 */
function getConnection(schedule) {
  const key = schedule.toLowerCase();

  if (!DB_CONFIGS[key]) {
    throw new Error(`Invalid schedule: ${schedule}. Must be morning, afternoon, or evening.`);
  }

  if (!DB_CONFIGS[key].uri) {
    throw new Error(`Database URI not configured for ${schedule}. Check .env file.`);
  }

  // Return cached connection if already connected
  if (connections[key] && connections[key].readyState === 1) {
    return connections[key];
  }

  // Create new connection
  const conn = mongoose.createConnection(DB_CONFIGS[key].uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  conn.on('connected', () => {
    console.log(`✅ Connected to ${DB_CONFIGS[key].name}`);
  });

  conn.on('error', (err) => {
    console.error(`❌ ${DB_CONFIGS[key].name} connection error:`, err.message);
  });

  conn.on('disconnected', () => {
    console.warn(`⚠️  ${DB_CONFIGS[key].name} disconnected`);
  });

  connections[key] = conn;
  return conn;
}

/**
 * Initialize all database connections on startup
 */
function initializeConnections() {
  ['morning', 'afternoon', 'evening'].forEach((schedule) => {
    try {
      getConnection(schedule);
    } catch (err) {
      console.error(`Failed to initialize ${schedule} DB:`, err.message);
    }
  });
}

module.exports = getConnection;
module.exports.initializeConnections = initializeConnections;
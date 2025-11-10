require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');

// Three databases for horizontal fragmentation by area/location
const dbURIs = {
  db1: process.env.SAFETY_DB1_URI, // North area
  db2: process.env.SAFETY_DB2_URI, // South area
  db3: process.env.SAFETY_DB3_URI  // East/West/Central area
};

let connections = {
  db1: null,
  db2: null,
  db3: null
};

function getConnection(area) {
  // Determine which database based on area
  let dbKey;
  const areaLower = (area || '').toLowerCase();
  
  // DB1: North
  if (areaLower.includes('north')) {
    dbKey = 'db1';
  } 
  // DB2: South
  else if (areaLower.includes('south')) {
    dbKey = 'db2';
  } 
  // DB3: East, West, Central, or any other area
  else if (areaLower.includes('east') || areaLower.includes('west') || areaLower.includes('central')) {
    dbKey = 'db3';
  } 
  // Default to db3 for unknown areas
  else {
    dbKey = 'db3';
  }

  // Create connection if not exists
  if (!connections[dbKey]) {
    connections[dbKey] = mongoose.createConnection(dbURIs[dbKey]);
    connections[dbKey].on('connected', () => {
      const dbMap = { db1: 'North', db2: 'South', db3: 'East/West/Central' };
      console.log(`✅ Connected to Safety DB${dbKey.slice(-1)} (safetydb${dbKey.slice(-1)}) - Handles: ${dbMap[dbKey]} areas`);
    });
    connections[dbKey].on('error', (err) => {
      console.error(`❌ MongoDB connection error for ${dbKey}:`, err);
    });
  }

  return connections[dbKey];
}

// Get all connections (for queries that need to search all databases)
function getAllConnections() {
  // Ensure all connections are created by triggering each one
  getConnection('North');
  getConnection('South');
  getConnection('East'); // This will also initialize db3 for West/Central
  return connections;
}

module.exports = { getConnection, getAllConnections };
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');

const dbURIs = {
  north: `mongodb+srv://${process.env.ATLAS_USER}:${process.env.ATLAS_PASS}@${process.env.ATLAS_CLUSTER}/trafficdb1?retryWrites=true&w=majority&appName=lab1`,
  south: `mongodb+srv://${process.env.ATLAS_USER}:${process.env.ATLAS_PASS}@${process.env.ATLAS_CLUSTER}/trafficdb2?retryWrites=true&w=majority&appName=lab1`,
  east:  `mongodb+srv://${process.env.ATLAS_USER}:${process.env.ATLAS_PASS}@${process.env.ATLAS_CLUSTER}/trafficdb3?retryWrites=true&w=majority&appName=lab1`,
  west:  `mongodb+srv://${process.env.ATLAS_USER}:${process.env.ATLAS_PASS}@${process.env.ATLAS_CLUSTER}/trafficdb4?retryWrites=true&w=majority&appName=lab1`
};

const connections = {};

function getConnection(zone) {
  if (!dbURIs[zone]) throw new Error(`❌ Invalid zone name: ${zone}`);

  if (!connections[zone]) {
    connections[zone] = mongoose.createConnection(dbURIs[zone]);
    console.log(`✅ Connected to ${zone} database`);
  }

  return connections[zone];
}

module.exports = getConnection;

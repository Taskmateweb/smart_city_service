require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const app = express();


const zonesRouter = require('./routes/zones');

const accidentsRouter = require('./routes/accidents');
const maintenanceRouter = require('./routes/Maintenance');



app.use(cors());
app.use(express.json());

app.use('/zones', zonesRouter);
app.use('/accidents', accidentsRouter);
app.use('/maintenance', maintenanceRouter);



const PORT = process.env.TRAFFIC_PORT || 5001;
app.listen(PORT, () => console.log(`Traffic service running on port ${PORT}`));
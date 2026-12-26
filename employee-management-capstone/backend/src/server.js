const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const employeeRoutes = require('./routes/employeeRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/employeedb';

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use(morgan('combined'));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  res.status(databaseReady ? 200 : 503).json({ status: databaseReady ? 'ok' : 'not_ready', service: 'employee-api', database: databaseReady ? 'connected' : 'disconnected', uptimeSeconds: Math.floor(process.uptime()), timestamp: new Date().toISOString() });
});
app.use('/api/employees', employeeRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log(JSON.stringify({ level: 'info', message: 'Connected to MongoDB' }));
    app.listen(PORT, '0.0.0.0', () => console.log(JSON.stringify({ level: 'info', message: `API listening on port ${PORT}` })));
  } catch (error) {
    console.error(JSON.stringify({ level: 'error', message: 'Could not connect to MongoDB', error: error.message }));
    process.exit(1);
  }
}

process.on('SIGTERM', async () => { console.log('SIGTERM received; closing MongoDB connection'); await mongoose.connection.close(); process.exit(0); });
process.on('SIGINT', async () => { await mongoose.connection.close(); process.exit(0); });
start();

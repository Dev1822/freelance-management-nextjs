const express = require('express');
const cors = require('cors');

const clientRoutes = require('./routes/clientRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const deliverableRoutes = require('./routes/deliverableRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const seedRoutes = require('./routes/seedRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// API Endpoints
app.use('/api/clients', clientRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/deliverables', deliverableRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/seed', seedRoutes);

app.get('/', (req, res) => {
  res.send('Freelance Project & Client Management Platform API is running...');
});

module.exports = app;

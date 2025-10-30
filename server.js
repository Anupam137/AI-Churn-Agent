require('dotenv').config();
const express = require('express');
const churnRoutes = require('./src/routes/churn.routes');
const { startChurnScheduler } = require('./src/scheduler/churn-scheduler');
const { verifyEmailConfig } = require('./src/services/email.service');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({
    message: 'AI-Powered Churn Prevention System',
    version: '1.0.0',
    endpoints: {
      trigger_churn_email: 'POST /api/churn/trigger-churn-email',
      process_at_risk_users: 'POST /api/churn/process-at-risk-users',
      get_users: 'GET /api/churn/users',
      get_churn_logs: 'GET /api/churn/churn-logs',
      get_stats: 'GET /api/churn/stats'
    }
  });
});

app.use('/api/churn', churnRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: error.message
  });
});

async function startServer() {
  try {
    console.log('\n========================================');
    console.log('Starting Churn Prevention System...');
    console.log('========================================\n');

    const requiredEnvVars = [
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'GROQ_API_KEY',
      'SMTP_HOST',
      'SMTP_PORT',
      'SMTP_USER',
      'SMTP_PASS'
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

    if (missingVars.length > 0) {
      console.error('Missing required environment variables:');
      missingVars.forEach(varName => console.error(`  - ${varName}`));
      console.error('\nPlease check your .env file and try again.');
      process.exit(1);
    }

    console.log('Verifying SMTP configuration...');
    const emailConfigValid = await verifyEmailConfig();

    if (!emailConfigValid) {
      console.warn('\nWARNING: SMTP configuration could not be verified.');
      console.warn('Email sending may not work. Please check your SMTP settings.\n');
    }

    app.listen(PORT, () => {
      console.log(`\n========================================`);
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`========================================\n`);

      console.log('Starting automated churn prevention scheduler...');
      startChurnScheduler();

      console.log('\nAPI Endpoints:');
      console.log(`  POST   http://localhost:${PORT}/api/churn/trigger-churn-email`);
      console.log(`  POST   http://localhost:${PORT}/api/churn/process-at-risk-users`);
      console.log(`  GET    http://localhost:${PORT}/api/churn/users`);
      console.log(`  GET    http://localhost:${PORT}/api/churn/churn-logs`);
      console.log(`  GET    http://localhost:${PORT}/api/churn/stats`);
      console.log('\nSystem is ready!\n');
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;

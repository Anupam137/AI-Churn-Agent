const cron = require('node-cron');
const { processAtRiskUsers } = require('../services/churn-analysis.service');

function startChurnScheduler() {
  cron.schedule('0 9 * * *', async () => {
    console.log('\n========================================');
    console.log('Starting scheduled churn prevention check...');
    console.log('Time:', new Date().toISOString());
    console.log('========================================\n');

    try {
      const result = await processAtRiskUsers();

      console.log('\n========================================');
      console.log('Scheduled churn check completed');
      console.log(`Total users processed: ${result.total_users}`);
      console.log(`Successfully processed: ${result.processed}`);
      console.log(`Failed: ${result.failed}`);
      console.log('========================================\n');

    } catch (error) {
      console.error('\n========================================');
      console.error('Error in scheduled churn check:', error);
      console.error('========================================\n');
    }
  }, {
    scheduled: true,
    timezone: "America/New_York"
  });

  console.log('Churn prevention scheduler started');
  console.log('Daily checks will run at 9:00 AM EST');
}

function startManualCheckScheduler() {
  cron.schedule('*/5 * * * *', async () => {
    console.log('Manual check available - use POST /api/churn/process-at-risk-users');
  }, {
    scheduled: false
  });
}

module.exports = {
  startChurnScheduler,
  startManualCheckScheduler
};

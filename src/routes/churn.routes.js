const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { analyzeAndProcessUser, processAtRiskUsers } = require('../services/churn-analysis.service');

router.post('/trigger-churn-email', async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        error: 'user_id is required'
      });
    }

    const result = await analyzeAndProcessUser(user_id);

    res.json(result);

  } catch (error) {
    console.error('Error in /trigger-churn-email:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/process-at-risk-users', async (req, res) => {
  try {
    const result = await processAtRiskUsers();

    res.json({
      success: true,
      message: `Processed ${result.processed} out of ${result.total_users} at-risk users`,
      ...result
    });

  } catch (error) {
    console.error('Error in /process-at-risk-users:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .order('activity_score', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    res.json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/churn-logs', async (req, res) => {
  try {
    const { data: logs, error } = await supabase
      .from('churn_logs')
      .select(`
        *,
        users (
          name,
          email,
          plan_type
        )
      `)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      throw new Error(error.message);
    }

    res.json({
      success: true,
      count: logs.length,
      logs
    });

  } catch (error) {
    console.error('Error fetching churn logs:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('activity_score, plan_type');

    const { data: logs, error: logsError } = await supabase
      .from('churn_logs')
      .select('churn_risk, email_sent, created_at');

    if (usersError || logsError) {
      throw new Error('Error fetching stats');
    }

    const highRisk = users.filter(u => u.activity_score < 30).length;
    const mediumRisk = users.filter(u => u.activity_score >= 30 && u.activity_score < 60).length;
    const lowRisk = users.filter(u => u.activity_score >= 60).length;

    const emailStats = logs.reduce((acc, log) => {
      acc[log.churn_risk] = (acc[log.churn_risk] || 0) + 1;
      if (log.email_sent) acc.sent++;
      return acc;
    }, { sent: 0, Low: 0, Medium: 0, High: 0 });

    res.json({
      success: true,
      total_users: users.length,
      risk_distribution: {
        high: highRisk,
        medium: mediumRisk,
        low: lowRisk
      },
      email_stats: {
        total_emails_sent: emailStats.sent,
        by_risk_level: {
          high: emailStats.High,
          medium: emailStats.Medium,
          low: emailStats.Low
        }
      },
      plan_distribution: users.reduce((acc, u) => {
        acc[u.plan_type] = (acc[u.plan_type] || 0) + 1;
        return acc;
      }, {})
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

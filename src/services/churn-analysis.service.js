const supabase = require('../config/supabase');
const { analyzeChurnRisk } = require('./groq.service');
const { sendChurnEmail } = require('./email.service');

async function analyzeAndProcessUser(userId) {
  try {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (userError || !user) {
      throw new Error(`User not found: ${userId}`);
    }

    console.log(`Analyzing churn risk for user: ${user.name} (${user.email})`);

    const analysis = await analyzeChurnRisk(user);

    console.log(`Churn Risk: ${analysis.churn_risk}`);
    console.log(`Feedback: ${analysis.feedback}`);
    console.log(`Recommendation: ${analysis.engagement_suggestion}`);

    const emailResult = await sendChurnEmail(
      user,
      analysis.churn_risk,
      analysis.engagement_suggestion
    );

    const emailType = getEmailType(analysis.churn_risk);

    const { error: logError } = await supabase
      .from('churn_logs')
      .insert({
        user_id: user.id,
        churn_risk: analysis.churn_risk,
        email_type: emailType,
        recommendation: analysis.engagement_suggestion,
        email_sent: emailResult.success
      });

    if (logError) {
      console.error('Error logging churn action:', logError);
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      analysis: {
        churn_risk: analysis.churn_risk,
        feedback: analysis.feedback,
        engagement_suggestion: analysis.engagement_suggestion,
        days_since_last_checkin: analysis.days_since_last_checkin,
        days_until_renewal: analysis.days_until_renewal
      },
      email_sent: emailResult.success,
      email_type: emailType
    };

  } catch (error) {
    console.error('Error in analyzeAndProcessUser:', error);
    throw error;
  }
}

async function processAtRiskUsers() {
  try {
    const today = new Date('2025-10-28');
    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .or(`subscription_renewal_date.lte.${sevenDaysFromNow.toISOString().split('T')[0]},activity_score.lt.50,last_checkin_date.lte.${sevenDaysAgo.toISOString().split('T')[0]}`);

    if (error) {
      throw new Error(`Error fetching at-risk users: ${error.message}`);
    }

    console.log(`Found ${users.length} at-risk users to process`);

    const results = [];

    for (const user of users) {
      try {
        const result = await analyzeAndProcessUser(user.id);
        results.push(result);
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to process user ${user.id}:`, error.message);
        results.push({
          success: false,
          user: { id: user.id, name: user.name, email: user.email },
          error: error.message
        });
      }
    }

    return {
      total_users: users.length,
      processed: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    };

  } catch (error) {
    console.error('Error in processAtRiskUsers:', error);
    throw error;
  }
}

function getEmailType(churnRisk) {
  const emailTypes = {
    Low: 'friendly_checkin',
    Medium: 'engagement_tips',
    High: 'special_offer'
  };
  return emailTypes[churnRisk] || 'general';
}

module.exports = {
  analyzeAndProcessUser,
  processAtRiskUsers
};

require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function analyzeChurnRisk(userData) {
  try {
  console.log('Starting churn risk analysis for user:', userData.email);
  // Use the actual current date so analyses reflect real time.
  // Keep times in UTC to avoid timezone surprises when computing day differences.
  const today = new Date();
    const lastCheckin = new Date(userData.last_checkin_date);
    const renewalDate = new Date(userData.subscription_renewal_date);
    console.log('Dates calculated:', { today, lastCheckin, renewalDate });

    const daysSinceLastCheckin = Math.floor((today - lastCheckin) / (1000 * 60 * 60 * 24));
    const daysUntilRenewal = Math.floor((renewalDate - today) / (1000 * 60 * 60 * 24));

    const prompt = `You are a customer retention AI analyst. Analyze the following user subscription data and predict churn risk.

User Information:
- Name: ${userData.name}
- Email: ${userData.email}
- Plan Type: ${userData.plan_type}
- Activity Score: ${userData.activity_score}/100
- Days Since Last Check-in: ${daysSinceLastCheckin}
- Days Until Renewal: ${daysUntilRenewal}
- Subscription Renewal Date: ${userData.subscription_renewal_date}

Based on this data, provide a churn risk analysis in the following JSON format:
{
  "churn_risk": "Low|Medium|High",
  "feedback": "Brief explanation of the risk level",
  "engagement_suggestion": "Specific recommendation for re-engagement"
}

Risk Guidelines:
- High Risk: Activity score < 30 OR inactive for > 20 days OR renewal within 7 days with low engagement
- Medium Risk: Activity score 30-60 OR inactive for 10-20 days OR renewal within 14 days with moderate engagement
- Low Risk: Activity score > 60 AND active recently

Respond ONLY with valid JSON, no additional text.`;

    console.log('Sending request to Groq API...');
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      model: 'llama-3.1-8b-instant',  // Updated model name
      temperature: 0.3,
      max_tokens: 500,
      response_format: { type: 'json_object' }
    });

    const response = chatCompletion.choices[0]?.message?.content;
    const analysis = JSON.parse(response);

    return {
      churn_risk: analysis.churn_risk || 'Medium',
      feedback: analysis.feedback || 'Unable to determine risk',
      engagement_suggestion: analysis.engagement_suggestion || 'Send a general check-in email',
      days_since_last_checkin: daysSinceLastCheckin,
      days_until_renewal: daysUntilRenewal
    };

  } catch (error) {
    console.error('Error analyzing churn risk with Groq:', error);
    throw new Error('Failed to analyze churn risk');
  }
}

module.exports = {
  analyzeChurnRisk
};

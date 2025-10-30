# AI-Powered Churn Prevention System

An intelligent customer retention system that uses Groq's LLM to analyze user behavior, predict churn risk, and automatically send personalized re-engagement emails through SMTP.

## Features

- **AI-Powered Churn Analysis**: Uses Groq API (LLaMA 3.1 8b) to analyze user activity and predict churn risk
- **Risk-Based Email Campaigns**: Automatically sends personalized emails based on churn risk level (Low, Medium, High)
- **Automated Scheduling**: Daily cron job to identify and engage at-risk users
- **Supabase Integration**: Full database management with Row Level Security
- **RESTful API**: Complete API for manual triggers and analytics
- **Activity Logging**: Tracks all churn prevention actions for analysis

## Architecture

```
├── server.js                          # Main application entry point
├── seed-database.js                   # Database seeding script
├── src/
│   ├── config/
│   │   └── supabase.js               # Supabase client configuration
│   ├── services/
│   │   ├── groq.service.js           # Groq AI integration
│   │   ├── email.service.js          # SMTP email service
│   │   └── churn-analysis.service.js # Core churn logic
│   ├── routes/
│   │   └── churn.routes.js           # API routes
│   └── scheduler/
│       └── churn-scheduler.js        # Automated cron jobs
```

## Prerequisites

- Node.js (v16 or higher)
- Supabase account
- Groq API key ([Get one here](https://console.groq.com))
- SMTP email credentials (Gmail, SendGrid, etc.)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key
- `GROQ_API_KEY`: Your Groq API key
- `SMTP_HOST`: SMTP server (e.g., smtp.gmail.com)
- `SMTP_PORT`: SMTP port (587 for TLS, 465 for SSL)
- `SMTP_USER`: Your email address
- `SMTP_PASS`: Your email password or app-specific password

#### Gmail SMTP Setup

If using Gmail:
1. Enable 2-factor authentication
2. Generate an [App Password](https://myaccount.google.com/apppasswords)
3. Use the app password in `SMTP_PASS`

### 3. Seed the Database

The sample database schema is already created. Now populate it with 30 sample users for testing before connecting it to your main db.

```bash
npm run seed
```

This creates users with varied:
- Activity scores (5-95)
- Plan types (free, basic, premium, enterprise)
- Renewal dates (ranging from imminent to distant)
- Last check-in dates (recent to very old)

### 4. Start the Server

```bash
npm start
```

The server will:
- Start on port 3000
- Verify SMTP configuration
- Initialize the daily churn prevention scheduler (runs at 9:00 AM EST)

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Endpoints

#### 1. Trigger Churn Email for Specific User
```http
POST /api/churn/trigger-churn-email
Content-Type: application/json

{
  "user_id": "uuid-here"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "analysis": {
    "churn_risk": "High",
    "feedback": "User has been inactive for 45 days...",
    "engagement_suggestion": "Send renewal discount email",
    "days_since_last_checkin": 45,
    "days_until_renewal": 3
  },
  "email_sent": true,
  "email_type": "special_offer"
}
```

#### 2. Process All At-Risk Users
```http
POST /api/churn/process-at-risk-users
```

Automatically identifies and processes users who:
- Have subscription renewal within 7 days
- Have activity score < 50
- Haven't checked in for 7+ days

**Response:**
```json
{
  "success": true,
  "message": "Processed 15 out of 15 at-risk users",
  "total_users": 15,
  "processed": 15,
  "failed": 0,
  "results": [...]
}
```

#### 3. Get All Users
```http
GET /api/churn/users
```

Returns all users sorted by activity score (lowest first).

#### 4. Get Churn Logs
```http
GET /api/churn/churn-logs
```

Returns last 100 churn prevention actions with user details.

#### 5. Get Statistics
```http
GET /api/churn/stats
```

**Response:**
```json
{
  "success": true,
  "total_users": 30,
  "risk_distribution": {
    "high": 10,
    "medium": 8,
    "low": 12
  },
  "email_stats": {
    "total_emails_sent": 25,
    "by_risk_level": {
      "high": 10,
      "medium": 8,
      "low": 7
    }
  },
  "plan_distribution": {
    "free": 4,
    "basic": 10,
    "premium": 10,
    "enterprise": 6
  }
}
```

## Email Templates

### Low Risk
- **Subject**: "Hi [Name], we miss you!"
- **Content**: Friendly check-in message with activity acknowledgment
- **Goal**: Maintain engagement

### Medium Risk
- **Subject**: "[Name], discover what you've been missing!"
- **Content**: Feature highlights, tips, and engagement opportunities
- **Goal**: Re-activate user interest

### High Risk
- **Subject**: "[Name], we have a special offer just for you!"
- **Content**: 20% discount, urgency messaging, exclusive offer
- **Goal**: Prevent cancellation with incentive

## Churn Risk Calculation

The Groq AI analyzes:
- **Activity Score**: 0-100 (user engagement level)
- **Days Since Last Check-in**: Recency of activity
- **Days Until Renewal**: Time pressure factor
- **Plan Type**: Context for value perception

### Risk Levels
- **High Risk**: Activity < 30 OR inactive 20+ days OR renewal within 7 days with low engagement
- **Medium Risk**: Activity 30-60 OR inactive 10-20 days OR renewal within 14 days
- **Low Risk**: Activity > 60 AND recent activity

## Automated Scheduling

The system runs automated churn prevention checks:
- **Frequency**: Daily at 9:00 AM EST
- **Target**: Users meeting at-risk criteria
- **Actions**: AI analysis + personalized email
- **Logging**: All actions logged to `churn_logs` table

To manually trigger the scheduled process:
```bash
curl -X POST http://localhost:3000/api/churn/process-at-risk-users
```

## Database Schema

### Users Table
```sql
users (
  id uuid PRIMARY KEY,
  name text,
  email text UNIQUE,
  last_checkin_date date,
  subscription_renewal_date date,
  plan_type text CHECK (free|basic|premium|enterprise),
  activity_score integer CHECK (0-100),
  created_at timestamptz,
  updated_at timestamptz
)
```

### Churn Logs Table
```sql
churn_logs (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  churn_risk text CHECK (Low|Medium|High),
  email_type text,
  recommendation text,
  email_sent boolean,
  created_at timestamptz
)
```

## Future Enhancements

The system is designed for easy expansion:

### Planned Features
1. **WhatsApp Integration**: Add messaging via WhatsApp Business API
2. **Dashboard UI**: React/Vue dashboard for visual analytics
3. **A/B Testing**: Test different email strategies
4. **Predictive Analytics**: ML models for churn prediction
5. **Multi-channel Campaigns**: SMS, push notifications, in-app messages
6. **Custom Workflows**: User-defined automation rules
7. **Integration APIs**: Connect with CRM systems (Salesforce, HubSpot)

### Database Migration Path
Currently using Supabase PostgreSQL. Can easily migrate to:
- PostgreSQL (standalone)
- Firebase Firestore
- MongoDB
- MySQL

### AI Model Options
Currently using Groq (LLaMA 3.1 70B). Can integrate:
- OpenAI GPT-4
- Anthropic Claude
- Google Gemini
- Custom fine-tuned models

## Testing

### Manual Testing

1. **Test Single User Email**:
```bash
# Get a user ID from the database
curl http://localhost:3000/api/churn/users

# Trigger email for that user
curl -X POST http://localhost:3000/api/churn/trigger-churn-email \
  -H "Content-Type: application/json" \
  -d '{"user_id": "your-user-id"}'
```

2. **Test Bulk Processing**:
```bash
curl -X POST http://localhost:3000/api/churn/process-at-risk-users
```

3. **Check Results**:
```bash
# View logs
curl http://localhost:3000/api/churn/churn-logs

# View stats
curl http://localhost:3000/api/churn/stats
```

## Troubleshooting

### SMTP Errors
- Verify credentials in `.env`
- Check if 2FA is enabled (requires app password)
- Ensure "Less secure app access" is enabled (if applicable)
- Try port 465 (SSL) instead of 587 (TLS)

### Groq API Errors
- Verify API key is valid
- Check rate limits
- Ensure internet connectivity

### Database Errors
- Verify Supabase credentials
- Check Row Level Security policies
- Ensure service role key (not anon key) is used

### Email Not Sending
- Check spam/junk folders
- Verify recipient email is valid
- Check SMTP logs in console
- Test SMTP config: the server verifies on startup

## Security Considerations

- Service role key is used for server-side operations only
- RLS policies restrict direct database access
- Email credentials stored in environment variables
- No sensitive data exposed in API responses
- All user data encrypted in transit and at rest


## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API endpoint documentation
3. Check environment variable configuration
4. Verify database schema and RLS policies

## Contributing

This system is modular and ready for contributions:
- Add new email templates
- Integrate additional AI models
- Build dashboard components
- Improve churn prediction algorithms
- Add new notification channels

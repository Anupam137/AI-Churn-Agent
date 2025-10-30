/*
  # Churn Prevention System Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key) - Unique user identifier
      - `name` (text) - User's full name
      - `email` (text, unique) - User's email address
      - `last_checkin_date` (date) - Last time user was active
      - `subscription_renewal_date` (date) - When subscription renews
      - `plan_type` (text) - Subscription plan (free, basic, premium, enterprise)
      - `activity_score` (integer) - User engagement score (0-100)
      - `created_at` (timestamptz) - Account creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

    - `churn_logs`
      - `id` (uuid, primary key) - Unique log identifier
      - `user_id` (uuid, foreign key) - Reference to users table
      - `churn_risk` (text) - Risk level (Low, Medium, High)
      - `email_type` (text) - Type of email sent
      - `recommendation` (text) - AI recommendation text
      - `email_sent` (boolean) - Whether email was sent successfully
      - `created_at` (timestamptz) - Log creation timestamp

  2. Security
    - Enable RLS on both tables
    - Add policies for service role access (for backend operations)

  3. Important Notes
    - The activity_score ranges from 0 (inactive) to 100 (highly active)
    - Plan types: free, basic, premium, enterprise
    - Churn risk levels: Low, Medium, High
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  last_checkin_date date NOT NULL,
  subscription_renewal_date date NOT NULL,
  plan_type text NOT NULL CHECK (plan_type IN ('free', 'basic', 'premium', 'enterprise')),
  activity_score integer NOT NULL DEFAULT 0 CHECK (activity_score >= 0 AND activity_score <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create churn_logs table
CREATE TABLE IF NOT EXISTS churn_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  churn_risk text NOT NULL CHECK (churn_risk IN ('Low', 'Medium', 'High')),
  email_type text NOT NULL,
  recommendation text NOT NULL,
  email_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE churn_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for service role access
CREATE POLICY "Service role can manage users"
  ON users
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage churn_logs"
  ON churn_logs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_renewal_date ON users(subscription_renewal_date);
CREATE INDEX IF NOT EXISTS idx_users_activity_score ON users(activity_score);
CREATE INDEX IF NOT EXISTS idx_churn_logs_user_id ON churn_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_churn_logs_created_at ON churn_logs(created_at);

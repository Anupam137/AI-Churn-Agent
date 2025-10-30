require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function testConnection() {
  console.log('Testing Supabase connection...');
  console.log('SUPABASE_URL:', process.env.SUPABASE_URL);
  console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '[Present]' : '[Missing]');

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // Try to query the users table
    const { data, error } = await supabase
      .from('users')
      .select('count(*)');

    if (error) {
      console.error('Database error:', error);
      return;
    }

    console.log('Successfully connected to Supabase!');
    console.log('Users table exists and is accessible.');
  } catch (err) {
    console.error('Connection error:', err);
  }
}

testConnection();
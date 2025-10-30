require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const dummyUsers = [
  {
    name: 'Alice Johnson',
    email: 'alice.johnson@example.com',
    last_checkin_date: '2025-10-20',
    subscription_renewal_date: '2025-11-05',
    plan_type: 'premium',
    activity_score: 85
  },
  {
    name: 'Bob Smith',
    email: 'bob.smith@example.com',
    last_checkin_date: '2025-09-15',
    subscription_renewal_date: '2025-11-01',
    plan_type: 'basic',
    activity_score: 25
  },
  {
    name: 'Carol Williams',
    email: 'carol.williams@example.com',
    last_checkin_date: '2025-10-25',
    subscription_renewal_date: '2025-12-10',
    plan_type: 'enterprise',
    activity_score: 92
  },
  {
    name: 'David Brown',
    email: 'david.brown@example.com',
    last_checkin_date: '2025-08-30',
    subscription_renewal_date: '2025-10-30',
    plan_type: 'free',
    activity_score: 15
  },
  {
    name: 'Emma Davis',
    email: 'emma.davis@example.com',
    last_checkin_date: '2025-10-26',
    subscription_renewal_date: '2025-11-20',
    plan_type: 'premium',
    activity_score: 78
  },
  {
    name: 'Frank Miller',
    email: 'frank.miller@example.com',
    last_checkin_date: '2025-10-01',
    subscription_renewal_date: '2025-11-02',
    plan_type: 'basic',
    activity_score: 40
  },
  {
    name: 'Grace Wilson',
    email: 'grace.wilson@example.com',
    last_checkin_date: '2025-10-27',
    subscription_renewal_date: '2025-11-15',
    plan_type: 'premium',
    activity_score: 88
  },
  {
    name: 'Henry Moore',
    email: 'henry.moore@example.com',
    last_checkin_date: '2025-09-10',
    subscription_renewal_date: '2025-10-31',
    plan_type: 'basic',
    activity_score: 18
  },
  {
    name: 'Iris Taylor',
    email: 'iris.taylor@example.com',
    last_checkin_date: '2025-10-24',
    subscription_renewal_date: '2025-11-25',
    plan_type: 'enterprise',
    activity_score: 95
  },
  {
    name: 'Jack Anderson',
    email: 'jack.anderson@example.com',
    last_checkin_date: '2025-09-28',
    subscription_renewal_date: '2025-11-03',
    plan_type: 'premium',
    activity_score: 35
  },
  {
    name: 'Karen Thomas',
    email: 'karen.thomas@example.com',
    last_checkin_date: '2025-10-22',
    subscription_renewal_date: '2025-12-01',
    plan_type: 'basic',
    activity_score: 62
  },
  {
    name: 'Leo Jackson',
    email: 'leo.jackson@example.com',
    last_checkin_date: '2025-08-20',
    subscription_renewal_date: '2025-10-29',
    plan_type: 'free',
    activity_score: 10
  },
  {
    name: 'Mia White',
    email: 'mia.white@example.com',
    last_checkin_date: '2025-10-27',
    subscription_renewal_date: '2025-11-18',
    plan_type: 'premium',
    activity_score: 90
  },
  {
    name: 'Noah Harris',
    email: 'noah.harris@example.com',
    last_checkin_date: '2025-10-10',
    subscription_renewal_date: '2025-11-04',
    plan_type: 'basic',
    activity_score: 45
  },
  {
    name: 'Olivia Martin',
    email: 'olivia.martin@example.com',
    last_checkin_date: '2025-10-26',
    subscription_renewal_date: '2025-11-30',
    plan_type: 'enterprise',
    activity_score: 87
  },
  {
    name: 'Paul Thompson',
    email: 'paul.thompson@example.com',
    last_checkin_date: '2025-09-05',
    subscription_renewal_date: '2025-11-01',
    plan_type: 'premium',
    activity_score: 22
  },
  {
    name: 'Quinn Garcia',
    email: 'quinn.garcia@example.com',
    last_checkin_date: '2025-10-25',
    subscription_renewal_date: '2025-12-05',
    plan_type: 'basic',
    activity_score: 70
  },
  {
    name: 'Rachel Martinez',
    email: 'rachel.martinez@example.com',
    last_checkin_date: '2025-08-15',
    subscription_renewal_date: '2025-10-30',
    plan_type: 'free',
    activity_score: 8
  },
  {
    name: 'Sam Robinson',
    email: 'sam.robinson@example.com',
    last_checkin_date: '2025-10-28',
    subscription_renewal_date: '2025-11-22',
    plan_type: 'premium',
    activity_score: 93
  },
  {
    name: 'Tina Clark',
    email: 'tina.clark@example.com',
    last_checkin_date: '2025-10-05',
    subscription_renewal_date: '2025-11-02',
    plan_type: 'basic',
    activity_score: 38
  },
  {
    name: 'Ulysses Rodriguez',
    email: 'ulysses.rodriguez@example.com',
    last_checkin_date: '2025-10-27',
    subscription_renewal_date: '2025-12-15',
    plan_type: 'enterprise',
    activity_score: 91
  },
  {
    name: 'Vera Lewis',
    email: 'vera.lewis@example.com',
    last_checkin_date: '2025-09-20',
    subscription_renewal_date: '2025-10-31',
    plan_type: 'premium',
    activity_score: 28
  },
  {
    name: 'Walter Lee',
    email: 'walter.lee@example.com',
    last_checkin_date: '2025-10-24',
    subscription_renewal_date: '2025-11-28',
    plan_type: 'basic',
    activity_score: 65
  },
  {
    name: 'Xena Walker',
    email: 'xena.walker@example.com',
    last_checkin_date: '2025-08-25',
    subscription_renewal_date: '2025-10-29',
    plan_type: 'free',
    activity_score: 12
  },
  {
    name: 'Yuri Hall',
    email: 'yuri.hall@example.com',
    last_checkin_date: '2025-10-26',
    subscription_renewal_date: '2025-11-12',
    plan_type: 'premium',
    activity_score: 82
  },
  {
    name: 'Zoe Allen',
    email: 'zoe.allen@example.com',
    last_checkin_date: '2025-10-12',
    subscription_renewal_date: '2025-11-05',
    plan_type: 'basic',
    activity_score: 42
  },
  {
    name: 'Adam Young',
    email: 'adam.young@example.com',
    last_checkin_date: '2025-10-27',
    subscription_renewal_date: '2025-12-20',
    plan_type: 'enterprise',
    activity_score: 94
  },
  {
    name: 'Bella King',
    email: 'bella.king@example.com',
    last_checkin_date: '2025-09-12',
    subscription_renewal_date: '2025-11-01',
    plan_type: 'premium',
    activity_score: 30
  },
  {
    name: 'Chris Wright',
    email: 'chris.wright@example.com',
    last_checkin_date: '2025-10-23',
    subscription_renewal_date: '2025-11-10',
    plan_type: 'basic',
    activity_score: 58
  },
  {
    name: 'Diana Lopez',
    email: 'diana.lopez@example.com',
    last_checkin_date: '2025-08-10',
    subscription_renewal_date: '2025-10-30',
    plan_type: 'free',
    activity_score: 5
  }
];

async function seedDatabase() {
  try {
    console.log('Starting database seed...');

    const { data, error } = await supabase
      .from('users')
      .insert(dummyUsers)
      .select();

    if (error) {
      console.error('Error seeding database:', error);
      process.exit(1);
    }

    console.log(`Successfully seeded ${data.length} users into the database!`);
    process.exit(0);
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
}

seedDatabase();

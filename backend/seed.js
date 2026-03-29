const bcrypt = require('bcryptjs');
const { pool, initializeDatabase } = require('./config/db');

/**
 * Seed script: Creates demo users and sample tickets for testing
 * Run: node seed.js
 */
async function seed() {
  try {
    await initializeDatabase();
    console.log('🌱 Seeding database...\n');

    // Create demo users
    const salt = await bcrypt.genSalt(12);
    const password = await bcrypt.hash('password123', salt);

    const users = [
      { name: 'Admin User', email: 'admin@smartserve.com', password, role: 'admin' },
      { name: 'John Engineer', email: 'john@smartserve.com', password, role: 'engineer' },
      { name: 'Sarah Engineer', email: 'sarah@smartserve.com', password, role: 'engineer' },
      { name: 'Mike Employee', email: 'mike@smartserve.com', password, role: 'employee' },
      { name: 'Lisa Employee', email: 'lisa@smartserve.com', password, role: 'employee' }
    ];

    for (const user of users) {
      try {
        await pool.query(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role]
        );
        console.log(`✅ Created user: ${user.name} (${user.role})`);
      } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          console.log(`⏭️  User already exists: ${user.email}`);
        } else {
          throw err;
        }
      }
    }

    // Get user IDs
    const [userRows] = await pool.query('SELECT id, role FROM users');
    const adminId = userRows.find(u => u.role === 'admin')?.id;
    const engineerIds = userRows.filter(u => u.role === 'engineer').map(u => u.id);
    const employeeIds = userRows.filter(u => u.role === 'employee').map(u => u.id);

    // Create sample tickets
    const tickets = [
      {
        title: 'Laptop not booting',
        description: 'My laptop shows a black screen after pressing the power button. The power LED turns on but nothing appears on screen.',
        category: 'Hardware',
        priority: 'High',
        summary: 'Laptop fails to boot - black screen with power LED on',
        status: 'Open',
        created_by: employeeIds[0],
        assigned_to: null
      },
      {
        title: 'Cannot access shared drive',
        description: 'I am unable to access the marketing team shared drive. Getting "Access Denied" error when trying to map the network drive.',
        category: 'Access',
        priority: 'Medium',
        summary: 'Network drive access denied for marketing shared folder',
        status: 'In Progress',
        created_by: employeeIds[1],
        assigned_to: engineerIds[0]
      },
      {
        title: 'Email client crashing',
        description: 'Outlook keeps crashing every time I try to open it. I have tried restarting my computer but the issue persists.',
        category: 'Software',
        priority: 'High',
        summary: 'Outlook crashes on launch repeatedly',
        status: 'Open',
        created_by: employeeIds[0],
        assigned_to: engineerIds[1]
      },
      {
        title: 'Slow internet connection',
        description: 'My internet speed has dropped significantly in the last 2 days. Downloads are very slow and video calls keep buffering.',
        category: 'Network',
        priority: 'Medium',
        summary: 'Internet speed degradation affecting downloads and video calls',
        status: 'Resolved',
        created_by: employeeIds[1],
        assigned_to: engineerIds[0]
      },
      {
        title: 'New software installation request',
        description: 'I need Adobe Photoshop installed on my workstation for the upcoming design project. Currently running Windows 11.',
        category: 'Software',
        priority: 'Low',
        summary: 'Request for Adobe Photoshop installation on Windows 11 workstation',
        status: 'Open',
        created_by: employeeIds[0],
        assigned_to: null
      },
      {
        title: 'VPN connection failing',
        description: 'Unable to connect to company VPN from home. Error message: "Connection timed out". Was working fine yesterday.',
        category: 'Network',
        priority: 'Critical',
        summary: 'VPN connection timeout error - remote work blocked',
        status: 'In Progress',
        created_by: employeeIds[1],
        assigned_to: engineerIds[1]
      }
    ];

    for (const ticket of tickets) {
      try {
        const slaHours = { Critical: 2, High: 4, Medium: 8, Low: 24 }[ticket.priority];
        const sla_deadline = new Date();
        sla_deadline.setHours(sla_deadline.getHours() + slaHours);

        const resolvedAt = ticket.status === 'Resolved' ? new Date() : null;

        const [result] = await pool.query(
          `INSERT INTO tickets (title, description, category, priority, summary, status, created_by, assigned_to, sla_deadline, resolved_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [ticket.title, ticket.description, ticket.category, ticket.priority, ticket.summary, ticket.status, ticket.created_by, ticket.assigned_to, sla_deadline, resolvedAt]
        );

        // Create SLA log
        await pool.query(
          'INSERT INTO sla_logs (ticket_id, deadline, breached) VALUES (?, ?, ?)',
          [result.insertId, sla_deadline, false]
        );

        console.log(`🎫 Created ticket: ${ticket.title}`);
      } catch (err) {
        console.error(`❌ Error creating ticket "${ticket.title}":`, err.message);
      }
    }

    // Add some sample comments
    const [ticketRows] = await pool.query('SELECT id FROM tickets LIMIT 3');
    if (ticketRows.length > 0) {
      const comments = [
        { ticket_id: ticketRows[0].id, user_id: engineerIds[0], comment: 'I will look into this issue. Can you provide the laptop model and serial number?' },
        { ticket_id: ticketRows[0].id, user_id: employeeIds[0], comment: 'It is a Dell Latitude 5520, serial: ABC123XYZ' },
        { ticket_id: ticketRows[1].id, user_id: engineerIds[0], comment: 'I have checked the permissions. Escalating to the network team.' },
        { ticket_id: ticketRows[2].id, user_id: engineerIds[1], comment: 'Please try running Outlook in safe mode: outlook.exe /safe' }
      ];

      for (const c of comments) {
        await pool.query(
          'INSERT INTO comments (ticket_id, user_id, comment) VALUES (?, ?, ?)',
          [c.ticket_id, c.user_id, c.comment]
        );
      }
      console.log('\n💬 Created sample comments');
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login credentials (all passwords: "password123"):');
    console.log('   Admin:    admin@smartserve.com');
    console.log('   Engineer: john@smartserve.com / sarah@smartserve.com');
    console.log('   Employee: mike@smartserve.com / lisa@smartserve.com\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const supabase = require('./config/supabase');

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/tests', require('./routes/tests'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);

  // Auto-seed Demo Users into Supabase
  try {
    const demos = [
      { name: 'Admin User',    email: 'admin@classroom.ai',  role: 'admin' },
      { name: 'Demo Teacher',  email: 'teacher@demo.com',    role: 'teacher' },
      { name: 'Demo Student',  email: 'student@demo.com',    role: 'student' },
    ];
    for (const u of demos) {
      const { data } = await supabase.from('users').select('_id').eq('email', u.email).maybeSingle();
      if (!data) await supabase.from('users').insert(u);
    }
    console.log('✅ Supabase connected & accounts seeded');
  } catch (err) {
    console.error('⚠️ Could not seed demo users:', err.message);
  }
});

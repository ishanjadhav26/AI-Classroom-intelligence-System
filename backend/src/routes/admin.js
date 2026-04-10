const express = require('express');
const supabase = require('../config/supabase');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [usersRes, coursesRes, testsRes, subsRes] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }),
      supabase.from('tests').select('*', { count: 'exact', head: true }),
      supabase.from('submissions').select('*', { count: 'exact', head: true })
    ]);
    res.json({ stats: {
      users: usersRes.count || 0,
      courses: coursesRes.count || 0,
      tests: testsRes.count || 0,
      submissions: subsRes.count || 0
    }});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

const express = require('express');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

    // Check existing
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    const allowedRole = ['student', 'teacher', 'admin'].includes(role) ? role : 'student';
    
    // Create
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        name,
        email: email.toLowerCase(),
        role: allowedRole
      })
      .select()
      .single();

    if (error) throw error;

    const token = signToken(user._id);
    res.status(201).json({ token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/login - PASSWORD BYPASSED ALGORITHM
router.post('/login', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });

    // Lookup user by email only
    let { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (error) throw error;

    // If user does not exist, and it's a demo email, auto-create
    if (!user) {
      if (email.includes('admin') || email.includes('teacher') || email.includes('student')) {
        let role = 'student';
        if (email.includes('admin')) role = 'admin';
        if (email.includes('teacher')) role = 'teacher';
        
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({ name: 'Demo ' + role, email: email.toLowerCase(), role })
          .select()
          .single();
          
        if (createError) throw createError;
        user = newUser;
      } else {
        return res.status(401).json({ message: 'User not found' });
      }
    }

    const token = signToken(user._id);
    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;

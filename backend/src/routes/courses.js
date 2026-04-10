const express = require('express');
const supabase = require('../config/supabase');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/courses
router.get('/', protect, async (req, res) => {
  try {
    let query = supabase.from('courses').select('*, teacher:teacher_id(name, email)');
    
    if (req.user.role === 'teacher') {
      query = query.eq('teacher_id', req.user._id);
    } else if (req.user.role === 'student') {
      // Find courses where student is in students array
      query = query.contains('students', [req.user._id]);
    }
    
    const { data: courses, error } = await query;
    if (error) throw error;
    res.json({ courses: courses || [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/courses
router.post('/', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { title, description, subject } = req.body;
    // Join code logic
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const { data: course, error } = await supabase
      .from('courses')
      .insert({ title, description, subject, teacher_id: req.user._id, joinCode })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json({ course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/courses/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const { data: course, error } = await supabase
      .from('courses')
      .select('*, teacher:teacher_id(name, email)')
      .eq('_id', req.params.id)
      .single();
    if (error || !course) return res.status(404).json({ message: 'Course not found' });
    
    // Fetch tests
    const { data: tests } = await supabase.from('tests').select('title, isPublished, duration, questionsPerStudent, createdAt').eq('course_id', course._id);
    course.tests = tests || [];
    
    res.json({ course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/courses/join/class
router.post('/join/class', protect, authorize('student'), async (req, res) => {
  try {
    const { joinCode } = req.body;
    const { data: course, error } = await supabase
      .from('courses')
      .select('*')
      .eq('joinCode', joinCode.toUpperCase())
      .single();
    if (error || !course) return res.status(404).json({ message: 'Invalid join code' });
    
    const students = course.students || [];
    if (students.includes(req.user._id)) return res.status(400).json({ message: 'Already enrolled' });

    students.push(req.user._id);
    await supabase.from('courses').update({ students }).eq('_id', course._id);
    
    res.json({ message: 'Joined successfully', course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

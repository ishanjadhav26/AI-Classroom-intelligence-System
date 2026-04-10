const express = require('express');
const supabase = require('../config/supabase');
const { protect, authorize } = require('../middleware/auth');
const { generateQuestions } = require('../services/aiService');

const router = express.Router();
const shuffleArray = (arr) => [...arr].sort(() => Math.random() - 0.5);

router.post('/generate', protect, authorize('teacher'), async (req, res) => {
  try {
    const { courseId, title, lectureContent, numQuestions, difficulty, duration } = req.body;
    const questions = await generateQuestions({ lectureContent, numQuestions: numQuestions || 15, difficulty: difficulty || 'mixed' });

    const { data: test, error } = await supabase.from('tests').insert({
      title: title || 'AI Generated Test',
      course_id: courseId,
      teacher_id: req.user._id,
      lectureContent,
      questionBank: questions,
      questionsPerStudent: Math.min(numQuestions || 10, questions.length),
      difficulty: difficulty || 'mixed',
      duration: duration || 30
    }).select().single();
    if (error) throw error;
    res.status(201).json({ test, questionCount: questions.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/publish', protect, authorize('teacher'), async (req, res) => {
  try {
    const { data: test, error } = await supabase.from('tests').update({ isPublished: true }).eq('_id', req.params.id).eq('teacher_id', req.user._id).select().single();
    if (error || !test) return res.status(404).json({ message: 'Test not found' });
    res.json({ test });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/course/:courseId', protect, async (req, res) => {
  try {
    let query = supabase.from('tests').select('*').eq('course_id', req.params.courseId).order('createdAt', { ascending: false });
    if (req.user.role === 'student') query = query.eq('isPublished', true);
    const { data: tests } = await query;
    res.json({ tests: tests || [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const { data: test, error } = await supabase.from('tests').select('*, course:course_id(title), teacher:teacher_id(name)').eq('_id', req.params.id).single();
    if (error || !test) return res.status(404).json({ message: 'Test not found' });

    if (req.user.role === 'teacher') return res.json({ test });

    const { questionBank, ...meta } = test;
    res.json({ test: { ...meta, totalQuestions: questionBank.length } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/start', protect, authorize('student'), async (req, res) => {
  try {
    const { data: test } = await supabase.from('tests').select('*').eq('_id', req.params.id).single();
    if (!test || !test.isPublished) return res.status(404).json({ message: 'Test not available' });

    const { data: existing } = await supabase.from('submissions').select('*').eq('test_id', test._id).eq('student_id', req.user._id).maybeSingle();
    if (existing && existing.status === 'submitted') return res.status(400).json({ message: 'Already submitted' });
    if (existing && existing.status === 'in_progress') return res.json({ submission: existing, questions: existing.assignedQuestions });

    let shuffled = shuffleArray(test.questionBank || []);
    const assigned = shuffled.slice(0, test.questionsPerStudent).map((q) => ({
      ...q, options: q.options ? shuffleArray(q.options) : []
    }));

    const { data: submission } = await supabase.from('submissions').insert({
      test_id: test._id, student_id: req.user._id, course_id: test.course_id,
      assignedQuestions: assigned, totalQuestions: assigned.length, status: 'in_progress'
    }).select().single();

    const sanitized = assigned.map(({ correctAnswer, explanation, ...rest }) => rest);
    res.json({ submission, questions: sanitized });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

require('dotenv').config();
const supabase = require('./src/config/supabase');

const USERS = [
  // Admin & Teachers
  { name: 'Admin Manager', email: 'admin@classroom.ai', role: 'admin' },
  { name: 'Dr. Aarav Patel', email: 'aarav@demo.com', role: 'teacher' },
  { name: 'Prof. Sarah Jenkins', email: 'sarah@demo.com', role: 'teacher' },
  // Students
  { name: 'Ishan Sharma', email: 'student@demo.com', role: 'student' },
  { name: 'Priya Desai', email: 'priya@student.com', role: 'student' },
  { name: 'Rohan Gupta', email: 'rohan@student.com', role: 'student' },
  { name: 'Elias Thorne', email: 'elias@student.com', role: 'student' },
  { name: 'Meera Reddy', email: 'meera@student.com', role: 'student' },
  { name: 'Marcus Chen', email: 'marcus@student.com', role: 'student' },
  { name: 'Ananya Singh', email: 'ananya@student.com', role: 'student' },
  { name: 'David Okafor', email: 'david@student.com', role: 'student' },
  { name: 'Maya Kapoor', email: 'maya@student.com', role: 'student' },
  { name: 'Kabeer Khan', email: 'kabeer@student.com', role: 'student' },
];

const COURSES = [
  {
    title: 'NLP Foundations & Large Language Models',
    description: 'Master transformers, attention mechanisms, and fine-tuning strategies for building enterprise-grade conversational AI and semantic search engines.',
    subject: 'Natural Language Processing',
  },
  {
    title: 'Computer Vision & Autonomous Systems',
    description: 'Explore convolutions, object detection, and visual transformers (ViT). Learn how autonomous vehicles perceive the environment using YOLO and ResNets.',
    subject: 'Computer Vision',
  },
  {
    title: 'Advanced Deep Learning with PyTorch',
    description: 'Deep dive into PyTorch autograd, custom architectures, distributed training strategies, and optimization techniques for massive datasets.',
    subject: 'Deep Learning',
  },
  {
    title: 'AI Ethics & Algorithmic Bias Mitigation',
    description: 'Analyze the societal impact of AI, fairness algorithms, explainable AI (XAI), and methods to ensure mathematical parity in predictive policing and loan applications.',
    subject: 'AI Ethics',
  },
  {
    title: 'Reinforcement Learning Masterclass',
    description: 'From Markov Decision Processes to Deep Q-Networks and PPO. Train agents to master games and optimize complex real-world supply chain simulations.',
    subject: 'Reinforcement Learning',
  },
  {
    title: 'Time Series Analytics & Forecasting',
    description: 'Harness the power of LSTMs, GRUs, and statistical ARIMA models for stock market prediction, anomaly detection, and predictive maintenance.',
    subject: 'Machine Learning',
  }
];

const dummyQuestions = [
  {
    question: "What is the primary role of the Self-Attention mechanism in Transformer models?",
    options: ["To prevent overfitting", "To process sequential data faster by parallelizing", "To compute the relevance of all words relative to the current word simultaneously", "To convert images into text"],
    correctAnswer: "To compute the relevance of all words relative to the current word simultaneously",
    type: "multiple_choice"
  },
  {
    question: "Which of the following activation functions is most commonly associated with avoiding the vanishing gradient problem in deep hidden layers?",
    options: ["Sigmoid", "Tanh", "ReLU", "Step Function"],
    correctAnswer: "ReLU",
    type: "multiple_choice"
  },
  {
    question: "In Reinforcement Learning, what does the Bellman Equation primarily calculate?",
    options: ["The optimal batch size", "The learning rate delay", "The expected utility (value) of a given state", "The loss function gradient"],
    correctAnswer: "The expected utility (value) of a given state",
    type: "multiple_choice"
  },
  {
    question: "What issue does L2 Regularization (Ridge) specifically address during model training?",
    options: ["Data imbalance", "Underfitting", "Overfitting by penalizing large weights", "Slow converging speed"],
    correctAnswer: "Overfitting by penalizing large weights",
    type: "multiple_choice"
  },
  {
    question: "Explain what 'hallucination' means in the context of Large Language Models.",
    correctAnswer: "A phenomenon where the model generates factually incorrect or completely fabricated information in a highly confident tone.",
    type: "short_answer"
  }
];

async function seed() {
  console.log('🌱 Starting database seed...');

  // 1. Insert Users & Map Roles
  const { data: users, error: uErr } = await supabase.from('users').upsert(USERS, { onConflict: 'email' }).select();
  if (uErr) return console.error('User seed error:', uErr);
  
  const teachers = users.filter(u => u.role === 'teacher');
  const students = users.filter(u => u.role === 'student');

  // 2. Insert Courses
  const enrichedCourses = COURSES.map((c, idx) => ({
    ...c,
    teacher_id: teachers[idx % teachers.length]._id,
    students: students.map(s => s._id), // Everyone is enrolled everywhere for rich demo
    joinCode: Math.random().toString(36).substring(2, 8).toUpperCase()
  }));

  let { data: currCourses } = await supabase.from('courses').select('title');
  if (currCourses && currCourses.length > 0) {
    console.log('⚠️ Database already seeded. Skipping course/test generation.');
    return;
  }

  const { data: insertedCourses, error: cErr } = await supabase.from('courses').insert(enrichedCourses).select();
  if (cErr) return console.error('Course seed error:', cErr);

  // 3. Insert Tests (5 per course)
  const testsToInsert = [];
  insertedCourses.forEach((course) => {
    for (let i = 1; i <= 5; i++) {
        testsToInsert.push({
            title: `${course.subject} - Module ${i} Assessment`,
            course_id: course._id,
            teacher_id: course.teacher_id,
            lectureContent: `[Transcript Excerpt] Today we discuss fundamental structures of ${course.subject}. It's critical to understand the intersection of architecture choices and dataset variance...`,
            questionBank: dummyQuestions,
            questionsPerStudent: 5,
            difficulty: i > 3 ? 'hard' : 'medium',
            duration: 30,
            isPublished: true,
            createdAt: new Date(Date.now() - (10 - i) * 86400000).toISOString() // Staggered creation dates over last 10 days
        });
    }
  });

  const { data: insertedTests, error: tErr } = await supabase.from('tests').insert(testsToInsert).select();
  if (tErr) return console.error('Test seed error:', tErr);

  // 4. Insert Submissions
  console.log('📝 Generating student submissions...');
  const submissionsToInsert = [];
  
  insertedTests.forEach(test => {
    // 70% of students attempt each test
    const attemptedStudents = students.filter(() => Math.random() > 0.3);
    
    attemptedStudents.forEach(student => {
      const isGoodStudent = Math.random() > 0.5;
      const score = isGoodStudent ? Math.floor(Math.random() * 2) + 4 : Math.floor(Math.random() * 3) + 1; // Score out of 5
      const percentage = (score / 5) * 100;
      
      const answers = test.questionBank.map((q, idx) => ({
        questionId: String(idx),
        question: q.question,
        type: q.type,
        studentAnswer: (idx < score) ? q.correctAnswer : "Incorrect attempt...",
        correctAnswer: q.correctAnswer,
        isCorrect: (idx < score),
        points: (idx < score) ? 1 : 0
      }));

      const tabSwitches = isGoodStudent ? 0 : Math.floor(Math.random() * 5);
      const flagged = tabSwitches > 3;

      submissionsToInsert.push({
        test_id: test._id,
        student_id: student._id,
        course_id: test.course_id,
        assignedQuestions: test.questionBank,
        totalQuestions: 5,
        answers,
        score,
        percentage,
        timeTaken: Math.floor(Math.random() * 15) + 5, // 5 to 20 mins
        tabSwitches,
        flagged,
        flagReason: flagged ? `Suspicious behavior: ${tabSwitches} tab exits detected` : '',
        status: 'submitted',
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        submittedAt: new Date().toISOString()
      });
    });
  });

  // Supabase restricts large batch inserts (usually ~1000 limits), so chunk if needed, but we have ~30 tests * 8 students = 240, totally fine.
  const { error: sErr } = await supabase.from('submissions').insert(submissionsToInsert);
  if (sErr) return console.error('Submission seed error:', sErr);

  console.log('✅ Demo Environment successfully seeded!');
}

seed().catch(console.error);

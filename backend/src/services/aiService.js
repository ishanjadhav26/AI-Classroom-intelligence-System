const { GoogleGenAI } = require('@google/genai');

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const generateQuestions = async ({ lectureContent, numQuestions, difficulty }) => {
  const diffString = difficulty === 'mixed' ? 'easy, medium, and hard mix' : difficulty;
  
  const prompt = `You are an intelligent educational AI system designed to generate adaptive and unique assessments for students.

TASK:
Generate a structured question bank from the given lecture content and ensure high-quality, diverse, and non-repetitive questions.

INPUT:
Lecture Content:
${lectureContent}

Number of Questions:
${numQuestions}

Difficulty Level:
${diffString}

---

INSTRUCTIONS:

1. Analyze the lecture content and extract key concepts, definitions, formulas, and applications.

2. Generate a mix of:
   - Multiple Choice Questions (MCQs)
   - Conceptual Short Answer Questions

3. For MCQs:
   - Provide exactly 4 options
   - Ensure only one correct answer
   - Make distractors (wrong options) realistic

4. Ensure:
   - No duplicate or similar questions
   - Questions cover different parts of the lecture
   - Focus on understanding, not just memorization

5. Add variation:
   - Rephrase similar concepts differently
   - Use real-world examples where possible
   - Slightly modify numerical or contextual values if applicable

6. Maintain difficulty:
   - EASY → direct concept-based
   - MEDIUM → application-based
   - HARD → analytical / multi-step reasoning

---

OUTPUT FORMAT (STRICT JSON):

{
  "question_bank": [
    {
      "id": 1,
      "type": "mcq",
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "string",
      "concept": "topic name",
      "difficulty": "easy/medium/hard",
      "explanation": "brief reasoning"
    },
    {
      "id": 2,
      "type": "short",
      "question": "string",
      "options": [],
      "correct_answer": "string",
      "concept": "topic name",
      "difficulty": "easy/medium/hard",
      "explanation": "brief reasoning"
    }
  ]
}

---

IMPORTANT:
- Output ONLY valid JSON
- Do NOT include explanations outside JSON
- Ensure clean and structured data for direct database storage`;

  const response = await genAI.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  const text = response.text.trim();
  
  // Clean markdown code blocks if present
  const cleaned = text.replace(/^```json\n?/, '').replace(/^```\n?/, '').replace(/\n?```$/, '');
  
  const parsed = JSON.parse(cleaned);
  const rawQuestions = parsed.question_bank || parsed;
  
  // Map fields to our Mongoose schema
  const questions = rawQuestions.map(q => ({
    type: q.type === 'short' ? 'short_answer' : 'mcq',
    question: q.question,
    options: q.options || [],
    correctAnswer: q.correct_answer,
    explanation: q.explanation || '',
    difficulty: q.difficulty,
    topic: q.concept || ''
  }));
  
  return questions;
};

const generateQuestionVariation = async (originalQuestion) => {
  const prompt = `You are an AI that creates unique variations of questions.

Given the following question, generate a slightly modified version:
- Rephrase wording
- Change context/examples
- Keep same concept and difficulty

Original Question:
${typeof originalQuestion === 'string' ? originalQuestion : JSON.stringify(originalQuestion, null, 2)}

Return ONLY a valid JSON object representing the new question, using the exact same structure as the original question (e.g. type, question, options, correctAnswer, difficulty, topic). Do not return markdown, just the JSON.`;

  const response = await genAI.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  const text = response.text.trim();
  const cleaned = text.replace(/^```json\n?/, '').replace(/^```\n?/, '').replace(/\n?```$/, '');
  
  return JSON.parse(cleaned);
};

module.exports = { generateQuestions, generateQuestionVariation };

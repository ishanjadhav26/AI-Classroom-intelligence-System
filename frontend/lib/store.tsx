'use client';
import { createContext, useContext, useState, ReactNode } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface Question {
  id: number;
  type: 'mcq' | 'short';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface Test {
  id: string;
  code: string;
  title: string;
  subject: string;
  createdBy: string;
  questions: Question[];
  createdAt: Date;
  published: boolean;
}

export interface Submission {
  testId: string;
  testCode: string;
  studentName: string;
  answers: Record<number, string>;
  score: number;
  accuracy: number;
  timeTaken: number; // seconds
  submittedAt: Date;
}

// ─── 40 Static AIML Questions (Full Pool) ────────────────────────────────────
export const AIML_QUESTIONS_POOL: Question[] = [
  // ── MCQs 1–20 ─────────────────────────────────────────────────────────────
  {
    id: 1, type: 'mcq',
    question: 'Which algorithm builds an ensemble of decision trees using bootstrap sampling?',
    options: ['AdaBoost', 'Random Forest', 'Logistic Regression', 'SVM'],
    correctAnswer: 'Random Forest',
    explanation: 'Random Forest uses bootstrap aggregating (bagging) to build multiple trees.',
  },
  {
    id: 2, type: 'mcq',
    question: 'What does the "attention mechanism" in Transformers compute?',
    options: ['Gradient of the loss function', 'Weighted importance of all tokens relative to each other', 'Output probability via softmax', 'Positional embeddings for each word'],
    correctAnswer: 'Weighted importance of all tokens relative to each other',
    explanation: 'Self-attention scores how relevant each token is to every other token in the sequence.',
  },
  {
    id: 3, type: 'mcq',
    question: 'The vanishing gradient problem is most commonly associated with which network type?',
    options: ['Convolutional Neural Networks', 'Deep Recurrent Networks (RNNs)', 'Random Forests', 'K-Means Clustering'],
    correctAnswer: 'Deep Recurrent Networks (RNNs)',
    explanation: 'RNNs suffer from vanishing gradients when gradients shrink exponentially over long sequences.',
  },
  {
    id: 4, type: 'mcq',
    question: 'Which metric is most suitable for evaluating classification models with highly imbalanced classes?',
    options: ['Accuracy', 'Mean Squared Error', 'F1-Score', 'R² Score'],
    correctAnswer: 'F1-Score',
    explanation: 'F1-Score balances Precision and Recall, making it robust to class imbalance.',
  },
  {
    id: 5, type: 'mcq',
    question: 'In Reinforcement Learning, the Bellman Equation is used to compute:',
    options: ['The loss function gradient', 'Optimal batch normalization', 'Expected cumulative reward (Q-value) for a state-action pair', 'The learning rate schedule'],
    correctAnswer: 'Expected cumulative reward (Q-value) for a state-action pair',
    explanation: 'Bellman Equation expresses value recursively: V(s) = R + γ·max_a Q(s,a).',
  },
  {
    id: 6, type: 'mcq',
    question: 'Which activation function is preferred in hidden layers of deep networks to avoid vanishing gradient?',
    options: ['Sigmoid', 'Tanh', 'ReLU', 'Softmax'],
    correctAnswer: 'ReLU',
    explanation: 'ReLU does not saturate for positive inputs, avoiding the vanishing gradient problem.',
  },
  {
    id: 7, type: 'mcq',
    question: 'What is the primary purpose of Dropout regularization in neural networks?',
    options: ['To speed up training iterations', 'To prevent overfitting by randomly deactivating neurons during training', 'To increase model accuracy on training data', 'To normalize input features'],
    correctAnswer: 'To prevent overfitting by randomly deactivating neurons during training',
    explanation: 'Dropout forces the network to learn redundant representations, reducing over-reliance on specific neurons.',
  },
  {
    id: 8, type: 'mcq',
    question: 'Which optimization algorithm adapts learning rates using first and second moment estimates of gradients?',
    options: ['SGD with Momentum', 'RMSprop', 'Adam', 'Adagrad'],
    correctAnswer: 'Adam',
    explanation: 'Adam maintains per-parameter learning rates using m₁ (mean) and m₂ (variance) gradient moments.',
  },
  {
    id: 9, type: 'mcq',
    question: 'BERT achieves its language understanding via:',
    options: ['Autoregressive left-to-right modeling', 'Masked Language Modeling (MLM) and Next Sentence Prediction (NSP)', 'Contrastive self-supervised learning', 'Token-level reinforcement feedback'],
    correctAnswer: 'Masked Language Modeling (MLM) and Next Sentence Prediction (NSP)',
    explanation: 'BERT uses bidirectional context by masking random tokens and predicting them alongside NSP.',
  },
  {
    id: 10, type: 'mcq',
    question: 'In a CNN, what does a pooling layer primarily do?',
    options: ['Applies learned filters to detect edges', 'Reduces spatial dimensions while retaining important features', 'Normalizes activation outputs to zero mean', 'Applies dropout to convolutional filters'],
    correctAnswer: 'Reduces spatial dimensions while retaining important features',
    explanation: 'Pooling (e.g., MaxPool) down-samples feature maps, reducing computation and adding spatial invariance.',
  },
  {
    id: 11, type: 'mcq',
    question: 'Which concept best describes a Support Vector Machine (SVM)?',
    options: ['Probabilistic classifier using Bayes theorem', 'Maximum-margin hyperplane separator', 'Decision tree with pruning', 'Gradient boosted ensemble'],
    correctAnswer: 'Maximum-margin hyperplane separator',
    explanation: 'SVMs find the hyperplane that maximizes the margin between two classes.',
  },
  {
    id: 12, type: 'mcq',
    question: 'Which algorithm is specifically designed for dimensionality reduction by finding principal components?',
    options: ['K-Means', 'PCA', 'Naive Bayes', 'Gradient Boosting'],
    correctAnswer: 'PCA',
    explanation: 'Principal Component Analysis projects data onto orthogonal axes of maximum variance.',
  },
  {
    id: 13, type: 'mcq',
    question: 'In a GAN, what is the role of the discriminator?',
    options: ['Generate synthetic samples', 'Classify samples as real or fake', 'Compute the reconstruction loss', 'Encode latent features'],
    correctAnswer: 'Classify samples as real or fake',
    explanation: 'The discriminator provides training signal to the generator by distinguishing synthetic from real data.',
  },
  {
    id: 14, type: 'mcq',
    question: 'Which distance metric is used by default in K-Nearest Neighbors?',
    options: ['Cosine similarity', 'Manhattan distance', 'Euclidean distance', 'Chebyshev distance'],
    correctAnswer: 'Euclidean distance',
    explanation: 'KNN uses Euclidean distance by default, measuring straight-line distance between points.',
  },
  {
    id: 15, type: 'mcq',
    question: 'What does "batch normalization" do in a neural network?',
    options: ['Randomly drops neurons during training', 'Normalizes layer inputs to reduce internal covariate shift', 'Increases the learning rate adaptively', 'Clips gradient values to prevent explosion'],
    correctAnswer: 'Normalizes layer inputs to reduce internal covariate shift',
    explanation: 'Batch normalization standardizes activations across mini-batches, accelerating convergence.',
  },
  {
    id: 16, type: 'mcq',
    question: 'Which type of learning is used when labeled data is scarce and unlabeled data is abundant?',
    options: ['Supervised Learning', 'Reinforcement Learning', 'Semi-supervised Learning', 'Transfer Learning'],
    correctAnswer: 'Semi-supervised Learning',
    explanation: 'Semi-supervised learning leverages unlabeled data alongside a small labeled dataset.',
  },
  {
    id: 17, type: 'mcq',
    question: 'What problem does LSTM solve compared to vanilla RNNs?',
    options: ['Overfitting on sequential data', 'Slow convergence in deep networks', 'Long-term dependency and vanishing gradient', 'Inability to process variable-length inputs'],
    correctAnswer: 'Long-term dependency and vanishing gradient',
    explanation: 'LSTM cell gates (input, forget, output) allow information to persist over long sequences.',
  },
  {
    id: 18, type: 'mcq',
    question: 'Which of the following is NOT a type of neural network pooling?',
    options: ['Max Pooling', 'Average Pooling', 'Global Pooling', 'Sigmoid Pooling'],
    correctAnswer: 'Sigmoid Pooling',
    explanation: 'Sigmoid Pooling does not exist; common types are Max, Average, and Global pooling.',
  },
  {
    id: 19, type: 'mcq',
    question: 'What is a knowledge graph primarily used for in AI?',
    options: ['Training deep learning models', 'Representing interconnected entities and their semantic relationships', 'Optimizing gradient descent', 'Data augmentation for image models'],
    correctAnswer: 'Representing interconnected entities and their semantic relationships',
    explanation: 'Knowledge graphs model real-world facts as triples: (subject, predicate, object).',
  },
  {
    id: 20, type: 'mcq',
    question: 'Which algorithm is used in Alpha search strategies and game-playing AI?',
    options: ['A* Search', 'Minimax with Alpha-Beta Pruning', 'Dijkstra\'s Algorithm', 'Gradient Descent'],
    correctAnswer: 'Minimax with Alpha-Beta Pruning',
    explanation: 'Alpha-Beta Pruning eliminates branches in the game tree that cannot influence the final decision.',
  },
  // ── MCQs 21–30 ────────────────────────────────────────────────────────────
  {
    id: 21, type: 'mcq',
    question: 'Which component of a Transformer architecture gives the model knowledge of word positions?',
    options: ['Multi-head attention', 'Feed-forward layer', 'Positional encoding', 'Layer normalization'],
    correctAnswer: 'Positional encoding',
    explanation: 'Positional encoding adds position-specific signals so the model understands token order.',
  },
  {
    id: 22, type: 'mcq',
    question: 'What does the "elbow method" help determine when using K-Means?',
    options: ['The learning rate', 'The optimal number of clusters (K)', 'The kernel function for SVM', 'The depth of a decision tree'],
    correctAnswer: 'The optimal number of clusters (K)',
    explanation: 'The elbow method plots inertia vs K; the "elbow" point indicates the optimal K.',
  },
  {
    id: 23, type: 'mcq',
    question: 'L1 regularization differs from L2 regularization in that L1:',
    options: ['Penalizes the square of weights', 'Often produces sparse (zero) weights', 'Always converges faster', 'Only works with linear models'],
    correctAnswer: 'Often produces sparse (zero) weights',
    explanation: 'L1 (Lasso) can drive weights to exactly zero, enabling feature selection.',
  },
  {
    id: 24, type: 'mcq',
    question: 'In Natural Language Processing, what does TF-IDF measure?',
    options: ['Topic frequency in a document set', 'Importance of a word relative to a document and corpus', 'Syntactic similarity between two sentences', 'Embedding distance in vector space'],
    correctAnswer: 'Importance of a word relative to a document and corpus',
    explanation: 'TF-IDF (Term Frequency–Inverse Document Frequency) highlights words unique to a document.',
  },
  {
    id: 25, type: 'mcq',
    question: 'Which of the following is a self-supervised learning model?',
    options: ['ResNet', 'GPT (Generative Pre-trained Transformer)', 'Random Forest', 'SVM'],
    correctAnswer: 'GPT (Generative Pre-trained Transformer)',
    explanation: 'GPT is pre-trained using next-token prediction, a self-supervised objective requiring no labels.',
  },
  {
    id: 26, type: 'mcq',
    question: 'A confusion matrix for binary classification has TP=80, FP=10, FN=20, TN=90. What is Precision?',
    options: ['80%', '88.9%', '80%', '91%'],
    correctAnswer: '88.9%',
    explanation: 'Precision = TP / (TP + FP) = 80 / (80+10) = 88.9%.',
  },
  {
    id: 27, type: 'mcq',
    question: 'Which search algorithm guarantees the optimal solution if the heuristic is admissible?',
    options: ['Greedy Best-First Search', 'Depth-First Search', 'A* Search', 'Hill Climbing'],
    correctAnswer: 'A* Search',
    explanation: 'A* is complete and optimal when the heuristic h(n) never overestimates the true cost.',
  },
  {
    id: 28, type: 'mcq',
    question: 'Gradient Boosting builds models sequentially. Each new model:',
    options: ['Trains on a random subset of features', 'Corrects errors of the previous ensemble', 'Independently maximizes accuracy', 'Uses a fixed learning rate of 0.01'],
    correctAnswer: 'Corrects errors of the previous ensemble',
    explanation: 'Each model in gradient boosting fits the residuals (pseudo-residuals) of the previous one.',
  },
  {
    id: 29, type: 'mcq',
    question: 'Which deep learning framework is developed by Facebook (Meta) AI Research?',
    options: ['TensorFlow', 'Keras', 'PyTorch', 'MXNet'],
    correctAnswer: 'PyTorch',
    explanation: 'PyTorch was developed by Facebook AI Research and is widely used in research.',
  },
  {
    id: 30, type: 'mcq',
    question: 'Word2Vec generates word embeddings using which two architectures?',
    options: ['Encoder-Decoder and Attention', 'CBOW and Skip-Gram', 'Bag-of-Words and TF-IDF', 'LSTM and GRU'],
    correctAnswer: 'CBOW and Skip-Gram',
    explanation: 'CBOW predicts a word from its context; Skip-Gram predicts context from a word.',
  },
  // ── Short Answers 31–40 ───────────────────────────────────────────────────
  {
    id: 31, type: 'short',
    question: 'What is "Transfer Learning" and why is it valuable in deep learning?',
    correctAnswer: 'Transfer Learning reuses knowledge from a model pre-trained on a large dataset for a new related task, reducing training time and data requirements significantly.',
  },
  {
    id: 32, type: 'short',
    question: 'Explain what "overfitting" means and how regularization helps prevent it.',
    correctAnswer: 'Overfitting occurs when a model memorizes training data noise instead of generalizing; regularization (L1/L2/Dropout) penalizes model complexity to improve generalization.',
  },
  {
    id: 33, type: 'short',
    question: 'What is the difference between Supervised and Unsupervised Learning?',
    correctAnswer: 'Supervised Learning trains on labeled input-output pairs to learn a prediction function; Unsupervised Learning discovers hidden patterns in unlabeled data.',
  },
  {
    id: 34, type: 'short',
    question: 'Describe what a Generative Adversarial Network (GAN) consists of and how it trains.',
    correctAnswer: 'A GAN has a Generator that creates synthetic data and a Discriminator that classifies real vs fake; they train adversarially until the Generator fools the Discriminator consistently.',
  },
  {
    id: 35, type: 'short',
    question: 'What is the role of an Embedding Layer in Natural Language Processing models?',
    correctAnswer: 'An embedding layer maps discrete tokens to dense continuous vectors that capture semantic relationships, enabling mathematical operations on language.',
  },
  {
    id: 36, type: 'short',
    question: 'What is reinforcement learning and name one real-world application?',
    correctAnswer: 'Reinforcement Learning trains an agent to maximize cumulative reward through trial-and-error interactions with an environment. Example: AlphaGo defeating world champions in Go.',
  },
  {
    id: 37, type: 'short',
    question: 'Why is the softmax function used in the output layer of multi-class classifiers?',
    correctAnswer: 'Softmax converts raw logits into a probability distribution over all classes that sums to 1, enabling selection of the most likely class.',
  },
  {
    id: 38, type: 'short',
    question: 'Explain what cross-entropy loss measures in classification tasks.',
    correctAnswer: 'Cross-entropy loss measures the difference between predicted probability distribution and the true label distribution; lower values mean more confident correct predictions.',
  },
  {
    id: 39, type: 'short',
    question: 'What is an intelligent agent in AI and what are its two core properties?',
    correctAnswer: 'An intelligent agent perceives its environment through sensors and acts on it through actuators. Its core properties are rationality (choosing optimal actions) and autonomy (operating without constant human input).',
  },
  {
    id: 40, type: 'short',
    question: 'What is the Bias-Variance tradeoff in machine learning?',
    correctAnswer: 'Bias is error from overly simple models (underfitting); variance is error from overly complex models (overfitting). The tradeoff seeks a balance that minimizes total generalization error.',
  },
];

// Export first 15 for backward compatibility (demo test seed)
export const AIML_QUESTIONS = AIML_QUESTIONS_POOL.slice(0, 15);

// ─── Shuffle utility → picks n random unique items from the pool ──────────────
export function shuffleAndPick(pool: Question[], n: number): Question[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n).map((q, idx) => ({ ...q, id: idx + 1 }));
}

// ─── Global Store ─────────────────────────────────────────────────────────────
interface StoreContextType {
  tests: Test[];
  submissions: Submission[];
  addTest: (test: Test) => void;
  addSubmission: (sub: Submission) => void;
  getTestByCode: (code: string) => Test | undefined;
}

const StoreContext = createContext<StoreContextType>({} as StoreContextType);

// Seed one demo test so students always have something to join
const DEMO_TEST: Test = {
  id: 'demo-001',
  code: 'AI1234',
  title: 'Foundations of Artificial Intelligence',
  subject: 'Artificial Intelligence & Machine Learning',
  createdBy: 'Dr. Aarav Patel',
  questions: AIML_QUESTIONS,
  createdAt: new Date(),
  published: true,
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [tests, setTests] = useState<Test[]>([DEMO_TEST]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const addTest = (test: Test) => setTests(prev => [...prev, test]);
  const addSubmission = (sub: Submission) => setSubmissions(prev => [...prev, sub]);
  const getTestByCode = (code: string) =>
    tests.find(t => t.code.toUpperCase() === code.toUpperCase());

  return (
    <StoreContext.Provider value={{ tests, submissions, addTest, addSubmission, getTestByCode }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);

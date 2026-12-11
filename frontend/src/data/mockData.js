export const DOMAINS = [
  { id: 'AI / ML Engineer', title: 'AI / ML Engineer', subtitle: 'Python, ML, NLP, MLOps' },
  { id: 'Data Scientist', title: 'Data Scientist', subtitle: 'Stats, SQL, Modeling, XAI' },
  { id: 'Full-Stack Developer', title: 'Full-Stack Developer', subtitle: 'React, APIs, DBs, Cloud' },
  { id: 'Data Analyst', title: 'Data Analyst', subtitle: 'SQL, Python, BI, Metrics' },
]

export const LEVELS = ['Complete Beginner (0)', 'Some Basics', 'Intermediate']

export const MOODS = [
  { id: 'Focused', label: 'Focused' },
  { id: 'Stressed', label: 'Stressed' },
  { id: 'Exhausted', label: 'Exhausted' },
  { id: 'Career_Confused', label: 'Career Confused' },
]

export const ROADMAP_MODULES = [
  {
    id: 1,
    title: '1. Python & Data Foundations',
    meta: 'Verified Notes • 18/18 Topics',
    status: 'completed',
  },
  {
    id: 2,
    title: '2. Supervised ML & Decision Trees',
    meta: 'Active Module • 9/14 Topics Covered',
    status: 'active',
  },
  {
    id: 3,
    title: '3. NLP & Transformer Fine-Tuning',
    meta: 'Unlocks at 75% Mastery',
    status: 'locked',
  },
  {
    id: 4,
    title: '4. End-to-End Capstone & Deployment',
    meta: 'Final Resume Project',
    status: 'locked',
  },
]

export const BUILTIN_NOTES = [
  {
    section: '§3.1 Gini Impurity & Splits',
    text: 'Decision trees split nodes to maximize purity. A Gini Impurity of 0.0 means the node is 100% pure (all samples belong to one class).',
  },
  {
    section: '§3.2 Tree Depth & Overfitting',
    text: 'Setting max_depth=None lets a tree grow until leaves are pure, memorizing training noise (high variance / overfitting).',
  },
  {
    section: '§3.3 Pruning & Ensembles',
    text: 'Pre-pruning (limiting min_samples_split) or bagging multiple trees (Random Forest) reduces variance without hurting bias.',
  },
]

export const INITIAL_UPLOADED_NOTES = [
  {
    section: 'Uploaded: ML_Unit3_Notes.pdf (p. 4)',
    text: '"Remember for viva: Decision Trees do NOT require feature scaling (StandardScaler) because splits only depend on threshold comparisons!"',
  },
  {
    section: 'Uploaded: ML_Unit3_Notes.pdf (p. 5)',
    text: '"If Train Acc = 99% and Test Acc = 58%, always check max_depth and min_samples_leaf first."',
  },
]

export const PUZZLES = [
  {
    id: 'q1',
    type: 'SPOT THE MISTAKE • 1 / 4',
    prompt:
      'A student sets max_depth=None on a Decision Tree with 200 noisy rows and gets 99% train accuracy but 54% test accuracy. What went wrong?',
    options: [
      'Underfitting due to shallow tree depth',
      'Overfitting by memorizing training noise',
      'Missing feature scaling (StandardScaler)',
      'Learning rate is too high',
    ],
    correct: 1,
    citation:
      'Source: Built-in Note §3.2 — Unconstrained max_depth memorizes noise, causing high variance (overfitting).',
  },
  {
    id: 'q2',
    type: 'CONCEPT MATCH • 2 / 4',
    prompt:
      'Which Gini Impurity value represents a 100% pure leaf node where every sample belongs to the same class?',
    options: ['1.0', '0.5', '0.0', '-1.0'],
    correct: 2,
    citation: 'Source: Built-in Note §3.1 — Gini Impurity of 0.0 means the node is 100% pure.',
  },
  {
    id: 'q3',
    type: 'RAPID VIVA CHECK • 3 / 4',
    prompt: 'True or False: Decision Trees require StandardScaler / MinMaxScaler before training.',
    options: [
      'True — trees use Euclidean distance',
      'False — splits only compare single-feature thresholds',
    ],
    correct: 1,
    citation:
      'Source: Uploaded ML_Unit3_Notes.pdf (p. 4) — Decision Trees do NOT require feature scaling.',
  },
  {
    id: 'q4',
    type: 'SCENARIO PUZZLE • 4 / 4',
    prompt:
      'Your single Decision Tree has high variance. Which ensemble technique averages multiple trees on bootstrapped samples to reduce variance?',
    options: ['K-Means Clustering', 'Random Forest (Bagging)', 'Linear Regression', 'PCA'],
    correct: 1,
    citation: 'Source: Built-in Note §3.3 — Random Forest bags multiple trees to reduce variance.',
  },
]

export const VERIFIED_SKILLS = [
  { name: 'Python & Data Structures', pct: 92 },
  { name: 'Supervised Machine Learning', pct: 84 },
  { name: 'NLP & Transformer Models', pct: 71 },
  { name: 'Model Evaluation & MLOps', pct: 65 },
]

export const COMPLETED_PROJECTS = [
  {
    title: 'Customer Churn Predictor (XGBoost + SHAP)',
    meta: 'ROC-AUC: 0.87 • Verified Code & Evaluation',
  },
  {
    title: 'Student Sentiment Classifier (DistilBERT)',
    meta: 'Macro-F1: 0.86 • FastAPI Endpoint',
  },
]

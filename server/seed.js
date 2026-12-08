// Usage: npm run seed   — adds sample questions if the question bank is empty.
require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('./models/Question');

const q = (text, options, correctAnswer) => ({ text, options, correctAnswer, subject: 'Web basics' });
const questions = [
  q('Which HTML tag is used to link an external JavaScript file?', ['<link>', '<script>', '<style>', '<src>'], 1),
  q('Which CSS property changes the text colour of an element?', ['font-color', 'text-style', 'color', 'foreground'], 2),
  q('What does JSON stand for?', ['JavaScript Object Notation', 'Java Standard Object Naming', 'JavaScript Online Network', 'Joined Script Object Node'], 0),
  q('Which HTTP method is normally used to create a new resource?', ['GET', 'POST', 'DELETE', 'HEAD'], 1),
  q('In React, which hook is used to hold local component state?', ['useEffect', 'useRef', 'useState', 'useMemo'], 2),
  q('Which of these is a NoSQL database?', ['PostgreSQL', 'MySQL', 'SQLite', 'MongoDB'], 3),
  q('What does the "E" in MERN stand for?', ['Ember', 'Express', 'Elixir', 'Electron'], 1),
  q('Which status code means "Not Found"?', ['200', '301', '404', '500'], 2),
  q('What does npm stand for?', ['Node Package Manager', 'New Project Maker', 'Network Program Module', 'Node Process Monitor'], 0),
  q('Which keyword declares a block-scoped variable that cannot be reassigned?', ['var', 'let', 'const', 'static'], 2),
  q('What does CSS stand for?', ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Syntax', 'Colorful Style Sheets'], 1),
  q('Which Express function registers middleware for all routes?', ['app.use()', 'app.route()', 'app.listen()', 'app.all.get()'], 0),
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if ((await Question.countDocuments()) === 0) {
    await Question.insertMany(questions);
    console.log(`Inserted ${questions.length} questions`);
  } else {
    console.log('Questions already exist, skipping');
  }
  await mongoose.disconnect();
})();

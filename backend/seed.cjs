const mongoose = require('mongoose');
const { hash } = require('bcryptjs');

async function addIfMissing(collection, match, data) {
  const now = new Date();
  await mongoose.connection.collection(collection).updateOne(
    match,
    { $setOnInsert: { ...data, createdAt: now, updatedAt: now } },
    { upsert: true },
  );
}

async function addUser(name, email, password, role) {
  const passwordHash = await hash(password, 10);
  await addIfMissing('users', { email }, { name, passwordHash, role });
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);

  await addUser('Demo Learner', 'learner@example.com', 'DemoPass123', 'learner');
  if (process.env.ADMIN_PASSWORD) {
    await addUser('Demo Admin', 'admin@example.com', process.env.ADMIN_PASSWORD, 'admin');
  }

  const lessons = [
    ['My first web page', 'The h1 tag makes a big heading.', 'Write an h1 heading.'],
    ['Paragraphs', 'The p tag writes a paragraph.', 'Write a paragraph about your community.'],
    ['Links', 'The a tag makes a link. Its href says where it goes.', 'Write a link to a website.'],
  ];
  for (const [title, content, task] of lessons) {
    await addIfMissing('lessons', { title }, { topic: 'html', content, task });
  }

  console.log('Seed finished');
  await mongoose.disconnect();
}

main();
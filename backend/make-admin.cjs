const mongoose = require('mongoose');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  const result = await mongoose.connection
    .collection('users')
    .updateOne({ email: 'admin@example.com' }, { $set: { role: 'admin' } });
  console.log('Accounts found:', result.matchedCount);
  await mongoose.disconnect();
}

main();
require('dotenv').config();
const mongoose = require('mongoose');
const Recipe = require('./models/recipeModel');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI;

async function main() {
  if (!MONGO_URI) {
    console.error(" ERROR: MONGO_URI missing in .env");
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  console.log(' Connected to MongoDB:', MONGO_URI);

  const filePath = path.join(__dirname, 'recipes.json');
  if (!fs.existsSync(filePath)) {
    console.error(' recipes.json not found at:', filePath);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);

  const entries = Array.isArray(data) ? data : Object.values(data);

  function toNumberOrNull(v) {
    const n = Number(v);
    return isNaN(n) ? null : n;
  }

  const docs = entries.map(item => ({
    cuisine: item.cuisine || null,
    title: item.title || null,
    rating: toNumberOrNull(item.rating),
    prep_time: toNumberOrNull(item.prep_time),
    cook_time: toNumberOrNull(item.cook_time),
    total_time: toNumberOrNull(item.total_time),
    description: item.description || null,
    nutrients: item.nutrients || null,
    serves: item.serves || null
  }));

  await Recipe.deleteMany({});
  await Recipe.insertMany(docs);

  console.log(' Seed complete.');
  process.exit(0);
}

main().catch(err => {
  console.error(' SEED ERROR:', err);
  process.exit(1);
});

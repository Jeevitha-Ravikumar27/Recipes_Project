require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const recipesRouter = require('./routes/recipeRoutes');

const app = express();
app.use(cors());
app.use(bodyParser.json());


const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error(" ERROR: MONGO_URI missing in .env");
  process.exit(1);
}

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('MongoDB connected:', MONGO_URI))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/recipes', recipesRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port', PORT));

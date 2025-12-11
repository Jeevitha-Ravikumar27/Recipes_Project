const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema({
  cuisine: { type: String },
  title: { type: String, index: true },
  rating: { type: Number, index: true, default: null },
  prep_time: { type: Number, default: null },
  cook_time: { type: Number, default: null },
  total_time: { type: Number, default: null },
  description: { type: String },
  nutrients: { type: mongoose.Schema.Types.Mixed }, 
  serves: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Recipe', RecipeSchema);

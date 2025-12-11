const express = require('express');
const router = express.Router();
const Recipe= require("../models/recipeModel");
router.get('/', async (req, res)=>{
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;
        const total = await Recipe.countDocuments();
            const data = await Recipe.find()
              .sort({ rating: -1 })
              .skip(skip)
              .limit(limit)
              .lean();
            res.json({ page, limit, total, data });
          } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
          }
        });

        router.get('/search', async (req, res) => {
  try {
    const q = {};

    // helper to decode if client encoded the operator characters
    const decode = s => (typeof s === 'string' ? decodeURIComponent(s) : s);

    if (req.query.title) q.title = new RegExp(req.query.title, 'i');

    // 2) cuisine (exact)
    if (req.query.cuisine) q.cuisine = req.query.cuisine;

    // 3) rating (supports >=, <=, >, <, =)
    if (req.query.rating) {
      const ratingStr = decode(req.query.rating);
      const m = ratingStr.match(/(<=|>=|=|<|>)(\d+(?:\.\d+)?)/);
      if (m) {
        const op = m[1], val = parseFloat(m[2]);
        q.rating =
          op === '>=' ? { $gte: val } :
          op === '<=' ? { $lte: val } :
          op === '>'  ? { $gt:  val } :
          op === '<'  ? { $lt:  val } :
                        val;
      } else {
        // if user passed a plain number
        q.rating = parseFloat(ratingStr) || null;
      }
    }

    // 4) total_time (supports >=, <=, >, <, =)
    if (req.query.total_time) {
      const t = decode(req.query.total_time);
      const m = t.match(/(<=|>=|=|<|>)(\d+)/);
      if (m) {
        const op = m[1], val = parseInt(m[2], 10);
        q.total_time =
          op === '>=' ? { $gte: val } :
          op === '<=' ? { $lte: val } :
          op === '>'  ? { $gt:  val } :
          op === '<'  ? { $lt:  val } :
                        val;
      } else {
        q.total_time = parseInt(t, 10) || null;
      }
    }

    // DEBUG: log the parsed query so you can inspect in server console
    console.log('Parsed filters (q):', JSON.stringify(q), 'raw req.query:', req.query);

    // 5) Calories handling (string like "562 kcal")
    if (req.query.calories) {
      const caloriesStr = decode(req.query.calories);
      const m = caloriesStr.match(/(<=|>=|=|<|>)(\d+)/);
      if (m) {
        const op = m[1], val = parseInt(m[2], 10);

        const aggOp =
          op === '>=' ? { $gte: val } :
          op === '<=' ? { $lte: val } :
          op === '>'  ? { $gt:  val } :
          op === '<'  ? { $lt:  val } :
                        val;

        const matchStage = { ...q }; // shallow copy q filters
        // Add calories_num condition to matchStage
        matchStage.calories_num = aggOp;

        
        const pipeline = [
          {
            $addFields: {
              calories_num: {
                $toDouble: {
                  $trim: {
                    input: {
                      $arrayElemAt: [
                        { $split: [{ $ifNull: ['$nutrients.calories', '0'] }, ' '] },
                        0
                      ]
                    }
                  }
                }
              }
            }
          },
          { $match: matchStage },
          { $project: { calories_num: 0 } }
        ];

        const resp = await Recipe.aggregate(pipeline).allowDiskUse(true);
        return res.json({ data: resp });
      }
    }

    
    const data = await Recipe.find(q).limit(200).lean();
    return res.json({ data });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


        
        module.exports = router;
        
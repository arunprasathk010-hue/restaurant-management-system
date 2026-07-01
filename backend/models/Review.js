import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  photos: [{ type: String }]
}, {
  timestamps: true
});

// Post-save hook to recalculate rating in Food
reviewSchema.post('save', async function() {
  const Food = mongoose.model('Food');
  const Review = mongoose.model('Review');
  
  const stats = await Review.aggregate([
    { $match: { food: this.food } },
    { $group: { _id: '$food', rating: { $avg: '$rating' }, numReviews: { $sum: 1 } } }
  ]);
  
  if (stats.length > 0) {
    await Food.findByIdAndUpdate(this.food, {
      rating: Math.round(stats[0].rating * 10) / 10,
      numReviews: stats[0].numReviews
    });
  }
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;

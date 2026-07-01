import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, index: true },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0 },
  preparationTime: { type: Number, required: true, default: 15 }, // in minutes
  availability: { type: Boolean, default: true, index: true },
  image: { type: String, required: true },
  isVeg: { type: Boolean, default: true }
}, {
  timestamps: true
});

const Food = mongoose.model('Food', foodSchema);
export default Food;

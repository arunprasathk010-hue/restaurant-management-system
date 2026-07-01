import Review from '../models/Review.js';
import Order from '../models/Order.js';

// @desc    Add review for a food item
// @route   POST /api/reviews
// @access  Private
export const addReview = async (req, res) => {
  const { foodId, rating, comment, photos } = req.body;

  try {
    // Authenticity check: Verify user ordered this item before
    const hasOrdered = await Order.findOne({
      customer: req.user._id,
      status: 'delivered',
      'items.food': foodId
    });

    if (!hasOrdered) {
      return res.status(400).json({
        message: 'You can only review items you have successfully ordered and had delivered.'
      });
    }

    // Check if review already exists
    const alreadyReviewed = await Review.findOne({
      customer: req.user._id,
      food: foodId
    });

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this food item.' });
    }

    const review = new Review({
      customer: req.user._id,
      food: foodId,
      rating: Number(rating),
      comment,
      photos: photos || []
    });

    const savedReview = await review.save();
    res.status(201).json(savedReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a food item
// @route   GET /api/reviews/food/:foodId
// @access  Public
export const getFoodReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ food: req.params.foodId })
      .sort({ createdAt: -1 })
      .populate('customer', 'name avatar');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

import Food from '../models/Food.js';
import { uploadImageToCloud } from '../config/cloudinary.js';

// @desc    Get all foods with search, category, filter & pagination
// @route   GET /api/foods
// @access  Public
export const getFoods = async (req, res) => {
  try {
    const { keyword, category, isVeg, minPrice, maxPrice, rating, sortBy } = req.query;

    let query = {};

    // Keyword Search
    if (keyword) {
      query.name = { $regex: keyword, $options: 'i' };
    }

    // Category Filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Veg/Non-Veg Filter
    if (isVeg !== undefined && isVeg !== '') {
      query.isVeg = isVeg === 'true';
    }

    // Price Range Filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Rating Filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // Sort order definition
    let sortOptions = {};
    if (sortBy === 'price_asc') {
      sortOptions.price = 1;
    } else if (sortBy === 'price_desc') {
      sortOptions.price = -1;
    } else if (sortBy === 'rating') {
      sortOptions.rating = -1;
    } else if (sortBy === 'prep_time') {
      sortOptions.preparationTime = 1;
    } else {
      sortOptions.createdAt = -1; // Default: newest first
    }

    const foods = await Food.find(query).sort(sortOptions);
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single food item details
// @route   GET /api/foods/:id
// @access  Public
export const getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (food) {
      res.json(food);
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new food item (Admin)
// @route   POST /api/foods
// @access  Private/Admin
export const createFood = async (req, res) => {
  try {
    const { name, description, price, category, preparationTime, isVeg, availability } = req.body;
    
    let imageUrl = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600';

    if (req.file) {
      imageUrl = await uploadImageToCloud(req.file.buffer, 'rms_foods');
    } else if (req.body.image) {
      imageUrl = req.body.image;
    }

    const food = new Food({
      name,
      description,
      price: Number(price),
      category,
      preparationTime: Number(preparationTime),
      isVeg: isVeg === 'true' || isVeg === true,
      availability: availability === 'true' || availability === true || availability === undefined,
      image: imageUrl
    });

    const createdFood = await food.save();
    res.status(201).json(createdFood);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a food item (Admin)
// @route   PUT /api/foods/:id
// @access  Private/Admin
export const updateFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      food.name = req.body.name || food.name;
      food.description = req.body.description || food.description;
      food.price = req.body.price !== undefined ? Number(req.body.price) : food.price;
      food.category = req.body.category || food.category;
      food.preparationTime = req.body.preparationTime !== undefined ? Number(req.body.preparationTime) : food.preparationTime;
      food.isVeg = req.body.isVeg !== undefined ? (req.body.isVeg === 'true' || req.body.isVeg === true) : food.isVeg;
      food.availability = req.body.availability !== undefined ? (req.body.availability === 'true' || req.body.availability === true) : food.availability;

      if (req.file) {
        food.image = await uploadImageToCloud(req.file.buffer, 'rms_foods');
      } else if (req.body.image) {
        food.image = req.body.image;
      }

      const updatedFood = await food.save();
      res.json(updatedFood);
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a food item (Admin)
// @route   DELETE /api/foods/:id
// @access  Private/Admin
export const deleteFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (food) {
      await Food.deleteOne({ _id: req.params.id });
      res.json({ message: 'Food item deleted successfully' });
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

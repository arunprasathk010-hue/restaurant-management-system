import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { addItem, setTableNumber, setOrderType } from '../store/slices/cartSlice.js';
import { Search, SlidersHorizontal, Plus, Star, Sparkles, Leaf } from 'lucide-react';
import menuData from '../data/menuData.js';

const glassPanel = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const Menu = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cartItems = useSelector((state) => state.cart.items);

  // Auto-handle QR deep-link: /menu?table=X
  useEffect(() => {
    const tableParam = searchParams.get('table');
    if (tableParam) {
      const tableNum = Number(tableParam);
      if (tableNum >= 1 && tableNum <= 10) {
        dispatch(setTableNumber(tableNum));
        dispatch(setOrderType('dine_in'));
        // Clean the URL without reloading
        navigate('/menu', { replace: true });
      }
    }
  }, []);

  const [foods] = useState(menuData);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isVegOnly, setIsVegOnly] = useState(false);
  const [priceLimit, setPriceLimit] = useState(1000);
  const [ratingFilter, setRatingFilter] = useState(0);

  const categories = [
    'All', 'Starters', 'Soups', 'Salads', 'Pasta & Noodles', 'Pizza',
    'Main Course (Veg)', 'Main Course (Non-Veg)', 'Rice & Biryani', 'Breads',
    'Asian Cuisine', 'Seafood', 'Grills & Steaks', 'Desserts', 'Beverages', 'Bar Menu',
  ];

  const filteredFoods = foods.filter(food => {
    const matchSearch =
      food.name.toLowerCase().includes(search.toLowerCase()) ||
      food.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || food.category === selectedCategory;
    const matchVeg = !isVegOnly || food.isVeg === true;
    const matchPrice = food.price <= priceLimit;
    const matchRating = food.rating >= ratingFilter;
    return matchSearch && matchCategory && matchVeg && matchPrice && matchRating;
  });

  const getAIRecommendations = () => {
    if (foods.length === 0) return [];
    const cartCategories = cartItems.map(item => {
      const original = foods.find(f => f._id === item.food);
      return original ? original.category : '';
    });
    let recs = [];
    if (cartItems.length === 0) {
      recs = [...foods].sort((a, b) => b.rating - a.rating).slice(0, 3);
    } else {
      if (cartCategories.some(c => ['Pizza', 'Pasta & Noodles', 'Grills & Steaks', 'Seafood'].includes(c))) {
        recs = foods.filter(f => f.category === 'Beverages' || f.category === 'Bar Menu').slice(0, 3);
      }
      if (!recs.length && cartCategories.some(c => ['Rice & Biryani', 'Main Course (Veg)', 'Main Course (Non-Veg)'].includes(c))) {
        recs = foods.filter(f => f.category === 'Breads' || f.category === 'Soups').slice(0, 3);
      }
      if (!recs.length) recs = foods.filter(f => f.category === 'Desserts').slice(0, 3);
    }
    return recs.filter(r => !cartItems.some(c => c.food === r._id));
  };

  const aiRecs = getAIRecommendations();

  const inputBase = {
    width: '100%',
    background: 'rgba(255,255,255,0.55)',
    border: '1px solid rgba(150,143,131,0.28)',
    borderRadius: '12px',
    padding: '11px 14px 11px 40px',
    color: '#1F1F1F',
    fontSize: '0.8125rem',
    fontFamily: 'inherit',
    outline: 'none',
  };

  return (
    <div
      className="min-h-screen pt-24 pb-16 px-6 md:px-12 relative"
      style={{ background: '#E8E5DF' }}
    >
      {/* Ambient blob */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{
          position: 'absolute', width: '500px', height: '500px',
          background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)',
          top: '-100px', right: '-80px', borderRadius: '50%', filter: 'blur(60px)',
        }} />
      </div>

      {/* Page Header */}
      <div className="mb-10 max-w-7xl mx-auto relative z-10">
        <span
          className="text-xs font-bold uppercase tracking-[0.20em] mb-3 block"
          style={{ color: '#6B6560' }}
        >
          Gourmet Selection
        </span>
        <h1
          className="font-black mb-2"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', color: '#1F1F1F', letterSpacing: '-0.04em' }}
        >
          Our Menu
        </h1>
        <p className="text-base" style={{ color: '#4A4A4A' }}>
          Premium ingredients, expertly crafted for a remarkable dining experience.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-7 relative z-10">

        {/* LEFT: Filters */}
        <div className="lg:col-span-3 space-y-4 h-fit">
          <div className="rounded-2xl p-5" style={glassPanel}>
            <div
              className="flex items-center gap-2 pb-4 mb-4"
              style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}
            >
              <SlidersHorizontal className="w-4 h-4" style={{ color: '#1F1F1F' }} />
              <h3
                className="font-bold text-sm uppercase tracking-[0.12em]"
                style={{ color: '#1F1F1F' }}
              >
                Filters
              </h3>
            </div>

            {/* Search */}
            <div className="mb-5">
              <label
                className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-2"
                style={{ color: '#6B6560' }}
              >
                Search Dish
              </label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: '#6B6560' }}
                />
                <input
                  type="text"
                  placeholder="Pasta, sushi, biryani..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={inputBase}
                />
              </div>
            </div>

            {/* Veg Toggle */}
            <div
              className="flex items-center justify-between p-3.5 rounded-xl mb-5"
              style={{ background: 'rgba(255,255,255,0.40)', border: '1px solid rgba(150,143,131,0.18)' }}
            >
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4" style={{ color: '#3D5A30' }} />
                <span className="text-sm font-semibold" style={{ color: '#1F1F1F' }}>Veg Only</span>
              </div>
              <button
                onClick={() => setIsVegOnly(!isVegOnly)}
                className="w-11 h-6 rounded-full p-0.5 transition-colors duration-300"
                style={{ background: isVegOnly ? '#1F1F1F' : 'rgba(150,143,131,0.30)' }}
              >
                <div
                  className="w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300"
                  style={{ transform: isVegOnly ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </button>
            </div>

            {/* Price Range */}
            <div className="mb-5">
              <div className="flex justify-between items-center mb-2">
                <label
                  className="text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: '#6B6560' }}
                >
                  Max Price
                </label>
                <span className="font-bold text-sm" style={{ color: '#1F1F1F' }}>
                  ₹{priceLimit}
                </span>
              </div>
              <input
                type="range" min="100" max="1000" step="50"
                value={priceLimit}
                onChange={(e) => setPriceLimit(Number(e.target.value))}
                className="w-full h-1.5 rounded-lg cursor-pointer"
                style={{ accentColor: '#1F1F1F', background: 'rgba(150,143,131,0.25)' }}
              />
            </div>

            {/* Rating Filter */}
            <div>
              <label
                className="text-[10px] font-bold uppercase tracking-[0.14em] block mb-2"
                style={{ color: '#6B6560' }}
              >
                Min Rating
              </label>
              <div className="flex gap-2">
                {[3, 4, 4.5].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setRatingFilter(ratingFilter === stars ? 0 : stars)}
                    className="flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all"
                    style={{
                      background: ratingFilter === stars ? '#1F1F1F' : 'rgba(255,255,255,0.55)',
                      border: ratingFilter === stars ? '1px solid #1F1F1F' : '1px solid rgba(150,143,131,0.28)',
                      color: ratingFilter === stars ? '#FFFFFF' : '#4A4A4A',
                    }}
                  >
                    <Star
                      className="w-3 h-3 fill-current"
                      style={{ color: ratingFilter === stars ? '#FFFFFF' : '#6B6560' }}
                    />
                    {stars}+
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CENTER: Food Grid */}
        <div className="lg:col-span-6 space-y-5">
          {/* Category Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className="px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all"
                style={{
                  background: selectedCategory === cat ? '#1F1F1F' : 'rgba(255,255,255,0.55)',
                  border: selectedCategory === cat
                    ? '1px solid #1F1F1F'
                    : '1px solid rgba(150,143,131,0.25)',
                  color: selectedCategory === cat ? '#FFFFFF' : '#4A4A4A',
                  boxShadow: selectedCategory === cat ? '0 4px 12px rgba(31,31,31,0.18)' : 'none',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Count */}
          <p className="text-sm font-medium" style={{ color: '#6B6560' }}>
            Showing <span className="font-bold" style={{ color: '#1F1F1F' }}>{filteredFoods.length}</span> dishes
          </p>

          {/* Cards */}
          {filteredFoods.length === 0 ? (
            <div
              className="rounded-2xl py-20 text-center"
              style={glassPanel}
            >
              <p className="text-sm font-medium" style={{ color: '#4A4A4A' }}>No dishes matched your filters.</p>
              <p className="text-xs mt-1" style={{ color: '#6B6560' }}>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredFoods.map((food) => (
                <div
                  key={food._id}
                  className="rounded-2xl overflow-hidden flex flex-col transition-all duration-300"
                  style={{
                    background: 'rgba(255,255,255,0.45)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid rgba(150,143,131,0.22)',
                    boxShadow: '0 4px 16px rgba(31,24,12,0.06)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 16px 40px rgba(31,24,12,0.11)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(31,24,12,0.06)';
                  }}
                >
                  {/* Image */}
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={food.image}
                      alt={food.name}
                      className="w-full h-full object-cover transition-transform duration-700"
                      style={{ transition: 'transform 700ms ease' }}
                      onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                      onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                    />
                    <div
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1"
                      style={{
                        background: 'rgba(255,255,255,0.85)',
                        backdropFilter: 'blur(8px)',
                        color: '#1F1F1F',
                      }}
                    >
                      <Star className="w-3 h-3 fill-[#A49A87]" style={{ color: '#A49A87' }} />
                      {food.rating}
                    </div>
                    <span
                      className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider"
                      style={{
                        background: 'rgba(255,255,255,0.85)',
                        backdropFilter: 'blur(8px)',
                        color: food.isVeg ? '#3D5A30' : '#4A4A4A',
                        border: `1px solid ${food.isVeg ? 'rgba(61,90,48,0.30)' : 'rgba(150,143,131,0.30)'}`,
                      }}
                    >
                      {food.isVeg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4
                        className="font-bold text-base line-clamp-1 mb-1.5"
                        style={{ color: '#1F1F1F' }}
                      >
                        {food.name}
                      </h4>
                      <p
                        className="text-xs leading-relaxed line-clamp-2"
                        style={{ color: '#4A4A4A' }}
                      >
                        {food.description}
                      </p>
                    </div>
                    <div
                      className="flex items-center justify-between mt-4 pt-4"
                      style={{ borderTop: '1px solid rgba(150,143,131,0.18)' }}
                    >
                      <div>
                        <span
                          className="text-[9px] block uppercase tracking-wider font-semibold"
                          style={{ color: '#6B6560' }}
                        >
                          Prep Time
                        </span>
                        <span className="text-xs font-semibold" style={{ color: '#4A4A4A' }}>
                          {food.preparationTime} min
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-base font-black" style={{ color: '#1F1F1F' }}>
                          ₹{food.price}
                        </span>
                        <button
                          onClick={() => dispatch(addItem({
                            food: food._id,
                            name: food.name,
                            price: food.price,
                            isVeg: food.isVeg,
                          }))}
                          className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200"
                          style={{
                            background: '#1F1F1F',
                            color: '#FFFFFF',
                            boxShadow: '0 4px 12px rgba(31,31,31,0.20)',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.transform = 'scale(1.1)';
                            e.currentTarget.style.background = '#363636';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.background = '#1F1F1F';
                          }}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: AI Suggestions */}
        <div className="lg:col-span-3">
          <div
            className="rounded-2xl p-5 sticky top-28"
            style={glassPanel}
          >
            <div
              className="flex items-center gap-2 pb-4 mb-4"
              style={{ borderBottom: '1px solid rgba(150,143,131,0.18)' }}
            >
              <Sparkles className="w-4 h-4" style={{ color: '#A49A87' }} />
              <h3
                className="font-bold text-sm uppercase tracking-[0.12em]"
                style={{ color: '#1F1F1F' }}
              >
                AI Suggestions
              </h3>
            </div>
            <p className="text-xs leading-relaxed mb-4" style={{ color: '#4A4A4A' }}>
              Our smart engine analyzes your cart to suggest perfect culinary pairings.
            </p>

            <div className="space-y-3">
              {aiRecs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-xs" style={{ color: '#6B6560' }}>
                    Add items to your cart to get personalized suggestions.
                  </p>
                </div>
              ) : (
                aiRecs.map(rec => (
                  <div
                    key={rec._id}
                    className="flex gap-3 p-3 rounded-xl items-center transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.45)',
                      border: '1px solid rgba(150,143,131,0.18)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.70)';
                      e.currentTarget.style.borderColor = 'rgba(150,143,131,0.38)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.45)';
                      e.currentTarget.style.borderColor = 'rgba(150,143,131,0.18)';
                    }}
                  >
                    <img
                      src={rec.image}
                      alt={rec.name}
                      className="w-12 h-12 rounded-xl object-cover"
                      style={{ border: '1px solid rgba(150,143,131,0.20)' }}
                    />
                    <div className="flex-1 min-w-0">
                      <h5
                        className="font-bold text-xs truncate"
                        style={{ color: '#1F1F1F' }}
                      >
                        {rec.name}
                      </h5>
                      <span
                        className="text-xs font-bold mt-0.5 block"
                        style={{ color: '#4A4A4A' }}
                      >
                        ₹{rec.price}
                      </span>
                    </div>
                    <button
                      onClick={() => dispatch(addItem({
                        food: rec._id,
                        name: rec.name,
                        price: rec.price,
                        isVeg: rec.isVeg,
                      }))}
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-all"
                      style={{ background: '#1F1F1F', color: '#FFFFFF' }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = '#363636';
                        e.currentTarget.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = '#1F1F1F';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu;

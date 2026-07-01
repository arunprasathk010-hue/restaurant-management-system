// ─── Static Menu Data ────────────────────────────────────────────────────────
// Shown as a rich menu when the backend has no food items loaded yet.
// Each item's `category` must match the category chips in Menu.jsx.

const convertToObjectId = (id) => {
  if (!id || typeof id !== 'string') return id;
  if (/^[0-9a-fA-F]{24}$/.test(id)) return id;
  try {
    const parts = id.split('-');
    const prefix = parts[0] || 'xx';
    const indexStr = parts[1] || '00';
    const charCode1 = prefix.charCodeAt(0).toString(16).padStart(2, '0');
    const charCode2 = (prefix.charCodeAt(1) || 120).toString(16).padStart(2, '0');
    const suffix = indexStr.padStart(20, '0');
    return `${charCode1}${charCode2}${suffix}`.slice(0, 24);
  } catch (e) {
    return id.padEnd(24, '0').slice(0, 24);
  }
};

const menuData = [
  // ── 1. Starters ──────────────────────────────────────────────────────────
  {
    _id: 'st-01', name: 'Hand-Cut Fries', category: 'Starters',
    description: 'Thick-cut golden fries seasoned with smoked paprika and sea salt, served with house dip.',
    price: 180, rating: 4.3, isVeg: true, preparationTime: 12,
    image: '/images/hand_cut_fries.png',
  },
  {
    _id: 'st-02', name: 'Paneer Tikka', category: 'Starters',
    description: 'Succulent cottage cheese cubes marinated in spiced yoghurt, chargrilled in a tandoor.',
    price: 280, rating: 4.7, isVeg: true, preparationTime: 18,
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=80',
  },
  {
    _id: 'st-03', name: 'Chicken Wings', category: 'Starters',
    description: 'Flame-kissed chicken wings glazed with a tangy buffalo-BBQ sauce.',
    price: 320, rating: 4.6, isVeg: false, preparationTime: 20,
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&q=80',
  },
  {
    _id: 'st-04', name: 'Prawn Tempura', category: 'Starters',
    description: 'Juicy tiger prawns in a light, airy tempura batter, served with soy dipping sauce.',
    price: 420, rating: 4.5, isVeg: false, preparationTime: 15,
    image: 'https://images.unsplash.com/photo-1562802378-063ec186a863?w=400&q=80',
  },
  {
    _id: 'st-05', name: 'Bruschetta', category: 'Starters',
    description: 'Toasted sourdough topped with fresh tomatoes, basil, garlic and extra-virgin olive oil.',
    price: 200, rating: 4.2, isVeg: true, preparationTime: 8,
    image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&q=80',
  },

  // ── 2. Soups ─────────────────────────────────────────────────────────────
  {
    _id: 'so-01', name: 'Tomato Basil Soup', category: 'Soups',
    description: 'Velvety slow-cooked tomato soup swirled with fresh basil cream.',
    price: 160, rating: 4.4, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&q=80',
  },
  {
    _id: 'so-02', name: 'Cream of Mushroom Soup', category: 'Soups',
    description: 'Rich, silky mushroom soup with a drizzle of truffle oil and toasted croutons.',
    price: 180, rating: 4.5, isVeg: true, preparationTime: 12,
    image: 'https://images.unsplash.com/photo-1578020190125-f4f7c18bc9cb?w=400&q=80',
  },
  {
    _id: 'so-03', name: 'Sweet Corn Soup', category: 'Soups',
    description: 'Classic Indo-Chinese sweet corn broth with crunchy corn kernels and spring onions.',
    price: 150, rating: 4.2, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1607330289024-1535c6b4e1c1?w=400&q=80',
  },
  {
    _id: 'so-04', name: 'Hot & Sour Soup', category: 'Soups',
    description: 'Spicy and tangy Chinese-style soup loaded with tofu, mushrooms and bamboo shoots.',
    price: 160, rating: 4.3, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80',
  },

  // ── 3. Salads ────────────────────────────────────────────────────────────
  {
    _id: 'sa-01', name: 'Caesar Salad', category: 'Salads',
    description: 'Romaine lettuce, parmesan shavings, croutons in a classic Caesar dressing.',
    price: 240, rating: 4.4, isVeg: true, preparationTime: 8,
    image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&q=80',
  },
  {
    _id: 'sa-02', name: 'Greek Salad', category: 'Salads',
    description: 'Cucumbers, tomatoes, olives, red onion and crumbled feta in herb vinaigrette.',
    price: 260, rating: 4.5, isVeg: true, preparationTime: 8,
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&q=80',
  },
  {
    _id: 'sa-03', name: 'Garden Fresh Salad', category: 'Salads',
    description: 'Seasonal greens, cherry tomatoes, cucumbers and beetroot with lemon dressing.',
    price: 180, rating: 4.1, isVeg: true, preparationTime: 7,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80',
  },
  {
    _id: 'sa-04', name: 'Quinoa Salad', category: 'Salads',
    description: 'Protein-rich quinoa tossed with roasted veggies, nuts and a zesty lemon tahini dressing.',
    price: 300, rating: 4.3, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80',
  },

  // ── 4. Pasta & Noodles ───────────────────────────────────────────────────
  {
    _id: 'pn-01', name: 'Alfredo Pasta', category: 'Pasta & Noodles',
    description: 'Fettuccine coated in a luxurious cream, butter and parmesan Alfredo sauce.',
    price: 320, rating: 4.5, isVeg: true, preparationTime: 18,
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&q=80',
  },
  {
    _id: 'pn-02', name: 'Arrabbiata Pasta', category: 'Pasta & Noodles',
    description: 'Penne in a fiery tomato-garlic sauce with fresh chillies and Italian herbs.',
    price: 290, rating: 4.3, isVeg: true, preparationTime: 16,
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&q=80',
  },
  {
    _id: 'pn-03', name: 'Hakka Noodles', category: 'Pasta & Noodles',
    description: 'Wok-tossed egg noodles with seasonal vegetables in Indo-Chinese soy sauce.',
    price: 220, rating: 4.2, isVeg: true, preparationTime: 15,
    image: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=80',
  },
  {
    _id: 'pn-04', name: 'Singapore Noodles', category: 'Pasta & Noodles',
    description: 'Thin rice vermicelli stir-fried with prawns, pork, egg and curry powder.',
    price: 280, rating: 4.4, isVeg: false, preparationTime: 18,
    image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=80',
  },

  // ── 5. Pizza ─────────────────────────────────────────────────────────────
  {
    _id: 'pz-01', name: 'Margherita Pizza', category: 'Pizza',
    description: 'Classic Neapolitan pizza with San Marzano tomato sauce and fresh mozzarella.',
    price: 340, rating: 4.6, isVeg: true, preparationTime: 20,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80',
  },
  {
    _id: 'pz-02', name: 'Farmhouse Pizza', category: 'Pizza',
    description: 'Loaded with mushrooms, capsicum, onions, olives and corn on herbed tomato base.',
    price: 380, rating: 4.4, isVeg: true, preparationTime: 22,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80',
  },
  {
    _id: 'pz-03', name: 'Pepperoni Pizza', category: 'Pizza',
    description: 'Generously topped with spicy pepperoni slices and stretchy mozzarella cheese.',
    price: 420, rating: 4.8, isVeg: false, preparationTime: 22,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80',
  },
  {
    _id: 'pz-04', name: 'Seafood Pizza', category: 'Pizza',
    description: 'White garlic base with shrimp, calamari, smoked salmon and capers.',
    price: 520, rating: 4.6, isVeg: false, preparationTime: 25,
    image: 'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=400&q=80',
  },

  // ── 6. Main Course (Veg) ─────────────────────────────────────────────────
  {
    _id: 'mv-01', name: 'Paneer Butter Masala', category: 'Main Course (Veg)',
    description: 'Soft paneer cubes simmered in a rich, buttery tomato-cashew gravy.',
    price: 320, rating: 4.8, isVeg: true, preparationTime: 22,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80',
  },
  {
    _id: 'mv-02', name: 'Kadai Vegetable', category: 'Main Course (Veg)',
    description: 'Garden vegetables in a bold, spiced tomato-onion kadai masala gravy.',
    price: 280, rating: 4.4, isVeg: true, preparationTime: 20,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80',
  },
  {
    _id: 'mv-03', name: 'Dal Makhani', category: 'Main Course (Veg)',
    description: 'Slow-cooked black lentils in a creamy, smoky butter-tomato sauce.',
    price: 260, rating: 4.7, isVeg: true, preparationTime: 25,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80',
  },
  {
    _id: 'mv-04', name: 'Mixed Vegetable Curry', category: 'Main Course (Veg)',
    description: 'Seasonal vegetables in a lightly spiced, aromatic coconut-tomato curry.',
    price: 240, rating: 4.2, isVeg: true, preparationTime: 18,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80',
  },

  // ── 7. Main Course (Non-Veg) ─────────────────────────────────────────────
  {
    _id: 'mn-01', name: 'Butter Chicken', category: 'Main Course (Non-Veg)',
    description: 'Tender chicken in a velvety tomato-cream sauce. India\'s most beloved curry.',
    price: 380, rating: 4.9, isVeg: false, preparationTime: 25,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=80',
  },
  {
    _id: 'mn-02', name: 'Chicken Chettinad', category: 'Main Course (Non-Veg)',
    description: 'Bold South Indian curry with freshly ground Chettinad spices and kalpasi.',
    price: 360, rating: 4.7, isVeg: false, preparationTime: 28,
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400&q=80',
  },
  {
    _id: 'mn-03', name: 'Mutton Rogan Josh', category: 'Main Course (Non-Veg)',
    description: 'Kashmiri slow-braised lamb in an aromatic red gravy of dried chilies and whole spices.',
    price: 480, rating: 4.8, isVeg: false, preparationTime: 35,
    image: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=400&q=80',
  },
  {
    _id: 'mn-04', name: 'Fish Curry', category: 'Main Course (Non-Veg)',
    description: 'Coastal-style fish curry in tangy tamarind and coconut milk gravy with curry leaves.',
    price: 360, rating: 4.6, isVeg: false, preparationTime: 22,
    image: 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&q=80',
  },

  // ── 8. Rice & Biryani ────────────────────────────────────────────────────
  {
    _id: 'rb-01', name: 'Vegetable Biryani', category: 'Rice & Biryani',
    description: 'Fragrant basmati layered with spiced seasonal vegetables, caramelized onions and saffron.',
    price: 280, rating: 4.4, isVeg: true, preparationTime: 30,
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&q=80',
  },
  {
    _id: 'rb-02', name: 'Chicken Biryani', category: 'Rice & Biryani',
    description: 'Hyderabadi dum biryani with marinated chicken, saffron and caramelized onions.',
    price: 360, rating: 4.9, isVeg: false, preparationTime: 35,
    image: '/images/chicken_biryani.png',
  },
  {
    _id: 'rb-03', name: 'Mutton Biryani', category: 'Rice & Biryani',
    description: 'Slow-cooked tender mutton pieces in aromatic basmati with kewra and whole spices.',
    price: 440, rating: 4.8, isVeg: false, preparationTime: 40,
    image: 'https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?w=400&q=80',
  },
  {
    _id: 'rb-04', name: 'Jeera Rice', category: 'Rice & Biryani',
    description: 'Steamed basmati rice tempered with cumin seeds, ghee and fresh coriander.',
    price: 160, rating: 4.2, isVeg: true, preparationTime: 15,
    image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=400&q=80',
  },
  {
    _id: 'rb-05', name: 'Fried Rice', category: 'Rice & Biryani',
    description: 'Wok-tossed rice with eggs, vegetables and soy-sesame seasoning.',
    price: 220, rating: 4.3, isVeg: false, preparationTime: 18,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80',
  },

  // ── 9. Breads ────────────────────────────────────────────────────────────
  {
    _id: 'br-01', name: 'Naan', category: 'Breads',
    description: 'Soft leavened tandoor flatbread made with refined flour.',
    price: 60, rating: 4.3, isVeg: true, preparationTime: 8,
    image: '/images/naan.png',
  },
  {
    _id: 'br-02', name: 'Butter Naan', category: 'Breads',
    description: 'Classic naan finished with a generous brush of creamy butter.',
    price: 80, rating: 4.5, isVeg: true, preparationTime: 8,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80',
  },
  {
    _id: 'br-03', name: 'Garlic Naan', category: 'Breads',
    description: 'Fluffy naan topped with minced garlic and fresh cilantro, oven-baked.',
    price: 90, rating: 4.7, isVeg: true, preparationTime: 8,
    image: '/images/garlic_naan.png',
  },
  {
    _id: 'br-04', name: 'Tandoori Roti', category: 'Breads',
    description: 'Whole wheat flatbread cooked on the inner walls of a clay tandoor.',
    price: 50, rating: 4.1, isVeg: true, preparationTime: 6,
    image: '/images/tandoori_roti.png',
  },
  {
    _id: 'br-05', name: 'Kulcha', category: 'Breads',
    description: 'Leavened flatbread stuffed with spiced onion or potato filling.',
    price: 100, rating: 4.4, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80',
  },

  // ── 10. Asian Cuisine ────────────────────────────────────────────────────
  {
    _id: 'as-01', name: 'Dim Sum (Basket)', category: 'Asian Cuisine',
    description: 'Steamed bamboo basket of four assorted dumplings — prawn har gow and veg siu mai.',
    price: 360, rating: 4.6, isVeg: false, preparationTime: 20,
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&q=80',
  },
  {
    _id: 'as-02', name: 'Sushi Platter', category: 'Asian Cuisine',
    description: 'Chef\'s selection of 8 nigiri and maki rolls with wasabi, gari and soy sauce.',
    price: 680, rating: 4.8, isVeg: false, preparationTime: 25,
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&q=80',
  },
  {
    _id: 'as-03', name: 'Teriyaki Chicken', category: 'Asian Cuisine',
    description: 'Glazed grilled chicken breast in a sweet soy-mirin teriyaki sauce with steamed rice.',
    price: 420, rating: 4.5, isVeg: false, preparationTime: 22,
    image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=400&q=80',
  },
  {
    _id: 'as-04', name: 'Thai Green Curry', category: 'Asian Cuisine',
    description: 'Aromatic green curry with coconut milk, Thai basil and jasmine rice.',
    price: 380, rating: 4.6, isVeg: true, preparationTime: 20,
    image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400&q=80',
  },

  // ── 11. Seafood ──────────────────────────────────────────────────────────
  {
    _id: 'sf-01', name: 'Grilled Salmon', category: 'Seafood',
    description: 'Atlantic salmon fillet with lemon-dill butter, asparagus and garlic mashed potatoes.',
    price: 680, rating: 4.8, isVeg: false, preparationTime: 25,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80',
  },
  {
    _id: 'sf-02', name: 'Garlic Butter Prawns', category: 'Seafood',
    description: 'Tiger prawns sautéed in herbed garlic butter, flambéed with white wine.',
    price: 560, rating: 4.7, isVeg: false, preparationTime: 18,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80',
  },
  {
    _id: 'sf-03', name: 'Lobster Thermidor', category: 'Seafood',
    description: 'Classic French preparation — split lobster with creamy brandy sauce, gratinated.',
    price: 1400, rating: 4.9, isVeg: false, preparationTime: 35,
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&q=80',
  },
  {
    _id: 'sf-04', name: 'Fish & Chips', category: 'Seafood',
    description: 'Beer-battered golden fish fillet with chunky chips, tartar sauce and mushy peas.',
    price: 380, rating: 4.4, isVeg: false, preparationTime: 20,
    image: 'https://images.unsplash.com/photo-1562802378-063ec186a863?w=400&q=80',
  },

  // ── 12. Grills & Steaks ──────────────────────────────────────────────────
  {
    _id: 'gs-01', name: 'Grilled Chicken Steak', category: 'Grills & Steaks',
    description: 'Marinated 250g chicken steak on a cast-iron grill with peppercorn sauce.',
    price: 460, rating: 4.5, isVeg: false, preparationTime: 25,
    image: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?w=400&q=80',
  },
  {
    _id: 'gs-02', name: 'Tenderloin Steak', category: 'Grills & Steaks',
    description: '220g USDA beef tenderloin cooked to your preference with truffle butter and fries.',
    price: 980, rating: 4.9, isVeg: false, preparationTime: 30,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80',
  },
  {
    _id: 'gs-03', name: 'Lamb Chops', category: 'Grills & Steaks',
    description: 'French-trimmed lamb chops with rosemary-garlic marinade and mint jelly.',
    price: 780, rating: 4.7, isVeg: false, preparationTime: 28,
    image: 'https://images.unsplash.com/photo-1432139509613-5c4255815697?w=400&q=80',
  },
  {
    _id: 'gs-04', name: 'BBQ Platter', category: 'Grills & Steaks',
    description: 'Combination of grilled chicken, pork ribs, sausage and corn on the cob.',
    price: 860, rating: 4.8, isVeg: false, preparationTime: 35,
    image: 'https://images.unsplash.com/photo-1558030006-450675393462?w=400&q=80',
  },

  // ── 13. Desserts ─────────────────────────────────────────────────────────
  {
    _id: 'de-01', name: 'Chocolate Lava Cake', category: 'Desserts',
    description: 'Warm molten-centre dark chocolate cake with a scoop of vanilla bean ice cream.',
    price: 280, rating: 4.9, isVeg: true, preparationTime: 15,
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400&q=80',
  },
  {
    _id: 'de-02', name: 'New York Cheesecake', category: 'Desserts',
    description: 'Classic baked cheesecake on a buttery graham cracker crust with berry compote.',
    price: 260, rating: 4.7, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80',
  },
  {
    _id: 'de-03', name: 'Tiramisu', category: 'Desserts',
    description: 'Italian espresso-soaked ladyfingers layered with mascarpone cream and cocoa.',
    price: 300, rating: 4.8, isVeg: true, preparationTime: 10,
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&q=80',
  },
  {
    _id: 'de-04', name: 'Gulab Jamun', category: 'Desserts',
    description: 'Soft milk-solid dumplings soaked in rose-cardamom sugar syrup, served warm.',
    price: 160, rating: 4.6, isVeg: true, preparationTime: 8,
    image: '/images/gulab_jamun.png',
  },
  {
    _id: 'de-05', name: 'Ice Cream Sundae', category: 'Desserts',
    description: 'Three scoops of premium ice cream with hot fudge, whipped cream and a cherry.',
    price: 200, rating: 4.5, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&q=80',
  },

  // ── 14. Beverages ────────────────────────────────────────────────────────
  {
    _id: 'bv-01', name: 'Cappuccino', category: 'Beverages',
    description: 'Double espresso with steamed milk microfoam and a dusting of cocoa powder.',
    price: 180, rating: 4.5, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80',
  },
  {
    _id: 'bv-02', name: 'Espresso', category: 'Beverages',
    description: 'Concentrated single-origin shot brewed at high pressure. Bold and rich.',
    price: 120, rating: 4.4, isVeg: true, preparationTime: 3,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80',
  },
  {
    _id: 'bv-03', name: 'Masala Chai', category: 'Beverages',
    description: 'Aromatic Indian tea brewed with ginger, cardamom, cinnamon and fresh milk.',
    price: 80, rating: 4.6, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80',
  },
  {
    _id: 'bv-04', name: 'Mango Smoothie', category: 'Beverages',
    description: 'Thick Alphonso mango blended with yoghurt, honey and a hint of cardamom.',
    price: 160, rating: 4.5, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=400&q=80',
  },
  {
    _id: 'bv-05', name: 'Fresh Lime Soda', category: 'Beverages',
    description: 'Refreshing lime juice with sparkling water, mint and a choice of sweet or salted.',
    price: 100, rating: 4.3, isVeg: true, preparationTime: 3,
    image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=80',
  },
  {
    _id: 'bv-06', name: 'Virgin Mojito', category: 'Beverages',
    description: 'Crushed fresh mint, lime juice, sugar syrup topped with sparkling soda and ice.',
    price: 140, rating: 4.4, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80',
  },

  // ── 15. Bar Menu ─────────────────────────────────────────────────────────
  {
    _id: 'bm-01', name: 'Classic Mojito', category: 'Bar Menu',
    description: 'White rum, fresh lime, sugar, mint and soda water. The timeless summer cocktail.',
    price: 380, rating: 4.7, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&q=80',
  },
  {
    _id: 'bm-02', name: 'Sangria', category: 'Bar Menu',
    description: 'Spanish red wine punch with brandy, fresh fruit and a cinnamon-orange garnish.',
    price: 420, rating: 4.6, isVeg: true, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&q=80',
  },
  {
    _id: 'bm-03', name: 'Craft Beer (Pint)', category: 'Bar Menu',
    description: 'Rotating selection of local craft IPAs, stouts and wheat ales on tap.',
    price: 340, rating: 4.5, isVeg: true, preparationTime: 2,
    image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=400&q=80',
  },
  {
    _id: 'bm-04', name: 'Whisky Sour', category: 'Bar Menu',
    description: 'Bourbon whisky shaken with fresh lemon juice, sugar syrup and egg white foam.',
    price: 460, rating: 4.8, isVeg: false, preparationTime: 5,
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=400&q=80',
  },
  {
    _id: 'bm-05', name: 'Premium Wine (Glass)', category: 'Bar Menu',
    description: 'Curated selection of Old & New World wines — red, white or rosé by the glass.',
    price: 520, rating: 4.7, isVeg: true, preparationTime: 2,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80',
  },
];

const formattedMenuData = menuData.map(item => ({
  ...item,
  _id: convertToObjectId(item._id)
}));

export default formattedMenuData;

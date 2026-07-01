import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  totalAmount: 0,
  gst: 0,
  deliveryCharge: 0,
  discount: 0,
  finalAmount: 0,
  appliedCoupon: null,
  redeemLoyalty: false,
  orderType: 'dine_in', // dine_in, delivery, takeaway
  tableNumber: null
};

const calculateTotals = (state) => {
  // 1. Subtotal
  state.totalAmount = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // 2. GST (5%)
  state.gst = Math.round(state.totalAmount * 0.05 * 100) / 100;
  
  // 3. Delivery Charge
  if (state.orderType === 'delivery') {
    state.deliveryCharge = state.totalAmount > 0 && state.totalAmount < 500 ? 40 : 0;
  } else {
    state.deliveryCharge = 0;
  }

  // 4. Coupon Discount
  let couponDiscount = 0;
  if (state.appliedCoupon && state.totalAmount >= state.appliedCoupon.minPurchase) {
    if (state.appliedCoupon.discountType === 'percentage') {
      couponDiscount = Math.round((state.totalAmount * (state.appliedCoupon.discountValue / 100)) * 100) / 100;
    } else {
      couponDiscount = state.appliedCoupon.discountValue;
    }
  } else if (state.appliedCoupon) {
    // Coupon invalid due to min purchase drop
    state.appliedCoupon = null;
  }

  state.discount = couponDiscount;
  
  // 5. Grand Total (Loyalty points are resolved at checkout page / backend level to avoid client sync issues)
  state.finalAmount = Math.max(0, (state.totalAmount + state.gst + state.deliveryCharge) - state.discount);
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const { food, name, price, isVeg } = action.payload;
      const existingItem = state.items.find(item => item.food === food);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ food, name, price, isVeg, quantity: 1 });
      }
      calculateTotals(state);
    },
    removeItem: (state, action) => {
      const { food } = action.payload;
      state.items = state.items.filter(item => item.food !== food);
      calculateTotals(state);
    },
    updateQuantity: (state, action) => {
      const { food, quantity } = action.payload;
      const existingItem = state.items.find(item => item.food === food);
      if (existingItem) {
        existingItem.quantity = Math.max(1, quantity);
      }
      calculateTotals(state);
    },
    applyCoupon: (state, action) => {
      state.appliedCoupon = action.payload; // { code, discountType, discountValue, minPurchase }
      calculateTotals(state);
    },
    removeCoupon: (state) => {
      state.appliedCoupon = null;
      calculateTotals(state);
    },
    setOrderType: (state, action) => {
      state.orderType = action.payload; // dine_in, delivery, takeaway
      if (action.payload !== 'dine_in') {
        state.tableNumber = null;
      }
      calculateTotals(state);
    },
    setTableNumber: (state, action) => {
      state.tableNumber = action.payload;
      state.orderType = 'dine_in';
    },
    setRedeemLoyalty: (state, action) => {
      state.redeemLoyalty = action.payload;
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.gst = 0;
      state.deliveryCharge = 0;
      state.discount = 0;
      state.finalAmount = 0;
      state.appliedCoupon = null;
      state.redeemLoyalty = false;
      state.tableNumber = null;
    }
  }
});

export const {
  addItem,
  removeItem,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  setOrderType,
  setTableNumber,
  setRedeemLoyalty,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;

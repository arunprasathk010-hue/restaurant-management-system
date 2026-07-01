import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, Ticket, ShieldCheck } from 'lucide-react';
import {
  removeItem,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  setOrderType,
  setTableNumber,
} from '../store/slices/cartSlice.js';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const CartDrawer = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items, totalAmount, gst, deliveryCharge,
    discount, finalAmount, appliedCoupon, orderType, tableNumber
  } = useSelector((state) => state.cart);

  const { user } = useSelector((state) => state.auth);

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState(false);
  const [isVerifyingCoupon, setIsVerifyingCoupon] = useState(false);

  // Hover states for elements
  const [hoveredClose, setHoveredClose] = useState(false);
  const [hoveredGoToMenu, setHoveredGoToMenu] = useState(false);
  const [hoveredCouponBtn, setHoveredCouponBtn] = useState(false);
  const [hoveredCheckoutBtn, setHoveredCheckoutBtn] = useState(false);
  const [hoveredOrderTypes, setHoveredOrderTypes] = useState({});
  const [hoveredTrash, setHoveredTrash] = useState({});

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setIsVerifyingCoupon(true);
    setCouponError('');
    setCouponSuccess(false);
    try {
      const codeUpper = couponCode.toUpperCase();
      if (codeUpper === 'WELCOME50') {
        dispatch(applyCoupon({ code: 'WELCOME50', discountType: 'fixed', discountValue: 50, minPurchase: 200 }));
        setCouponSuccess(true);
      } else if (codeUpper === 'FUTURE20') {
        dispatch(applyCoupon({ code: 'FUTURE20', discountType: 'percentage', discountValue: 20, minPurchase: 400 }));
        setCouponSuccess(true);
      } else {
        setCouponError('Invalid coupon code. Try WELCOME50 or FUTURE20.');
      }
    } catch {
      setCouponError('Error validating coupon.');
    } finally {
      setIsVerifyingCoupon(false);
    }
  };

  const handleCheckout = () => {
    onClose();
    navigate(!user ? '/login?redirect=checkout' : '/checkout');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-[#1F1F1F]/40 backdrop-blur-sm transition-opacity" />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md">
          <div
            className="h-full flex flex-col border-l shadow-[0_0_50px_rgba(31,24,12,0.15)] transition-all duration-300"
            style={{
              background: '#E8E5DF',
              borderColor: 'rgba(150,143,131,0.3)',
            }}
          >
            {/* Header */}
            <div
              className="px-6 py-5 flex items-center justify-between"
              style={{
                background: 'rgba(255,255,255,0.35)',
                borderBottom: '1px solid rgba(150,143,131,0.22)',
              }}
            >
              <div>
                <h2 className="text-lg font-black tracking-tight" style={{ color: '#1F1F1F' }}>Your Order Selection</h2>
                <p className="text-xs mt-0.5" style={{ color: '#4A4A4A' }}>{items.length} item{items.length !== 1 ? 's' : ''} added</p>
              </div>
              <button
                onClick={onClose}
                onMouseEnter={() => setHoveredClose(true)}
                onMouseLeave={() => setHoveredClose(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: hoveredClose ? 'rgba(150,143,131,0.25)' : 'rgba(255,255,255,0.45)',
                  border: '1px solid rgba(150,143,131,0.25)',
                  color: '#1F1F1F',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 py-4 overflow-y-auto px-6 space-y-3" style={{ background: 'rgba(255,255,255,0.15)' }}>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-16">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{
                      background: 'rgba(255,255,255,0.45)',
                      border: '1px solid rgba(150,143,131,0.25)',
                      boxShadow: '0 4px 12px rgba(31,24,12,0.05)',
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6B6560" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-base" style={{ color: '#1F1F1F' }}>Your selection is empty</h3>
                    <p className="text-xs mt-1" style={{ color: '#4A4A4A' }}>Explore our exquisite menu options to add culinary items.</p>
                  </div>
                  <button
                    onClick={() => { onClose(); navigate('/menu'); }}
                    onMouseEnter={() => setHoveredGoToMenu(true)}
                    onMouseLeave={() => setHoveredGoToMenu(false)}
                    style={{
                      background: hoveredGoToMenu ? '#3A3A3A' : '#1F1F1F',
                      color: '#FFFFFF',
                      padding: '10px 24px',
                      borderRadius: '12px',
                      fontWeight: 'bold',
                      fontSize: '0.8125rem',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.food}
                    className="flex gap-3 p-3.5 items-center rounded-2xl"
                    style={{
                      background: 'rgba(255,255,255,0.45)',
                      border: '1px solid rgba(150,143,131,0.22)',
                      boxShadow: '0 4px 12px rgba(31,24,12,0.03)',
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{
                            background: item.isVeg ? '#A5A58D' : '#968F83',
                            border: '1px solid rgba(31,24,12,0.2)',
                          }}
                        />
                        <h4 className="font-bold text-sm line-clamp-1" style={{ color: '#1F1F1F' }}>{item.name}</h4>
                      </div>
                      <p className="text-xs font-bold mt-1" style={{ color: '#4A4A4A' }}>Rs. {item.price}</p>
                    </div>

                    {/* Quantity controls */}
                    <div
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
                      style={{
                        background: 'rgba(255,255,255,0.3)',
                        border: '1px solid rgba(150,143,131,0.22)',
                      }}
                    >
                      <button
                        onClick={() => dispatch(updateQuantity({ food: item.food, quantity: item.quantity - 1 }))}
                        style={{ color: '#4A4A4A', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-black w-4 text-center" style={{ color: '#1F1F1F' }}>{item.quantity}</span>
                      <button
                        onClick={() => dispatch(updateQuantity({ food: item.food, quantity: item.quantity + 1 }))}
                        style={{ color: '#4A4A4A', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => dispatch(removeItem({ food: item.food }))}
                      onMouseEnter={() => setHoveredTrash(prev => ({ ...prev, [item.food]: true }))}
                      onMouseLeave={() => setHoveredTrash(prev => ({ ...prev, [item.food]: false }))}
                      style={{
                        color: hoveredTrash[item.food] ? '#9E2A2B' : '#968F83',
                        background: hoveredTrash[item.food] ? 'rgba(158,42,43,0.1)' : 'transparent',
                        padding: '6px',
                        borderRadius: '10px',
                        border: 'none',
                        transition: 'all 0.2s ease',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Checkout Panel */}
            {items.length > 0 && (
              <div
                className="p-6 space-y-4"
                style={{
                  background: 'rgba(255,255,255,0.35)',
                  borderTop: '1px solid rgba(150,143,131,0.22)',
                }}
              >
                {/* Order Type */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] block mb-2" style={{ color: '#6B6560' }}>
                    Order Type
                  </label>
                  <div
                    className="grid grid-cols-3 gap-1.5 p-1 rounded-xl"
                    style={{
                      background: 'rgba(255,255,255,0.25)',
                      border: '1px solid rgba(150,143,131,0.22)',
                    }}
                  >
                    {['dine_in', 'delivery', 'takeaway'].map((type) => (
                      <button
                        key={type}
                        onClick={() => dispatch(setOrderType(type))}
                        onMouseEnter={() => setHoveredOrderTypes(prev => ({ ...prev, [type]: true }))}
                        onMouseLeave={() => setHoveredOrderTypes(prev => ({ ...prev, [type]: false }))}
                        style={{
                          padding: '8px 0',
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          textTransform: 'capitalize',
                          transition: 'all 0.2s ease',
                          cursor: 'pointer',
                          border: 'none',
                          background: orderType === type
                            ? '#1F1F1F'
                            : hoveredOrderTypes[type] ? 'rgba(150,143,131,0.15)' : 'transparent',
                          color: orderType === type ? '#FFFFFF' : '#4A4A4A',
                        }}
                      >
                        {type.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Table select */}
                {orderType === 'dine_in' && (
                  <div
                    className="flex items-center justify-between p-3 rounded-xl"
                    style={{
                      background: 'rgba(255,255,255,0.25)',
                      border: '1px solid rgba(150,143,131,0.22)',
                    }}
                  >
                    <span className="text-xs font-bold" style={{ color: '#4A4A4A' }}>Table Number</span>
                    <select
                      value={tableNumber || ''}
                      onChange={(e) => dispatch(setTableNumber(Number(e.target.value)))}
                      style={{
                        background: 'rgba(255,255,255,0.55)',
                        border: '1px solid rgba(150,143,131,0.28)',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        color: '#1F1F1F',
                        padding: '6px 12px',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="">Select Table</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                        <option key={num} value={num}>Table #{num}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Coupon */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] block mb-2" style={{ color: '#6B6560' }}>
                    Promo Code
                  </label>
                  {appliedCoupon ? (
                    <div
                      className="flex items-center justify-between p-2.5 rounded-xl text-xs font-bold"
                      style={{
                        background: 'rgba(165,165,141,0.2)',
                        border: '1px solid rgba(150,143,131,0.3)',
                        color: '#1F1F1F',
                      }}
                    >
                      <span className="flex items-center gap-1.5">
                        <Ticket className="w-4 h-4 text-[#A5A58D]" /> {appliedCoupon.code} Applied
                      </span>
                      <button
                        onClick={() => dispatch(removeCoupon())}
                        style={{ color: '#9E2A2B', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="WELCOME50 / FUTURE20"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        style={{
                          flex: 1,
                          background: 'rgba(255,255,255,0.55)',
                          border: '1px solid rgba(150,143,131,0.28)',
                          borderRadius: '12px',
                          padding: '8px 12px',
                          fontSize: '0.8125rem',
                          color: '#1F1F1F',
                          outline: 'none',
                        }}
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={isVerifyingCoupon}
                        onMouseEnter={() => setHoveredCouponBtn(true)}
                        onMouseLeave={() => setHoveredCouponBtn(false)}
                        style={{
                          background: hoveredCouponBtn ? '#1F1F1F' : '#968F83',
                          color: '#FFFFFF',
                          fontWeight: 'bold',
                          padding: '0 16px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          border: 'none',
                          transition: 'all 0.2s ease',
                          cursor: 'pointer',
                        }}
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {couponError && <p className="text-[10px] mt-1.5 font-bold" style={{ color: '#9E2A2B' }}>{couponError}</p>}
                </div>

                {/* Billing Summary */}
                <div className="space-y-2 pt-4" style={{ borderTop: '1px solid rgba(150,143,131,0.22)' }}>
                  <div className="flex justify-between text-xs" style={{ color: '#4A4A4A' }}>
                    <span>Subtotal</span><span>Rs. {totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-xs" style={{ color: '#4A4A4A' }}>
                    <span>GST (5%)</span><span>Rs. {gst}</span>
                  </div>
                  {orderType === 'delivery' && (
                    <div className="flex justify-between text-xs" style={{ color: '#4A4A4A' }}>
                      <span>Delivery Fee</span>
                      <span>{deliveryCharge === 0 ? 'FREE' : `Rs. ${deliveryCharge}`}</span>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="flex justify-between text-xs font-bold text-[#A5A58D]">
                      <span>Discount</span><span>-Rs. {discount}</span>
                    </div>
                  )}
                  <div
                    className="flex justify-between text-sm font-black pt-3"
                    style={{
                      color: '#1F1F1F',
                      borderTop: '1px solid rgba(150,143,131,0.22)',
                    }}
                  >
                    <span>Total</span>
                    <span>Rs. {finalAmount}</span>
                  </div>
                </div>

                {/* Checkout button */}
                <button
                  onClick={handleCheckout}
                  disabled={orderType === 'dine_in' && !tableNumber}
                  onMouseEnter={() => setHoveredCheckoutBtn(true)}
                  onMouseLeave={() => setHoveredCheckoutBtn(false)}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontSize: '0.8125rem',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    cursor: orderType === 'dine_in' && !tableNumber ? 'not-allowed' : 'pointer',
                    background: orderType === 'dine_in' && !tableNumber
                      ? 'rgba(150,143,131,0.25)'
                      : (hoveredCheckoutBtn ? '#3A3A3A' : '#1F1F1F'),
                    color: orderType === 'dine_in' && !tableNumber ? '#968F83' : '#FFFFFF',
                    boxShadow: orderType === 'dine_in' && !tableNumber ? 'none' : '0 4px 12px rgba(31,24,12,0.15)',
                  }}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {orderType === 'dine_in' && !tableNumber ? 'Select a Table Number' : 'Proceed to Checkout'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;

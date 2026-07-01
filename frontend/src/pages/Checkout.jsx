import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart, setRedeemLoyalty } from '../store/slices/cartSlice.js';
import { CreditCard, Truck, Store, MapPin, Gift, AlertCircle, ShoppingBag, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import confetti from 'canvas-confetti';

const gp = {
  background: 'rgba(255,255,255,0.45)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(150,143,131,0.22)',
  boxShadow: '0 8px 24px rgba(31,24,12,0.07)',
};

const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.55)',
  border: '1px solid rgba(150,143,131,0.28)',
  borderRadius: '12px',
  padding: '11px 14px',
  color: '#1F1F1F',
  fontSize: '0.8125rem',
  outline: 'none',
  transition: 'border-color 0.2s ease',
};

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { 
    items, 
    totalAmount, 
    gst, 
    deliveryCharge, 
    discount, 
    finalAmount, 
    appliedCoupon, 
    redeemLoyalty,
    orderType, 
    tableNumber 
  } = useSelector((state) => state.cart);

  // Address inputs
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // upi, card, cod
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Hover states
  const [hoveredBrowse, setHoveredBrowse] = useState(false);
  const [hoveredSubmit, setHoveredSubmit] = useState(false);
  const [hoveredLoyaltyBtn, setHoveredLoyaltyBtn] = useState(false);
  const [hoveredPaymentMethods, setHoveredPaymentMethods] = useState({});

  // Loyalty calculations
  const customerPoints = user?.loyaltyPoints || 0;
  const loyaltyValue = Math.min(customerPoints, Math.max(0, (totalAmount + gst + deliveryCharge) - discount));
  const payableAmount = redeemLoyalty ? Math.max(0, finalAmount - loyaltyValue) : finalAmount;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    
    setLoading(true);
    setError('');

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const token = user?.token;

      // 1. Send Order Details to backend
      const orderPayload = {
        items: items.map(i => ({ food: i.food, name: i.name, price: i.price, quantity: i.quantity })),
        paymentMethod,
        orderType,
        tableNumber: orderType === 'dine_in' ? tableNumber : undefined,
        shippingAddress: orderType === 'delivery' ? { street, city, state, zipCode } : undefined,
        couponCode: appliedCoupon?.code,
        redeemLoyalty
      };

      const orderConfig = { headers: { Authorization: `Bearer ${token}` } };
      const { data: orderResult } = await axios.post(`${backendUrl}/api/orders`, orderPayload, orderConfig);

      // 2. Process payment (Razorpay logic / simulation)
      if (paymentMethod === 'cod') {
        // Cash on delivery - direct success
        triggerSuccess(orderResult._id);
      } else {
        // Trigger payment checkout
        const paymentPayload = { orderId: orderResult._id };
        const { data: checkoutResult } = await axios.post(`${backendUrl}/api/payments/checkout`, paymentPayload, orderConfig);
        
        // Simulate Payment Client Modal overlay
        handlePaymentGatewaySimulation(
          checkoutResult.razorpayOrderId, 
          orderResult._id, 
          payableAmount,
          token,
          backendUrl
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please review information.');
      setLoading(false);
    }
  };

  // Simulated client checkout flow (avoiding external popup crashes)
  const handlePaymentGatewaySimulation = async (razorpayOrderId, orderId, amount, token, backendUrl) => {
    // Show quick animated overlay or confirm dialog representing Razorpay
    const confirmPayment = window.confirm(
      `[MOCK PAYMENT GATEWAY]\nRazorpay ID: ${razorpayOrderId}\nTotal Payable: Rs. ${amount}\n\nApprove payment simulation?`
    );

    if (confirmPayment) {
      try {
        const verifyPayload = {
          orderId,
          razorpayOrderId,
          razorpayPaymentId: `pay_mock_${Math.random().toString(36).substring(2, 10)}`,
          razorpaySignature: `sig_mock_${Math.random().toString(36).substring(2, 15)}`,
          paymentMethod
        };
        const verifyConfig = { headers: { Authorization: `Bearer ${token}` } };
        await axios.post(`${backendUrl}/api/payments/verify`, verifyPayload, verifyConfig);
        triggerSuccess(orderId);
      } catch (err) {
        setError('Payment verification failed.');
        setLoading(false);
      }
    } else {
      setError('Payment cancelled by customer.');
      setLoading(false);
    }
  };

  const triggerSuccess = (orderId) => {
    // Confetti explosion!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });

    dispatch(clearCart());
    setLoading(false);
    navigate(`/order-tracking/${orderId}`);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center" style={{ background: '#E8E5DF' }}>
        <ShoppingBag className="w-12 h-12 text-[#968F83] mb-4" />
        <span className="text-sm font-bold" style={{ color: '#4A4A4A' }}>Your cart is empty. Checkout requires culinary items.</span>
        <button
          onClick={() => navigate('/menu')}
          onMouseEnter={() => setHoveredBrowse(true)}
          onMouseLeave={() => setHoveredBrowse(false)}
          style={{
            marginTop: '16px',
            background: hoveredBrowse ? '#3A3A3A' : '#1F1F1F',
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
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-24 pb-16 px-6 md:px-12 overflow-hidden" style={{ background: '#E8E5DF' }}>
      
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(164,154,135,0.20) 0%, transparent 70%)', top: '-60px', right: '-60px', borderRadius: '50%', filter: 'blur(55px)' }} />
        <div style={{ position: 'absolute', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(165,165,141,0.14) 0%, transparent 70%)', bottom: '10%', left: '-40px', borderRadius: '50%', filter: 'blur(45px)' }} />
      </div>

      {/* Page Title */}
      <div className="mb-10 z-10 relative">
        <span className="text-xs font-bold uppercase tracking-[0.20em] mb-2 block" style={{ color: '#6B6560' }}>Secure Transaction</span>
        <h1 className="font-black mb-1" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', color: '#1F1F1F', letterSpacing: '-0.04em' }}>
          Secure Checkout
        </h1>
        <p className="text-sm mt-1.5" style={{ color: '#4A4A4A' }}>Review culinary items, assign drop parameters, and authorize payment.</p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 relative">
        
        {/* Left Side Billing Information */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Order Details Confirmation */}
          <div className="rounded-3xl p-6 md:p-8 space-y-5" style={gp}>
            <h3
              className="text-xs font-bold uppercase tracking-[0.15em] flex items-center gap-2 pb-3.5"
              style={{
                color: '#1F1F1F',
                borderBottom: '1px solid rgba(150,143,131,0.22)',
              }}
            >
              {orderType === 'dine_in'
                ? <Store className="w-4.5 h-4.5 text-[#968F83]" />
                : <Truck className="w-4.5 h-4.5 text-[#968F83]" />
              }
              {orderType === 'dine_in'
                ? `Dine-In Table #${tableNumber}`
                : orderType === 'takeaway' ? 'Takeaway Service' : 'Delivery Address'
              }
            </h3>

            {orderType === 'delivery' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>Street Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-[#968F83]" />
                    <input
                      type="text"
                      required
                      placeholder="123 Luxury Lane"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      style={{ ...inputStyle, paddingLeft: '40px' }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>City</label>
                  <input
                    type="text"
                    required
                    placeholder="Mumbai"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>State</label>
                  <input
                    type="text"
                    required
                    placeholder="Maharashtra"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#6B6560' }}>Zip / Postal Code</label>
                  <input
                    type="text"
                    required
                    placeholder="400001"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {orderType === 'dine_in' && (
              <p className="text-xs font-bold leading-relaxed" style={{ color: '#4A4A4A' }}>
                Your culinary selections will be served directly to <span style={{ color: '#1F1F1F' }}>Table #{tableNumber}</span>. Please ensure you are seated at this table number.
              </p>
            )}

            {orderType === 'takeaway' && (
              <p className="text-xs font-bold leading-relaxed" style={{ color: '#4A4A4A' }}>
                Your selection will be packaged for takeaway. Pickup ready status notifications will be broadcasted on your order history page.
              </p>
            )}
          </div>

          {/* Loyalty Rewards */}
          {customerPoints > 0 && (
            <div className="rounded-2xl p-5 flex items-center justify-between" style={gp}>
              <div className="flex gap-3.5 items-center">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{
                    background: 'rgba(165,165,141,0.2)',
                    border: '1px solid rgba(150,143,131,0.25)',
                    color: '#1F1F1F',
                  }}
                >
                  <Gift className="w-5 h-5 text-[#968F83]" />
                </div>
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider" style={{ color: '#1F1F1F' }}>Loyalty Ledger</h4>
                  <p className="text-[11px] mt-0.5 font-bold" style={{ color: '#4A4A4A' }}>Redeem {customerPoints} points for Rs. {loyaltyValue} savings.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setRedeemLoyalty(!redeemLoyalty))}
                onMouseEnter={() => setHoveredLoyaltyBtn(true)}
                onMouseLeave={() => setHoveredLoyaltyBtn(false)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  fontSize: '0.6875rem',
                  fontWeight: 'black',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  border: redeemLoyalty ? 'none' : '1px solid rgba(150,143,131,0.3)',
                  background: redeemLoyalty 
                    ? '#1F1F1F' 
                    : (hoveredLoyaltyBtn ? 'rgba(150,143,131,0.2)' : 'rgba(255,255,255,0.4)'),
                  color: redeemLoyalty ? '#FFFFFF' : '#1F1F1F',
                }}
              >
                {redeemLoyalty ? 'Redeemed' : 'Redeem Points'}
              </button>
            </div>
          )}

          {/* Payment Gateways Option */}
          <div className="rounded-3xl p-6 md:p-8 space-y-4" style={gp}>
            <h3
              className="text-xs font-bold uppercase tracking-[0.15em] pb-3.5"
              style={{
                color: '#1F1F1F',
                borderBottom: '1px solid rgba(150,143,131,0.22)',
              }}
            >
              Payment Channels
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'upi', label: 'UPI Network', desc: 'Instant transfer via QR' },
                { id: 'card', label: 'Credit Card', desc: 'Secure visa/mastercard' },
                { id: 'cod', label: 'Cash Settlement', desc: 'Pay at counter or door' }
              ].map(method => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  onMouseEnter={() => setHoveredPaymentMethods(prev => ({ ...prev, [method.id]: true }))}
                  onMouseLeave={() => setHoveredPaymentMethods(prev => ({ ...prev, [method.id]: false }))}
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '4px',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    background: paymentMethod === method.id 
                      ? '#1F1F1F' 
                      : (hoveredPaymentMethods[method.id] ? 'rgba(150,143,131,0.2)' : 'rgba(255,255,255,0.4)'),
                    border: paymentMethod === method.id 
                      ? '1px solid #1F1F1F' 
                      : '1px solid rgba(150,143,131,0.25)',
                    color: paymentMethod === method.id ? '#FFFFFF' : '#1F1F1F',
                    boxShadow: paymentMethod === method.id ? '0 4px 12px rgba(31,24,12,0.1)' : 'none',
                  }}
                >
                  <span className="text-xs font-bold block">{method.label}</span>
                  <span
                    className="text-[9px] block font-bold mt-0.5"
                    style={{
                      color: paymentMethod === method.id ? 'rgba(255,255,255,0.7)' : '#6B6560',
                    }}
                  >
                    {method.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Cart Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl p-6 space-y-5 flex flex-col justify-between" style={gp}>
            <h3
              className="text-xs font-bold uppercase tracking-[0.15em] pb-3.5"
              style={{
                color: '#1F1F1F',
                borderBottom: '1px solid rgba(150,143,131,0.22)',
              }}
            >
              Invoice Bill
            </h3>
            
            <div className="max-h-48 overflow-y-auto space-y-3 pr-1 scrollbar-none">
              {items.map(item => (
                <div
                  key={item.food}
                  className="flex justify-between text-xs items-center p-3 rounded-xl"
                  style={{
                    background: 'rgba(255,255,255,0.35)',
                    border: '1px solid rgba(150,143,131,0.18)',
                  }}
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="font-bold truncate block text-xs" style={{ color: '#1F1F1F' }}>{item.name}</span>
                    <span className="text-[10px] block mt-0.5" style={{ color: '#6B6560' }}>Qty: {item.quantity} x Rs. {item.price}</span>
                  </div>
                  <span className="font-black flex-shrink-0" style={{ color: '#1F1F1F' }}>Rs. {item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Calculations breakdown */}
            <div className="space-y-3.5 pt-4 text-xs font-bold" style={{ borderTop: '1px solid rgba(150,143,131,0.22)' }}>
              <div className="flex justify-between text-slate-500">
                <span style={{ color: '#4A4A4A' }}>Gourmet Subtotal</span>
                <span style={{ color: '#1F1F1F' }}>Rs. {totalAmount}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span style={{ color: '#4A4A4A' }}>GST (5%)</span>
                <span style={{ color: '#1F1F1F' }}>Rs. {gst}</span>
              </div>
              {orderType === 'delivery' && (
                <div className="flex justify-between text-slate-500">
                  <span style={{ color: '#4A4A4A' }}>Delivery Charge</span>
                  <span style={{ color: '#1F1F1F' }}>{deliveryCharge === 0 ? 'FREE' : `Rs. ${deliveryCharge}`}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between uppercase tracking-wider text-[10px]" style={{ color: '#A5A58D' }}>
                  <span>Coupon Discount</span>
                  <span>-Rs. {discount}</span>
                </div>
              )}
              {redeemLoyalty && loyaltyValue > 0 && (
                <div className="flex justify-between uppercase tracking-wider text-[10px]" style={{ color: '#A5A58D' }}>
                  <span>Loyalty Discount</span>
                  <span>-Rs. {loyaltyValue}</span>
                </div>
              )}
              
              <div
                className="flex justify-between text-sm font-black pt-3"
                style={{
                  color: '#1F1F1F',
                  borderTop: '1px solid rgba(150,143,131,0.22)',
                }}
              >
                <span className="uppercase tracking-wider text-[11px] font-extrabold" style={{ color: '#6B6560' }}>Payable Total</span>
                <span className="text-base font-black">Rs. {payableAmount}</span>
              </div>
            </div>

            {error && (
              <div
                className="rounded-xl p-3 text-xs flex gap-1.5 items-center font-bold"
                style={{
                  background: 'rgba(158,42,43,0.1)',
                  border: '1px solid rgba(158,42,43,0.25)',
                  color: '#9E2A2B',
                }}
              >
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setHoveredSubmit(true)}
              onMouseLeave={() => setHoveredSubmit(false)}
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
                cursor: loading ? 'not-allowed' : 'pointer',
                background: loading
                  ? 'rgba(150,143,131,0.25)'
                  : (hoveredSubmit ? '#3A3A3A' : '#1F1F1F'),
                color: loading ? '#968F83' : '#FFFFFF',
                boxShadow: loading ? 'none' : '0 4px 12px rgba(31,24,12,0.15)',
              }}
            >
              <ShieldCheck className="w-4 h-4" />
              {loading ? 'Processing Transaction...' : `Authorize Rs. ${payableAmount}`}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};

export default Checkout;

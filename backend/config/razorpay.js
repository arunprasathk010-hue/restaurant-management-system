import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

let razorpayInstance = null;
let isRazorpayConfigured = false;

if (
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_ID !== 'mock_razorpay_key_id' &&
  process.env.RAZORPAY_KEY_SECRET &&
  process.env.RAZORPAY_KEY_SECRET !== 'mock_razorpay_key_secret'
) {
  try {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    isRazorpayConfigured = true;
    console.log('Razorpay configured successfully');
  } catch (error) {
    console.error('Error initializing Razorpay:', error.message);
  }
} else {
  console.log('Razorpay is not configured or using default mock variables. Using simulated payment gateway.');
}

export const createRazorpayOrder = async (amountInPaise, receiptId) => {
  if (isRazorpayConfigured && razorpayInstance) {
    return await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: receiptId
    });
  } else {
    // Return a mocked order response structure
    return {
      id: `order_mock_${Math.random().toString(36).substring(2, 15)}`,
      entity: 'order',
      amount: amountInPaise,
      amount_paid: 0,
      amount_due: amountInPaise,
      currency: 'INR',
      receipt: receiptId,
      status: 'created',
      attempts: 0,
      notes: [],
      created_at: Math.floor(Date.now() / 1000),
      isMock: true
    };
  }
};

export const verifyPaymentSignature = (orderId, paymentId, signature) => {
  if (isRazorpayConfigured) {
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(orderId + '|' + paymentId);
    const generatedSignature = hmac.digest('hex');
    return generatedSignature === signature;
  } else {
    // If mocking, verify automatically as long as fields are provided
    return !!(orderId && paymentId);
  }
};

export default razorpayInstance;

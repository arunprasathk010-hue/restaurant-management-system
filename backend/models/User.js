import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema({
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  isDefault: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['customer', 'admin', 'kitchen', 'cashier', 'delivery'],
    default: 'customer'
  },
  phone: { type: String, default: '' },
  loyaltyPoints: { type: Number, default: 0 },
  avatar: { 
    type: String, 
    default: function() {
      const colors = {
        admin: '968f83',
        kitchen: 'a5a58d',
        cashier: 'a49a87',
        delivery: '6b6560',
        customer: '1f1f1f'
      };
      const color = colors[this.role] || '1f1f1f';
      return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(this.name || 'User')}&backgroundColor=${color}`;
    }
  },
  addresses: [addressSchema]
}, {
  timestamps: true
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { isEmail } = require('validator');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: [isEmail, 'Invalid email'],
    },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false }, // select:false ukrywa hash
    role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },

    // do walidacji refresh tokena po stronie serwera (rotacja, unieważnianie)
    refreshTokenHash: { type: String, select: false, default: null },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.setRefreshTokenHash = async function (token) {
  const salt = await bcrypt.genSalt(10);
  this.refreshTokenHash = await bcrypt.hash(token, salt);
};

userSchema.methods.compareRefreshToken = function (token) {
  if (!this.refreshTokenHash) return Promise.resolve(false);
  return bcrypt.compare(token, this.refreshTokenHash);
};

module.exports = mongoose.model('User', userSchema);

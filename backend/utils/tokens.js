const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
const REFRESH_TTL = process.env.REFRESH_TOKEN_TTL || '7d';

function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    ACCESS_SECRET,
    { expiresIn: ACCESS_TTL }
  );
}

function signRefreshToken(user) {
  // refresh może być “opaque” (losowy), ale tu używamy JWT by mieć exp + sub
  return jwt.sign({ sub: user._id.toString() }, REFRESH_SECRET, {
    expiresIn: REFRESH_TTL,
  });
}

function verifyAccess(token) {
  return jwt.verify(token, ACCESS_SECRET);
}

function verifyRefresh(token) {
  return jwt.verify(token, REFRESH_SECRET);
}

function cookieOptions() {
  const secure = String(process.env.COOKIE_SECURE).toLowerCase() === 'true';
  const domain = process.env.COOKIE_DOMAIN || 'localhost';
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax', // przy HTTPS wymagane 'none'
    domain,
    path: '/api/auth',
  };
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccess,
  verifyRefresh,
  cookieOptions,
};

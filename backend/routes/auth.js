const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefresh,
  cookieOptions,
} = require('../utils/tokens');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, name, password } = req.body;
    if (!email || !name || !password)
      return res.status(400).json({ message: 'Email, imię i hasło są wymagane.' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Użytkownik z takim adresem e-mail już istnieje' });

    const user = await User.create({ email, name, password });

    // Auto-login po rejestracji (opcjonalnie)
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await user.setRefreshTokenHash(refreshToken);
    await user.save();

    res
      .cookie('refreshToken', refreshToken, cookieOptions())
      .status(201)
      .json({
        user: { id: user._id, email: user.email, name: user.name, role: user.role },
        accessToken,
      });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Błąd serwera.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email, imię i hasło są wymagane.' });

    const user = await User.findOne({ email }).select('+password +refreshTokenHash');
    if (!user) return res.status(401).json({ message: 'Nieprawidłowy adres e-mail lub hasło.' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Nieprawidłowy adres e-mail lub hasło.' });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await user.setRefreshTokenHash(refreshToken);
    await user.save();

    res
      .cookie('refreshToken', refreshToken, cookieOptions())
      .json({
        user: { id: user._id, email: user.email, name: user.name, role: user.role },
        accessToken,
      });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Błąd serwera.' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: 'Brak tokenu odświeżania.' });

    let payload;
    try {
      payload = verifyRefresh(token);
    } catch (e) {
      return res.status(401).json({ message: 'Nieprawidłowy lub wygasły token odświeżania.' });
    }

    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user) return res.status(401).json({ message: 'Nie znaleziono użytkownika.' });

    const match = await user.compareRefreshToken(token);
    if (!match) return res.status(401).json({ message: 'Token odświeżania nie pasuje (został unieważniony lub zmieniony).' });

    // Rotacja refresh tokena
    const newAccess = signAccessToken(user);
    const newRefresh = signRefreshToken(user);
    await user.setRefreshTokenHash(newRefresh);
    await user.save();

    res
      .cookie('refreshToken', newRefresh, cookieOptions())
      .json({ accessToken: newAccess });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Błąd serwera.' });
  }
});

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      // Spróbuj wyczyścić refresh token w bazie (jeśli był poprawny)
      try {
        const { sub } = verifyRefresh(token);
        const user = await User.findById(sub).select('+refreshTokenHash');
        if (user) {
          user.refreshTokenHash = null;
          await user.save();
        }
      } catch (_) {}
    }

    res
      .clearCookie('refreshToken', { ...cookieOptions(), expires: new Date(0) })
      .json({ message: 'Wylogowano pomyślnie.' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Błąd serwera.' });
  }
});

// GET /api/auth/me (protected)
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'Nie znaleziono użytkownika.' });
  res.json({ user: { id: user._id, email: user.email, name: user.name, role: user.role } });
});

module.exports = router;

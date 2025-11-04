import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './db.js';
import api from './routes/index.js';

const app = express();

// connect to Neon (Postgres)
await connectDB();

app.use(express.json());
app.use(cookieParser());
const defaultOrigins = ['http://localhost:3000', 'http://localhost:5173'];
const envOrigin = process.env.CLIENT_ORIGIN ? [process.env.CLIENT_ORIGIN] : [];
const allowedOrigins = Array.from(new Set([...envOrigin, ...defaultOrigins]));

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl) or from allowed dev origins
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.get('/', (req, res) => {
  res.json({ ok: true, message: 'API up' });
});

app.use('/api', api);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

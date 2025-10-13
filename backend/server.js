require('dotenv').config();
const express = require('express');
const connectDB = require('./db'); // upewnij się, że db.js też jest w backend

const app = express();
connectDB();

app.use(express.json());

// przykładowa trasa
app.get('/', (req, res) => {
  res.send('API działa');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

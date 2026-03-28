require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const morgan      = require('morgan');
const compression = require('compression');
const rateLimit   = require('express-rate-limit');
const path        = require('path');
const sequelize   = require('./config/database');
require('./models');

const app  = express();
const PORT = process.env.PORT || 5000;

// Trust Cloudflare's proxy (passes real client IP via CF-Connecting-IP / X-Forwarded-For)
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate limiting — works correctly behind Cloudflare with trust proxy enabled
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));
app.use('/api/auth/', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));

// Auth
app.use('/api/auth', require('./routes/auth'));

// User routes
app.use('/api/user/gallery',    require('./routes/user/gallery'));
app.use('/api/user/news',       require('./routes/user/news'));
app.use('/api/user/bookings',   require('./routes/user/bookings'));
app.use('/api/user/messages',   require('./routes/user/messages'));
app.use('/api/user/group-chat', require('./routes/user/groupChat'));

// Admin routes
app.use('/api/admin/gallery',    require('./routes/admin/gallery'));
app.use('/api/admin/news',       require('./routes/admin/news'));
app.use('/api/admin/bookings',   require('./routes/admin/bookings'));
app.use('/api/admin/users',      require('./routes/admin/users'));
app.use('/api/admin/group-chat', require('./routes/admin/groupChat'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', env: process.env.NODE_ENV }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

sequelize.authenticate()
  .then(() => {
    console.log('DB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });

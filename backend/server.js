import express from 'express'
import cors from 'cors'
import compression from 'compression'
import 'dotenv/config'
import connectDB from './configs/db.js'
import userRouter from './routes/userRoutes.js';
import chatRouter from './routes/chatRoutes.js';
import messageRouter from './routes/messageRoutes.js';
import creditRouter from './routes/creditRoutes.js';
import { stripeWebhooks } from './routes/webhooks.js';

const app = express()
await connectDB()

/* Middlewares */
import { apiLimiter } from './middlewares/rateLimiter.js';

const allowedOrigins = process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com']
    : ['http://localhost:5173', 'http://localhost:5174'];

app.use(cors({
    origin: function(origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// Compression for faster responses
app.use(compression())

app.use(express.json({ limit: '10mb' }));

// General API rate limiter (skip message routes - they have their own limiter)
app.use('/api', (req, res, next) => {
    if (req.path.startsWith('/message')) return next();
    apiLimiter(req, res, next);
});

// Webhook route (needs raw body - must be before json parser for this route)
app.post('/api/credit/webhook', express.raw({ type: 'application/json' }), stripeWebhooks);

// Routes
app.get('/', (req, res) => res.send("Server is Live"))
app.use('/api/user', userRouter)
app.use('/api/chat', chatRouter)
app.use('/api/message', messageRouter)
app.use('/api/credit', creditRouter)

// Global error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message
    });
});

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server is running on Port ${PORT}`);
})

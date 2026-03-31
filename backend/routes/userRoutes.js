import express from 'express';
import { getPublishedImages, getUser, loginUser, registerUser } from "../controllers/userControllers.js";
import { protect } from '../middlewares/auth.js';
import { registerValidation, loginValidation } from '../middlewares/validate.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const userRouter = express.Router();

userRouter.post('/register', authLimiter, registerValidation, registerUser)
userRouter.post('/login', authLimiter, loginValidation, loginUser)
userRouter.get('/data', protect, getUser)
userRouter.get('/published-images', protect, getPublishedImages)

export default userRouter;

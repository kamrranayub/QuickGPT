import express from 'express';
import { protect } from '../middlewares/auth.js';
import { imageMessageController, textMessageController, textMessageFallbackController } from '../controllers/messageControllers.js'
import { messageValidation, imageValidation } from '../middlewares/validate.js';

const messageRouter = express.Router()

messageRouter.post('/text', protect, messageValidation, textMessageController)
messageRouter.post('/text-fallback', protect, messageValidation, textMessageFallbackController)
messageRouter.post('/image', protect, imageValidation, imageMessageController)

export default messageRouter

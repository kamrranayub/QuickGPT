import express from "express";
import { createChat, getChat, deleteChat, renameChat, clearChat } from "../controllers/chatControllers.js";
import { protect } from "../middlewares/auth.js";

const chatRouter = express.Router();

chatRouter.post('/create', protect, createChat);
chatRouter.get('/get', protect, getChat);
chatRouter.post('/delete', protect, deleteChat);
chatRouter.post('/rename', protect, renameChat);
chatRouter.post('/clear', protect, clearChat);

export default chatRouter;

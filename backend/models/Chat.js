import mongoose from "mongoose";

const ChatSchema = new mongoose.Schema({
    userId: {type: String, ref:`User`, required: true},
    userName: {type: String, required: true},
    chatName: {type: String, required: true},
    messages: [{
        isImage: {type: Boolean, required: true},
        isPublished: {type: Boolean, default: false},
        role: {type: String, required: true},
        content: {type: String, required: true},
        timestamp: {type: Number, required: true}
    }]
}, {timestamps: true})

// Index for fast user chat queries
ChatSchema.index({ userId: 1, updatedAt: -1 })

const Chat = mongoose.model('Chat', ChatSchema)

export default Chat;
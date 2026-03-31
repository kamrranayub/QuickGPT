import Chat from "../models/Chat.js"

export const createChat = async (req, res) => {
    try {
        const userId = req.user._id
        const chatData = {
            userId,
            messages: [],
            chatName: "New Chat",
            userName: req.user.name
        }

        const chat = await Chat.create(chatData)
        res.json({ success: true, chat, message: "Chat created Successfully." })

    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const getChat = async (req, res) => {
    try {
        const userId = req.user._id
        const chats = await Chat.find({ userId }).sort({ updatedAt: -1 }).lean()

        res.json({ success: true, chats })

    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const deleteChat = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId } = req.body

        if (!chatId) {
            return res.status(400).json({ success: false, message: "Chat ID is required" })
        }

        const result = await Chat.deleteOne({ _id: chatId, userId })
        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: "Chat not found" })
        }

        res.json({ success: true, message: "Chat Deleted Successfully." })

    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const renameChat = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId, chatName } = req.body

        if (!chatId || !chatName) {
            return res.status(400).json({ success: false, message: "Chat ID and name are required" })
        }

        const chat = await Chat.findOneAndUpdate(
            { _id: chatId, userId },
            { chatName: chatName.slice(0, 50) },
            { new: true }
        )

        if (!chat) {
            return res.status(404).json({ success: false, message: "Chat not found" })
        }

        res.json({ success: true, chat, message: "Chat renamed successfully." })

    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const clearChat = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId } = req.body

        if (!chatId) {
            return res.status(400).json({ success: false, message: "Chat ID is required" })
        }

        const chat = await Chat.findOneAndUpdate(
            { _id: chatId, userId },
            { messages: [], chatName: "New Chat" },
            { new: true }
        )

        if (!chat) {
            return res.status(404).json({ success: false, message: "Chat not found" })
        }

        res.json({ success: true, chat, message: "Chat cleared successfully." })

    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

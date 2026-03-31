import axios from "axios"
import imagekit from "../configs/imageKit.js";
import Chat from "../models/Chat.js"
import User from "../models/User.js"
import openai from '../configs/openAi.js';


// Text Based AI chat Message Controller (Streaming)
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId, prompt } = req.body

        // Credit check
        if (req.user.credits < 1) {
            return res.status(403).json({
                success: false,
                message: "You don't have enough credits. Please purchase more."
            })
        }

        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            })
        }

        // Push user message
        chat.messages.push({
            role: "user",
            content: prompt,
            timestamp: Date.now(),
            isImage: false
        })

        // Build conversation history for context-aware responses
        const conversationHistory = chat.messages
            .filter(msg => !msg.isImage)
            .slice(-20)
            .map(msg => ({
                role: msg.role,
                content: msg.content
            }))

        // Auto-rename chat if this is the first message
        if (chat.messages.length === 1) {
            chat.chatName = prompt.slice(0, 40) + (prompt.length > 40 ? '...' : '')
        }

        // First try to get AI response BEFORE setting SSE headers
        // This way if Gemini fails (429 etc), we can send proper JSON error
        let stream
        try {
            stream = await openai.chat.completions.create({
                model: "gemini-2.5-flash",
                messages: conversationHistory,
                stream: true,
            })
        } catch (aiError) {
            console.error("Gemini API Error:", aiError.status, aiError.message)
            // Remove user message we pushed since AI failed
            chat.messages.pop()

            const statusCode = aiError.status || 500
            const message = statusCode === 429
                ? "AI rate limit reached. Please wait a few seconds and try again."
                : aiError.message || "AI service error"

            return res.status(statusCode).json({
                success: false,
                message
            })
        }

        // Now set SSE headers (only after we confirmed Gemini connection works)
        res.setHeader('Content-Type', 'text/event-stream')
        res.setHeader('Cache-Control', 'no-cache')
        res.setHeader('Connection', 'keep-alive')
        res.setHeader('X-Accel-Buffering', 'no')

        let fullResponse = ''

        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
                fullResponse += content
                res.write(`data: ${JSON.stringify({ content })}\n\n`)
            }
        }

        // Send done signal
        const reply = {
            role: 'assistant',
            content: fullResponse,
            timestamp: Date.now(),
            isImage: false
        }
        res.write(`data: ${JSON.stringify({ done: true, reply })}\n\n`)
        res.end()

        // Save to DB after streaming completes
        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({ _id: userId }, { $inc: { credits: -1 } })

    } catch (error) {
        console.error("Text message error:", error.message)
        if (res.headersSent) {
            res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`)
            res.end()
        } else {
            res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

// Non-streaming text fallback (for compatibility)
export const textMessageFallbackController = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId, prompt } = req.body

        if (req.user.credits < 1) {
            return res.status(403).json({
                success: false,
                message: "You don't have enough credits. Please purchase more."
            })
        }

        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            })
        }

        chat.messages.push({
            role: "user",
            content: prompt,
            timestamp: Date.now(),
            isImage: false
        })

        const conversationHistory = chat.messages
            .filter(msg => !msg.isImage)
            .slice(-20)
            .map(msg => ({
                role: msg.role,
                content: msg.content
            }))

        if (chat.messages.length === 1) {
            chat.chatName = prompt.slice(0, 40) + (prompt.length > 40 ? '...' : '')
        }

        const { choices } = await openai.chat.completions.create({
            model: "gemini-2.5-flash",
            messages: conversationHistory,
        })

        const reply = {
            ...choices[0].message,
            timestamp: Date.now(),
            isImage: false
        }

        res.json({ success: true, reply })

        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({ _id: userId }, { $inc: { credits: -1 } })

    } catch (error) {
        console.error("Text fallback error:", error.status, error.message)
        const statusCode = error.status || 500
        const message = statusCode === 429
            ? "AI rate limit reached. Please wait a few seconds and try again."
            : error.message
        res.status(statusCode).json({
            success: false,
            message
        })
    }
}

// Image Generation Message Controller
export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user._id;

        if (req.user.credits < 2) {
            return res.status(403).json({
                success: false,
                message: "You don't have enough credits to use this feature"
            })
        }

        const { prompt, chatId, isPublished } = req.body

        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            })
        }

        // Push user message
        chat.messages.push({
            role: "user",
            content: prompt,
            timestamp: Date.now(),
            isImage: false
        });

        // Auto-rename chat if first message
        if (chat.messages.length === 1) {
            chat.chatName = prompt.slice(0, 40) + (prompt.length > 40 ? '...' : '')
        }

        // Encode the prompt
        const encodedPrompt = encodeURIComponent(prompt)

        // Construct ImageKit AI generation URL (fixed whitespace issue)
        const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`;

        // Trigger Generation by Fetching from ImageKit
        const aiImageResponse = await axios.get(generatedImageUrl, {
            responseType: "arraybuffer"
        })

        // Convert to base64
        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, "binary").toString('base64')}`;

        // Upload to ImageKit Media Library
        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}`,
            folder: "quickgpt"
        })

        const reply = {
            role: 'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(),
            isImage: true,
            isPublished: isPublished || false
        }

        res.json({ success: true, reply })

        chat.messages.push(reply)
        await chat.save()

        await User.updateOne({ _id: userId }, { $inc: { credits: -2 } })

    } catch (error) {
        console.error("Image message error:", error.message)
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

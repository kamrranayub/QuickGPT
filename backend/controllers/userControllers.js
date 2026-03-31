import User from "../models/User.js"
import jwt from 'jsonwebtoken'
import bcrypt from "bcryptjs";
import Chat from "../models/Chat.js";

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    })
}

// Register
export const registerUser = async (req, res) => {
    const { email, name, password } = req.body  // 1. "request" → "password"

    try {
        const userExist = await User.findOne({ email })

        if (userExist) {
            return res.json({ success: false, message: "User Already Exists" })
        }

        const user = await User.create({ name, email, password })

        const token = generateToken(user._id)
        res.json({ success: true, token })  // 2. "ture" → "true"
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// Login
export const loginUser = async (req, res) => {
    const { email, password } = req.body  // 3. "request" → "password", removed "name"

    try {
        const user = await User.findOne({ email })
        if (user) {
            const isMatch = await bcrypt.compare(password, user.password)  // 4. "isMatches" → "isMatch"

            if (isMatch) {
                const token = generateToken(user._id);
                return res.json({ success: true, token })
            }
        }
        return res.json({ success: false, message: "Invalid Email or Password" })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// Get User
export const getUser = async (req, res) => {
    try {
        const user = req.user
        return res.json({ success: true, user })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

//API to get Published Images
export const getPublishedImages = async (req, res) => {
    try{
        const publishedImageMessages = await Chat.aggregate([
            {$unwind: "$messages"},
            {
                $match: {
                    "messages.isImage": true,
                    "messages.isPublished": true
                }
            },
            {
                $project: {
                    _id: 0,
                    imageUrl: "$messages.content",
                    userName: "$userName"
                }
            }
        ])
        res.json({success: true, images: publishedImageMessages.reverse()})
    }catch(error){
        res.json({success: false, message: error.message})
    }
}

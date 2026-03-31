import User from "../models/User.js";
import jwt from 'jsonwebtoken'

export const protect = async (req, res, next) => {
    let token = req.headers.authorization;

    try {
        if (token && token.startsWith('Bearer')) {
            token = token.split(' ')[1];  // 1. Extract token after "Bearer "
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)  // 2. "decode" → "decoded"
        const userId = decoded.id;

        const user = await User.findById(userId)

        if (!user) {  // 3. "User" (model) → "user" (variable)
            return res.json({ success: false, message: "Not Authorized! User have not been found" })
        }
        req.user = user;
        next()
    } catch (error) {
        res.status(401).json({ message: "Not authorized, token failed" })
    }
}
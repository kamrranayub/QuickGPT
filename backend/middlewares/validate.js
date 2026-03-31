import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg
        });
    }
    next();
};

// Registration validation rules
export const registerValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters'),
    validate
];

// Login validation rules
export const loginValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required'),
    validate
];

// Message validation rules
export const messageValidation = [
    body('chatId')
        .notEmpty().withMessage('Chat ID is required'),
    body('prompt')
        .trim()
        .notEmpty().withMessage('Prompt is required')
        .isLength({ min: 1, max: 4000 }).withMessage('Prompt must be between 1 and 4000 characters'),
    validate
];

// Image generation validation rules
export const imageValidation = [
    body('chatId')
        .notEmpty().withMessage('Chat ID is required'),
    body('prompt')
        .trim()
        .notEmpty().withMessage('Prompt is required')
        .isLength({ min: 1, max: 1000 }).withMessage('Prompt must be between 1 and 1000 characters'),
    body('isPublished')
        .optional()
        .isBoolean().withMessage('isPublished must be a boolean'),
    validate
];

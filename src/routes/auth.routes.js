import { register, verifyOtp, login, forgotPassword, resetPassword, logout} from "../controllers/auth.controller.js";
import express from "express"
import { authenticate } from "../middleware/auth.middleware.js";
import rateLimit from 'express-rate-limit';

const authLimiter  = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: " Too many request ...."
    }
})

const router = express.Router()



/**
 *  @swagger
 *    /api/auth/register:
 *     post:
 *        summary: register new user
 *        tags: [auth]
 *        responses: 
 *          201:
 *             description: Register new User
 */
router.post("/register", authLimiter,register);

/**
 *  @swagger
 *    /api/auth/verify-otp:
 *     post:
 *        summary: otp verification
 *        tags: [auth]
 *        responses: 
 *          201:
 *             description:  verify otp
 */
router.post("/verify-otp",authLimiter, verifyOtp);
/**
 *  @swagger
 *    /api/auth/login:
 *     post:
 *        summary: login User
 *        tags: [Auth]
 *        responses: 
 *          201:
 *             description:  login user
 */
router.post("/login",authLimiter, login);

/**
 *  @swagger
 *    /api/auth/forgot-password:
 *     post:
 *        summary: when user forgets password
 *        tags: [Auth]
 *        responses: 
 *          201:
 *             description:  forgot password
 */
router.post("/forgot-password", forgotPassword);

/**
 *  @swagger
 *    /api/auth/reset-password:
 *     post:
 *        summary: when user resets password
 *        tags: [Auth]
 *        responses: 
 *          201:
 *             description:  reset password
 */
router.post("/reset-password", resetPassword);


/**
 *  @swagger
 *    /api/auth/logout:
 *     post:
 *        summary: user logout
 *        tags: [Auth]
 *        responses: 
 *          201:
 *             description:  logout
 */
router.post("/logout", authenticate, logout);


export default router;


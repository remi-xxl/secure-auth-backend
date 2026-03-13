import jwt from "jsonwebtoken";
import User from "../models/user.model.js";


export const authenticate = async ( req,res, next) => {

    try {
        let token = req.cookies?.token;

        if(!token && req.headers.authorization?.startsWith("Bearer")){
            token = req.headers.authorization.split(" ")[1];

        }

        if(!token) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please log in"
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.userId).select("-password");

        if(!user) {
            res.status(401).json({
                success: false,
                message: "User no longer exists",
            });
        }

        if(!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "please verify your email first."
            });
        }

        req.user = user;

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Not authorized. Invalid token"
        });
    }
}


export const restictTo = (...roles) => {
    return (req,res,next) => {
        if(!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: " You do not have permissionto perform this action."
            });


        }
        next()
    };
};

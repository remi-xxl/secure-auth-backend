import * as  authService from "../services/auth.service.js";
import generateToken from "../utils/generateToken.js";




export const register = async (req,res,next) => {
    try {
        const { name, email, password } = req.body;
        const result = await authService.registerUser({ name, email, password});


        res.status(201).json({ success: true, ...result})
    } catch (error) {
        next(error); 
    }
}


export const verifyOtp = async (req,res,next) => {
try {

  const {email , otp } = req.body;

 const result = await authService.verifyOtp({email,otp});
 res.status(200).json({ success: true, ...result})
} catch (error) {
    next(error)
}
};


export const login = async (req,res,next) => {
    try {
        const { email, password} = req.body;

        const {user} = await authService.loginUser({email,password});

        const token = generateToken(res, user._id);

        res.status(200).json({
            success: true,
            message: "Logged in successfully.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.avatar,
                role: user.role,
            },
        });
    } catch (error) {
        next(error)
    }
}

export const logout = async (req,res,next) => {
try {
    res.cookie("token", "", {
        httpOnly: true,
        expires: new Date(0),
    });

    const result = authService.logoutUser();
    res.status(200).jsoon({
        success: true,
        ...result
    });
} catch (error) {
    next(error)
}
};

export const forgotPassword = async (req,res,next) => {
    try {
        const { email } = req.body;

        const result = await authService.forgotPassword({email});

        res.status(200).json({
            success: true,
            ...result
        })
    } catch (error) {
       next(error) 
    }
};

export const resetPassword = async (req,res,next) => {
    try {
        const { email, otp, newPassword} = req.body;
        const result = await authService.resetPassword({email,otp,newPassword})

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error)
    }
};





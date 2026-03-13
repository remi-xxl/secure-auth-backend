import * as userService from "../services/user.service.js"


export const getProfile = async (req,res,next) => {

    try {
        const result = await userService.getProfile(req.user._id);
        res.status(200).json({ success: true, ...result});
    } catch (error) {
        next(error)
    }
}

export const updateProfile = async (req,res,next) => {
try {
    const {name, email } =req.body;
    const result = await userService.updateProfile(req.user._id, {name, email});
    res.status(200).json({success: true, ...result});
} catch (error) {
    next(error)
}
}

export const  uploadAvatar = async (req,res,next) => {
    try {
       if(!req.file) {
        return res.status(400).json({
            success: false,
            message: "No image file provided ."
        })
       }
       const result = await userService.uploadAvatar(req.user._id, req.file.buffer);
       res.status(200).json({ success: true, ...result})
    } catch (error) {
        next(error)
    }
};

export const changePassword = async (req,res,next) => {
 try {
    const {currentPassword, newPassword} = req.body;

 const result =await userService.changePassword(req.user._id.toString(),{currentPassword, newPassword});
  res.status(200).json({success: true, ...result})  
 
 } catch (error) {
    next(error)
 }
}
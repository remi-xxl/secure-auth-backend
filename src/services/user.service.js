import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import cloudinary, { uploadToCloudinary } from "../config/cloudinary.js";
import AppError from "../utils/AppError.js";

export const getProfile = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) throw new AppError("User not found.", 404);
  return { user };
};

export const updateProfile = async (userId, { name, email }) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found.", 404);

  if (name) user.name = name;

  if (email && email !== user.email) {
    const emailTaken = await User.findOne({ email });
    if (emailTaken) throw new AppError("Email is already in use.", 400);
    user.email = email;
    user.isVerified = false;
  }

  await user.save();

  return {
    message: "Profile updated successfully.",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      isVerified: user.isVerified,
    },
  };
};

export const uploadAvatar = async (userId, fileBuffer) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found.", 404);

  if (user.avatar?.public_id) {
    await cloudinary.uploader.destroy(user.avatar.public_id);
  }

  const result = await uploadToCloudinary(fileBuffer);

  user.avatar = {
    url: result.secure_url,
    public_id: result.public_id,
  };

  await user.save();
  return { message: "Avatar uploaded successfully.", avatar: user.avatar };
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {

  const user = await User.findById(userId).select("+password");
  if (!user) throw new AppError("User not found.", 404);

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new AppError("Current password is incorrect.", 401);

  const isSame = await bcrypt.compare(newPassword, user.password);
  if (isSame) throw new AppError("New password cannot be the same as current password.", 400);

  user.password = newPassword;
  await user.save();

  return { message: "Password changed successfully." };
};



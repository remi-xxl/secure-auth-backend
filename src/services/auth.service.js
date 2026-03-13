import User from "../models/user.model.js";
import generateOtp from "../utils/generateOtp.js";
import sendEmail from "../utils/sendEmail.js";
import bcrypt from "bcryptjs";
import AppError from "../utils/AppError.js";

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser && existingUser.isVerified) {
    throw new AppError("Email is already registered.", 400);
  }

  const { rawOtp, hashedOtp, otpExpiry } = await generateOtp();

  if (existingUser && !existingUser.isVerified) {
    existingUser.name = name;
    existingUser.password = password;
    existingUser.otp = hashedOtp;
    existingUser.otpExpiry = otpExpiry;
    await existingUser.save();
    await sendOtpEmail(email, rawOtp);
    return { message: "OTP resent. Please verify your email." };
  }

  await User.create({ name, email, password, otp: hashedOtp, otpExpiry });
  await sendOtpEmail(email, rawOtp);

  return { message: "Registration successful. Please check your email for the OTP."};
};

export const verifyOtp = async ({ email, otp }) => {
  const user = await User.findOne({ email }).select("+otp +otpExpiry");

  if (!user) throw new AppError("User not found.", 404);
  if (user.isVerified) throw new AppError("Account already verified.", 400);
  if (user.otpExpiry < Date.now()) throw new AppError("OTP has expired. Please register again.", 400);

  const isMatch = await bcrypt.compare(otp, user.otp);
  if (!isMatch) throw new AppError("Invalid OTP.", 400);

  user.isVerified = true;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  return { message: "Email verified successfully. You can now log in." };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) throw new AppError("Invalid email or password.", 401);
  if (!user.isVerified) throw new AppError("Please verify your email before logging in.", 403);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError("Invalid email or password.", 401);

  return { user };
};

export const logoutUser = () => {
  return { message: "Logged out successfully." };
};

export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });

  if (!user) return { message: "If that email exists, an OTP has been sent." };

  const { rawOtp, hashedOtp, otpExpiry } = await generateOtp();
  user.otp = hashedOtp;
  user.otpExpiry = otpExpiry;
  await user.save();

  await sendOtpEmail(email, rawOtp, "reset");
  return { message: "If that email exists, an OTP has been sent." };
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({ email }).select("+otp +otpExpiry");

  if (!user) throw new AppError("User not found.", 404);
  if (user.otpExpiry < Date.now()) throw new AppError("OTP has expired. Please request a new one.", 400);

  const isMatch = await bcrypt.compare(otp, user.otp);
  if (!isMatch) throw new AppError("Invalid OTP.", 400);

  user.password = newPassword;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  return { message: "Password reset successful. You can now log in." };
};

const sendOtpEmail = async (email, otp, type = "verify") => {
  const isReset = type === "reset";

  await sendEmail({
    to: email,
    subject: isReset ? "Password Reset OTP" : "Verify Your Email",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
        <h2 style="color: #4F46E5;">
          ${isReset ? "Reset Your Password" : "Verify Your Email"}
        </h2>
        <p>Use the OTP below. It expires in <strong>10 minutes</strong>.</p>
        <div style="
          font-size: 36px;
          font-weight: bold;
          letter-spacing: 8px;
          color: #4F46E5;
          padding: 16px;
          background: #EEF2FF;
          border-radius: 8px;
          text-align: center;
        ">
          ${otp}
        </div>
        <p style="color: #6B7280; margin-top: 16px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
};
import otpGenerator from "otp-generator";
import bcrypt from "bcryptjs";



const generateOtp = async () => {

    const rawOtp = otpGenerator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        digits: true,
        specialChars: false,
    });

    const hashedOtp = await bcrypt.hash(rawOtp, 10);

    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    return { rawOtp, hashedOtp, otpExpiry}
}

export default generateOtp;
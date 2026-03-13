import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
  },

  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [6, "Password must be at least 6 characters"],
    select: false,      
  },
  avatar: {
    url: {
      type: String,
      default: "",
    },
    public_id: {
      type: String,
      default: "",
    },
  },
  isVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String, 
      select: false,  
    },
    otpExpiry: {
      type: Date,  
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "admin"], 
      default: "user",
    },

},{
        timeStamps: true
}


);

userSchema.pre("save", async function (next) {

    if(!this.isModified("password")) return next();


    this.password = await bcrypt.hash(this.password, 12);

    next();
});

userSchema.methods.comparePassword = async function( candiatePassword){
    return await bcrypt.compare(candiatePassword,this.password)
}


const User = mongoose.model("User", userSchema);

export default User;

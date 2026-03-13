import 'dotenv/config';
import express from 'express';
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit} from "express-rate-limit"
import  connectDB  from "./config/db.js"
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import authRoute from './routes/auth.routes.js'
import userRoute from './routes/user.routes.js'
import helmet from "helmet"


const app = express();
const PORT = process.env.PORT || 5000;


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        mesaage: "Too many requests, please try again later"
    },
    standardHeaders: true,
    legacyHeaders: false,
})

connectDB()


app.use( cors({
origin: process.env.CLIENT_URL || "http://localhost:3000",
credentials: true,
}));



app.use(express.json())

app.use(helmet())
app.use(express.urlencoded({ extended: true}));

app.use(cookieParser())

app.use(limiter);






app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/", (req, res) => {
   res.json({ sucess: true, message: " Secure Auth Api is running" });
});


app.use("/api/auth/", authRoute)
app.use("/api/user/", userRoute)





app.use((err, req, res, next) => {
  console.error("Error:", err?.message || err);

  const statusCode = err?.statusCode || 500;
  const message = err?.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
  });
});


app.listen(PORT, ( ) => {
    console.log(` Server running on http://localhost:${PORT}`)
});











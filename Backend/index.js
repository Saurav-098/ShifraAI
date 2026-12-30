dotenv.config()
import express from "express"
import dotenv from "dotenv"
import connectDB from "./Configs/connectDB.js"
import authRouter from "./Routes/auth.route.js"
import cookieParser from "cookie-parser"
import cors from 'cors'
import userRouter from "./Routes/user.route.js"
import assistantRouter from "./Routes/assistant.route.js"
import billingRouter from "./Routes/billing.route.js"

dotenv.config()

const app = express()
app.set("trust proxy", 1)

app.use(express.json())
app.use(cookieParser())

app.use("/api/assistant", cors(), assistantRouter)

const allowedOrigins = [
    "http://localhost:5173",
    process.env.CLIENT_URL,
].filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            origin.endsWith(".onrender.com")
        ) {
            return callback(null, true)
        }
        return callback(new Error("Not allowed by CORS"))
    },
    credentials: true
}))

app.get("/", (req,res)=>{
    res.json("Hello From Server")
})

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/billing", billingRouter)




const port =process.env.PORT
app.listen(port, ()=>{
    console.log(`Server is Listening port ${port}`)
    connectDB()
})
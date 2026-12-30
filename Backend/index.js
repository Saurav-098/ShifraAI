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
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}))

app.use(express.json())
app.use(cookieParser())



app.get("/", (req,res)=>{
    res.json("Hello From Server")
})

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/assistant", assistantRouter)
app.use("/api/billing", billingRouter)




const port =process.env.PORT
app.listen(port, ()=>{
    console.log(`Server is Listening port ${port}`)
    connectDB()
})
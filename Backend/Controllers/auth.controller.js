import { genToken } from "../Configs/token.js"
import User from "../models/user.model.js"


const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER)

const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "strict",
}

export const googleAuth = async(req,res)=>{
    try {
        const {name, email} = req.body
        if(!name || !email){
            return res.status(400).json({message: "Name and Email are required"})
        }
        let user = await User.findOne({email})
        if(!user){
            user = await User.create({
                name, email
            })
        }
        const token = await genToken(user._id)
        res.cookie("token",token,{
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        return res.status(200).json(user)
    } catch (error) {
        console.error("Google Auth Error:", error);

        return res.status(500).json({
            message: `Google auth error ${error}`
        })
    }
}

export const logout = async(req,res)=>{
    try {
        await res.clearCookie("token", cookieOptions)
        return res.status(200).json({message: 'LogOut Sucessfully'})
    } catch (error) {
        return res.status(500).json({
            message: `Logout failed  ${error}`
        })
    }
}
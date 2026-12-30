import express from "express"
import { isAuth } from "../Middleware/isAuth.js"
import { createOrder, getBillingHistory, verifyBilling } from "../Controllers/billing.controller.js"


const billingRouter = express.Router()


billingRouter.post("/order" , isAuth , createOrder)
billingRouter.post("/verify", isAuth , verifyBilling)
billingRouter.get("/history", isAuth, getBillingHistory)

export default billingRouter
import express from "express"
import { protectRoute } from "../middleware/auth.middleware"
import { addToCart, getCartRoute, removeAllFromCart, updateQuantity } from "../controllers/cart.controller";

const router =express.Router();

router.get("/", protectRoute, getCartRoute);

router.post("/", protectRoute, addToCart);

router.delete("/", protectRoute, removeAllFromCart);

router.put("/:id", protectRoute, updateQuantity); 

export default router;
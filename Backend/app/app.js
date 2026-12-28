import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "../src/routes/auth.route.js";
// import productRoutes from "../src/routes/product.route.js";
// import cartRoutes from "../src/routes/cart.route.js";
// import couponRoutes from "../src/routes/coupon.route.js";
// import paymentRoutes from "../src/routes/payment.route.js";

const app = express();

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

// Health check
app.get("/", (req, res) => {
	res.status(200).json({ message: "API is running" });
});

// Routes Middleware
app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/products", productRoutes);
// app.use("/api/v1/cart", cartRoutes);
// app.use("/api/v1/coupons", couponRoutes);
// app.use("/api/v1/payments", paymentRoutes);
// app.use("/api/v1/analytics") assignment 2

export default app;

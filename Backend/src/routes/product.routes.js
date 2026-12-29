import express from "express";
import {adminRoute, protectRoute}  from "../middleware/auth.middleware.js";
import { createProducts, deleteProduct,
     getAllProducts, getFeaturedProducts, 
     getProductsByCategories, getRecommendedProducts,
     toggleFeaturedProduct, updateProduct } from "../controllers/product.controller.js";

const router = express.Router();

router.get("/",protectRoute, adminRoute, getAllProducts);

router.get("/featured", getFeaturedProducts);

router.get("/category/:category", getProductsByCategories);

router.get("/recommendation", getRecommendedProducts);

router.post("/", protectRoute, adminRoute, createProducts);

router.patch("/:id", protectRoute, adminRoute, toggleFeaturedProduct);

router.delete("/:id", protectRoute, adminRoute, deleteProduct);

router.patch("/:id",protectRoute,adminRoute,updateProduct)

export default router
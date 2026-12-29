import {redis} from "../config/redis.js"
import cloudinary from "../config/cloudinary.js"
import productModel from "../models/product.model.js" 


export const getAllProducts = async(req,res)=>{
    try {
        const products = await productModel.find({});
        return res.status(200).json({products});
    } catch (error) {
        console.log("Error in get all products controller", error.message);
        res.status(500).json({message:error.message});
    }
};


export const getFeaturedProducts = async(req,res)=>{};


export const getProductsByCategories = async(req,res)=>{};


export const getRecommendedProducts = async(req,res)=>{};


export const createProducts = async(req,res)=>{};


export const toggleFeaturedProduct = async(req,res)=>{};


export const deleteProduct = async(req,res)=>{};

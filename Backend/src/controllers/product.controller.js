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


export const getFeaturedProducts = async(req,res)=>{
    try {
        
        let featuredProduct = await redis.get("featured_products");

        if(featuredProduct){
            return res.status(200).json(JSON.parse(featuredProduct));
        }

        featuredProduct = await productModel.find({isFeatured:true}).lean();

        if(!featuredProduct){
            return res.status(404).json({message:"No featured Product found"});
        }

        await redis.set("featured_products", JSON.stringify(featuredProduct));

        res.status(200).json({featuredProduct})

    } catch (error) {
        console.log("Error in featured Product controller", error.message);
        res.status(500).json({message:error.message})
    }
};


export const getProductsByCategories = async(req,res)=>{
    try {
        
        const {category} = req.params;

        const products = await productModel.find({category});

        res.status(200).json({products});

    } catch (error) {
        console.log("Error in getProductsByCategories controller", error.message);
        res.status(500).json({message:error.message})
    }
};


export const getRecommendedProducts = async(req,res)=>{
    try {

       const {productId, category} = req.query;

       let selectedCategory = category;
       let excludeProductId = null;

       if(productId){
        const currentProduct = await productModel.findById(productId);

        if(!currentProduct){
            return res.status(400).json({
                message:"Product not found"
            })
        }

        selectedCategory = currentProduct.category;
        excludeProductId = currentProduct._id

       }

       const pipeline = [];

       if(selectedCategory){
        const matchCondition = {category:selectedCategory}

        if(excludeProductId){
            matchCondition._id = {
                $ne:excludeProductId
            }
        }

       pipeline.push({
            $match:matchCondition
        })

       };

       pipeline.push({
        $sample:{
            size:4
        }
       },{
        $project:{
             _id: 1,
             name: 1,
             image: 1,
             price: 1,
             description: 1,
             category: 1
        }
       }
    );

     const products = await productModel.aggregate(pipeline);

        return res.status(200).json({
            category: selectedCategory || "All Categories",
            count: products.length,
            products
        });

    } catch (error) {
        console.log("Error in getRecommendedProducts controller", error.message);
        res.status(500).json({message:error.message})
    }
};


export const createProducts = async(req,res)=>{
    try {
        
        const {name , description, price, image, category} = req.body;

        if(!name || !description || !price || !category){
            return res.status(400).json({
                message:"All fields are required",
            })
        }

        const productExist = await productModel.findOne({name});

        if (productExist) {
            return res.status(409).json({
                message: "Product already exists"
            });
        }


        let cloudinaryResponse = null;

        if(image){
        cloudinaryResponse = await cloudinary.uploader.upload(image,{
            folder:"products"
        })};

        const product = await productModel.create({
            name,
            description,
            price,
            image:cloudinaryResponse?.secure_url || "",
            imagePublicId: cloudinaryResponse?.public_id || "",
            category
        })

        res.status(201).json(product);

    } catch (error) {
        console.log("Error in create Product controller", error.message);
        res.status(500).json({message:error.message})
    }
};


export const toggleFeaturedProduct = async(req,res)=>{
    try {
        
        const product = await productModel.findById(req.params.id);

        if(product){
            product.isFeatured = !product.isFeatured;

            const updatedProduct = await product.save();

            await updatedFeaturedProductCache();

            res.json(updatedProduct)
        }

    } catch (error) {
        console.log("Error in toggleFeaturedProduct controller", error.message);
        res.status(500).json({message:error.message})
    }
};

export const updateProduct = async(req,res)=>{
    try {
        
        const {id} = req.params;
        const { name, description, price, category, image } = req.body;

        const product = await productModel.findById(id);

        if(!product){
            return res.status(404).json({
                message:"Product not found"
            })
        }

        if(image){
            const cloudinaryResponse = await cloudinary.uploader.upload(image,{
                folder:"products"
            })

            const oldImagePublicId = product.imagePublicId

            product.image = cloudinaryResponse.secure_url;
            product.imagePublicId = cloudinaryResponse.public_id;

            if(oldImagePublicId){
                try {
                    await cloudinary.uploader.destroy(oldImagePublicId)
                } catch (error) {
                   console.error("Old image deletion failed:", error.message); 
                }
            }

        }

        product.name = name ?? product.name;
        product.description = description ?? product.description;
        product.price = price ?? product.price;
        product.category = category ?? product.category;

        await product.save();

        return res.status(200).json(product);

    } catch (error) {
        console.log("Error in updateProduct  controller", error.message);
        res.status(500).json({message:error.message})
    }
}

export const deleteProduct = async(req,res)=>{
    try {
        
        const {id} = req.params;

        const product = await productModel.findById(id);

        if(!product){
            return res.status(400).json({
                message:"Product not found"
            })
        }

         // Delete image from Cloudinary
        if(product.imagePublicId){
            await cloudinary.uploader.destroy(product.imagePublicId)
        }

        // Delete product from MongoDB
        await productModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.log("Error in create Product controller", error.message);
        res.status(500).json({message:error.message})
    }
};


const updatedFeaturedProductCache = async(req,res)=>{
    try {
        
        const featureProducts = await productModel.find({isFeatured:true}).lean();

        await redis.set("featured_products", JSON.stringify(featureProducts))

    } catch (error) {
        console.log("Error in updatedFeaturedProductCache function", error.message);
    }
}
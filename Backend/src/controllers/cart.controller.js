import productModel from "../models/product.model";


export const getCartRoute = async(req,res)=>{
    try {
        
        const products = await productModel.find({_id:{$in:req.user.cartItems}});

        const cartItems = products.map((product)=>{
            const item = req.user.cartItems.find((cartItem)=>cartItem.id === product.id);
            return{
                ...product.toJSON(),
                quantity:item.quantity
            }
        })

        res.json({cartItems});

    } catch (error) {
        console.log("Error in getCartRoute controller", error.message);
        res.status(500).json({message:error.message})
    }
}


export const addToCart = async(req,res)=>{
    try {
        
    } catch (error) {
        console.log("Error in getCartRoute controller", error.message);
        res.status(500).json({message:error.message})
    }
}


export const removeAllFromCart = async(req,res)=>{
    
}


export const updateQuantity = async(req,res)=>{
    
}
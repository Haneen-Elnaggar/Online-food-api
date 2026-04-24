const asyncHandler = require('express-async-handler')

const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const Coupon = require('../models/couponModel');
const ApiError = require('../utills/apiError');

const calcTotalPrice = (cart)=>{
    let totalPrice = 0;
    cart.cartItems.forEach(item => {
        totalPrice += (item.price * item.quantity)    
    });
    cart.totalCartPrice = totalPrice;
    cart.totalPriceAfterDiscount = undefined;
    return totalPrice;
}

// @desc   add product to cart
// @route  POST /api/cart
// access  private/ user
exports.addProductToCart = asyncHandler(async(req,res,next)=>{
    const {productId} = req.body
    const product = await Product.findById(productId);
    if(!product){
        return next(new ApiError(`No product for this id: ${productId}`,404));
    }

    // 1- get cart for logged user
    let cart = await Cart.findOne({user:req.user._id});
    // 2- if cart doesn't exist => create cart for logged user with product
    if(!cart){
        cart = await Cart.create({
            user:req.user._id,
            cartItems:[{product:productId,price:product.price}]
        });
    }
    else{
        const productIndex = cart.cartItems.findIndex(item=> item.product.toString() === productId)
        if(productIndex >-1){
            // if product exist in cart, update product quantity
            const cartItem = cart.cartItems[productIndex];
            cartItem.quantity +=1;
            cart.cartItems[productIndex] = cartItem;
        }
        else{
            // if product not exist in cart, push product to cartItems array
            cart.cartItems.push({product:productId,price:product.price});
        }
    }
    // 3- calculate total price
    calcTotalPrice(cart);

    await cart.save();
    res.status(200).json({status:"success",message:"product was added to cart successfully",numberOfCartItems:cart.cartItems.length,data:cart});
});



// @desc   get logged user cart
// @route  GET /api/cart
// access  private/ user
exports.getLoggedUserCart = asyncHandler(async(req,res,next)=>{
    const cart = await Cart.findOne({user:req.user._id});
    if(!cart){
        return next(new ApiError(`No cart for this user id ${req.user._id}`,404));
    }
    res.status(200).json({status:"success", numberOfCartItems:cart.cartItems.length, data:cart});
});


// @desc   remove specific cart item
// @route  DELETE /api/cart/:itemId
// access  private/ user
exports.removeSpecificCartItem = asyncHandler(async(req,res,next)=>{
    // find logged user cart and update with $pull
    const cart = await Cart.findOneAndUpdate(
        {user:req.user._id},
        {
            $pull:{cartItems:{_id:req.params.itemId}}
        },
        {new:true}
    );
    // check if cart exist
    if(!cart){
        return next(new ApiError(`No cart for this user id ${req.user._id}`,404));
    }
    // calc total price 
    calcTotalPrice(cart);
    await cart.save()
    res.status(200).json({status:"success", numberOfCartItems:cart.cartItems.length, data:cart});
});


// @desc   clear cart
// @route  DELETE /api/cart
// access  private/ user
exports.clearCart = asyncHandler(async(req,res)=>{
    await Cart.findOneAndDelete({user:req.user._id});
    res.status(204).send();
});

// @desc   update cart item quantity
// @route  PUT /api/cart/:itemId
// access  private/ user
exports.updateCartItemQuantity = asyncHandler(async(req,res,next)=>{
    const {quantity} = req.body;
    // find logged user cart
    const cart = await Cart.findOne({user:req.user._id});
    // check if cart exist
    if(!cart){
        return next(new ApiError(`No cart for this user id ${req.user._id}`,404));
    }
    // find index of product in itemIndex
    const itemIndex = cart.cartItems.findIndex((item)=> item._id.toString() === req.params.itemId);
    // if item index > -1 ==> update quntity
    if(itemIndex > -1){
        const cartItem = cart.cartItems[itemIndex];
        cartItem.quantity = quantity;
        cart.cartItems[itemIndex] = cartItem;
    }
    else{
        return next(new ApiError(`There is no item for this id: ${req.params.itemId}`,404));

    }
    // calc total price 
    calcTotalPrice(cart);
    await cart.save();
    res.status(200).json({status:"success", numberOfCartItems:cart.cartItems.length, data:cart});

});


// @desc   apply coupon
// @route  PUT /api/cart
// access  private/ user
exports.applyCoupon = asyncHandler(async(req,res,next)=>{
    // 1- get coupon by it's name
    const coupon = await Coupon.findOne({name:req.body.name , expire:{$gt:Date.now()}})

    if(!coupon){
        return next(new ApiError(`Coupon is invalid or expired`,404));
    }
    // 2- get logged user cart to get total cart price
    const cart = await Cart.findOne({user:req.user._id});
    if(!cart){
        return next(new ApiError(`No cart for this user id ${req.user._id}`,404));
    }

    const totalPriceBeforeDiscount = cart.totalCartPrice;
    // 3- calculate price after discount 
    const totalPriceAfterDiscount = totalPriceBeforeDiscount - (totalPriceBeforeDiscount * (coupon.discount)/100).toFixed(2);
    cart.totalPriceAfterDiscount = totalPriceAfterDiscount;

    await cart.save();
    res.status(200).json({status:"success", numberOfCartItems:cart.cartItems.length, data:cart});
});


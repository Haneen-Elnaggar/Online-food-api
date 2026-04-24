const asyncHandler = require('express-async-handler');

const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const {getDistanceAndTimeDelivary} = require('./delivaryService');
const factory = require('./handlerFactory');
const ApiError = require('../utills/apiError');

// @desc   create cash order
// @route  GET /api/orders/:cartId
// access  public/ (logged user)
exports.createCashOrder =asyncHandler(async(req,res,next)=>{
    // 1- get cart by cartId in params , check if not exist => err
    const cart = await Cart.findById(req.params.cartId);
    if(!cart){
        return next (new ApiError(`No cart for this cart id: ${req.params.cartId}`,404));
    }

    // check if cart belong to logged user
    if(cart.user._id.toString() !== req.user._id.toString()){
        return next (new ApiError(`this cart not belong to you`,404));
    }
    // 2- get user location from body 
    const userLocation = req.body.userLocation; // like [31.2, 30.9]

    // 3- get distanceInKm, durationInMinutes 
    const {distanceInKm,durationInMinutes} = await getDistanceAndTimeDelivary(userLocation);
    if (!distanceInKm || !durationInMinutes){
        return next(new ApiError("Invalid delivery calculation", 400));
    }
    // 4- check delivary zone 
    if(distanceInKm > 30){
        return next(new ApiError('Out Of Delivary Zone',400));
    }
    // 5- delivary fee logic 
    const shippingPrice = 15 + Math.ceil(distanceInKm / 5)*6       //An additional 6 EGP is added for every 5km

    // 5- get cart price and check on coupon 
    const cartPrice = cart.totalPriceAfterDiscount? cart.totalPriceAfterDiscount : cart.totalCartPrice;

    // 6- total order price 
    const totalOrderPrice = cartPrice + shippingPrice;

    // 7- create order and send status
    const order = await Order.create({
        user:req.user._id,
        cartItems:cart.cartItems,
        shippingAddress:req.body.shippingAddress,
        deliveryTime:durationInMinutes,
        shippingPrice,
        totalOrderPrice
    })
    //8-  After creating order , decrement product quantity
    if(order){
        const bulkOptions = cart.cartItems.map((item)=>({
            updateOne:{
                filter:{_id:item.product},
                update:{$inc:{quantity: -item.quantity}}
            }
        }))
        await Product.bulkWrite(bulkOptions,{});
    }
    // 9- clear cart depend on cartId
    await Cart.findByIdAndDelete(req.params.cartId);

    res.status(201).json({status:"success",data:order, distanceInKm, durationInMinutes});
});



// @desc   get list of orders
// @route  GET /api/orders/
// access  public/ (logged user)
exports.getAllOrders =factory.getAll(Order);

exports.filterOrdersForLoggedUser =asyncHandler(async(req,res,next)=>{
    if(req.user.role === 'user'){
        req.filterObj = {user:req.user._id}
    }
    next()
})


// @desc   get specific order
// @route  GET /api/orders/:id
// access  public/ (logged user)
exports.getOrder =factory.getOne(Order);


// @desc   update order status
// @route  GET /api/orders/:id
// access  public/ admin-manager
exports.updateOrderStatus =asyncHandler(async(req,res,next)=>{
    const order = await Order.findById(req.params.id)
    if(!order){
        return next (new ApiError(`No order for this id: ${req.params.id}`,404));
    }
    order.status = req.body.status;
    await order.save();
    res.status(200).json({status:"success",data:order});
});

// @desc   update order to paid
// @route  GET /api/orders/:id
// access  public/ admin-manager
exports.updateOrderToPaid =asyncHandler(async(req,res,next)=>{
    const order = await Order.findById(req.params.id)
    if(!order){
        return next (new ApiError(`No order for this id: ${req.params.id}`,404));
    }
    order.isPaid = true;
    await order.save();
    res.status(200).json({status:"success",data:order});
});


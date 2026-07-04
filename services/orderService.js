const asyncHandler = require('express-async-handler');
const stripe = require('stripe')(process.env.STRIPE_SECRET)

const Order = require('../models/orderModel');
const User = require('../models/userModel');
const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const {getDistanceAndTimeDelivary} = require('./delivaryService');
const factory = require('./handlerFactory');
const ApiError = require('../utills/apiError');

// @desc   create cash order
// @route  GET /api/orders/:cartId
// access  protected/ (logged user)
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
    console.log(req.body);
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
        totalOrderPrice,

        deliveryLocation:{
            lat:userLocation[0],
            lng:userLocation[1]
        }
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


// @desc   assign driver
// @route  PUT /api/orders/:id/assign-driver
// access  public/ (admin/manager)
exports.assignDriver = asyncHandler(async(req,res,next)=>{
    const order = await Order.findById(req.params.id);

    if(!order){
        return next(new ApiError('order not found',404));
    }

    const driver = await User.findById(req.body.driverId);

    if(! driver){
        return next(new ApiError('Driver not found',404));
    }
    if(driver.role !== 'driver'){
        return next(new ApiError('User selected not driver',404));
    }

    order.driver = driver._id;
    await order.save();

    res.status(200).json({status:'success',data:order});
});

// @desc   get list of orders
// @route  GET /api/orders/
// access  protected/ (logged user)
exports.getAllOrders =factory.getAll(Order);

exports.filterOrdersForLoggedUser =asyncHandler(async(req,res,next)=>{
    if(req.user.role === 'user'){
        req.filterObj = {user:req.user._id}
    }
    next()
})


// @desc   get specific order
// @route  GET /api/orders/:id
// access  protected/ (logged user)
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

// @desc   get checkout session from stripe and send it as response
// @route  GET /api/orders/checkout-session/cartId
// access  protected/ (logged user)
exports.checkoutSession = asyncHandler(async(req,res,next)=>{
    // 1- get cart depend on cartId
    const cart = await Cart.findById(req.params.cartId);
    if(!cart){
        return next(new ApiError(`No cart for this id: ${req.params.cartId}`,404));
    }

    if(cart.user._id.toString() !== req.user._id.toString()){
        return next(new ApiError(`This cart not belong to you `,404));
    }

    const userLocation = req.body.userLocation;

    const {distanceInKm,durationInMinutes}= await getDistanceAndTimeDelivary(userLocation);

    if(! distanceInKm || !durationInMinutes){
        return next(new ApiError('invalid delivery calculation'));
    }

    if(distanceInKm > 30){
        return next(new ApiError('out of delivery zone',400));
    }

    const shippingPrice = 15 + Math.ceil(distanceInKm / 5)*6       //An additional 6 EGP is added for every 5km
    const cartPrice = cart.totalPriceAfterDiscount? cart.totalPriceAfterDiscount : cart.totalCartPrice;
    const totalOrderPrice = cartPrice + shippingPrice;

    const session = await stripe.checkout.sessions.create({
        line_items:[{
            price_data:{
                currency:'egp',
                product_data:{
                    name:`Order for ${req.user.name}`
                },
                unit_amount:totalOrderPrice*100,
            },
            quantity:1
        }],
        mode:'payment',
        success_url:`${req.protocol}://${req.get('host')}/orders`,
        cancel_url :`${req.protocol}://${req.get('host')}/cart`,
        client_reference_id:req.params.cartId,
        metadata:req.body.shippingAddress
    })

    res.status(200).json({status:"success",session});
});

// make refactor of calc totalOrderPrice by location
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.ObjectId,
        ref:'User',
        required:[true,'user is required ']
    },
    cartItems:[
        {
            product:{
                type:mongoose.Schema.ObjectId,
                ref:'Product'
            },
            quantity:{
                type:Number,
                default:1
            },
            price:Number
        }
    ],
    status:{
        type:String,
        enum:['in progress','completed','out of delivery','delivered','canceled','refunded']
    },
    shippingPrice:Number,
    totalOrderPrice:Number,
    paymentMethod:{
        type:String,
        enum:['cash','card'],
        default:'cash'
    },
    isPaid:{
        type:Boolean,
        default:false
    },
    shippingAddress:{
        details:String,
        phone:String,
        city:String
    },
    deliveryTime:Number,
    driver:{
        type:mongoose.Schema.ObjectId,
        ref:'User'
    },
    deliveryLocation:{
        lat:Number,
        lng:Number
    },
    customerCurrentLocation:{
    lat:Number,
    lng:Number
    },
    driverCurrentLocation:{
        lat:Number,
        lng:Number
    }
},{timestamps:true});

orderSchema.pre(/^find/,function(){
    this.populate({path:'user',select:'name phone'})
    .populate({
        path: 'driver',
        select: 'name phone'
    })
    .populate({path:'cartItems.product',select:'name'});
})

module.exports = mongoose.model('Order',orderSchema);
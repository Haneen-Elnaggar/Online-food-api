const mongoose = require('mongoose');


const cartSchema = new mongoose.Schema({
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
    totalCartPrice:Number,
    totalPriceAfterDiscount:Number,
    user:{
        type:mongoose.Schema.ObjectId,
        ref:'User'
    }
},
{timestamps: true});

cartSchema.pre(/^find/,function(){
    this.populate({path:'user',select:'name phone'})
        .populate({path:'cartItems.product',select:'name'});
})

module.exports = mongoose.model('Cart',cartSchema);
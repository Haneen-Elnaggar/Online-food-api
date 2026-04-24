const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'Name of coupon is required'],
        unique:[true,'Name of coupon must be unique'],
        trim:true
    },
    expire:{
        type:Date,
        required:[true,'Coupon expire date is required']
    },
    discount:{
        type:Number,
        required:[true,'Coupon discount value required']
    }
},
{timestamps: true});

module.exports = mongoose.model('Coupon',couponSchema);
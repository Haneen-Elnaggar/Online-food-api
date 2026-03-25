const mongoose = require('mongoose');

// create schema
const categorySchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'category name required'],
        unique:[true,'category name must br unique'],
        minLength:[3,'too short category name'],
        maxLength:[50,'too long category name']
    },
    slug:{
        type:String,
        lowercase:true,
    },
    order_num:{
        type:Number,
        required:[true,'category must have order number']
    },
},
{ timestamps:true}
);

// create model
const categoryModel = mongoose.model('Category' , categorySchema);

module.exports = categoryModel;
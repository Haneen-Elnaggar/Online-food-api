const mongoose = require('mongoose');

// create schema
const categorySchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'category name required'],
        unique:[true,'category name must be unique'],
        trim:true,      //removing leading and trailing whitespace
        minLength:[3,'too short category name'],
        maxLength:[32,'too long category name']
    },
    slug:{
        type:String,
        lowercase:true,
    },
    order_num:{
        type:Number,
        required:[true,'category must have order number'],
        unique:[true,'category order_num must be unique'],
    },
},
{ timestamps:true}
);

// create model
module.exports =mongoose.model('Category' , categorySchema);
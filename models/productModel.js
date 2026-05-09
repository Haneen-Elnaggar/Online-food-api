const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'product name required'],
        unique:[true,'product name must be unique'],
        trim:true,      //removing leading and trailing whitespace
        minLength:[1,'Too short product name'],
        maxLength:[32,'Too long product name']
    },
    slug:{
        type:String,
        lowercase:true
    },
    description:{
        type:String,
        required:[true,'product description is required'],
        minLength:[10,'Too short product description']
    },
    quantity:{
        type:Number,
        required:[true,'product quantity is required']
    },
    price:{
        type:Number,
        required:[true,'product price is required'],
        max:[20000,'Too much product price']
    },
    size:{
        type:String,
        enum:["small","medium","large"],
        required:[true,'product size required']
    },
    pieces:[
        {
            name:{
                type:String,
                required:[true,'name of pieces required'],
                trim:true
            },
            pieceQuantity:{
                type:Number,
                required:[true,'piece quantity is required'],
                min:[1,'the minimum quantity of piece is 1']
            }
        }
    ],
    category:{
        type:mongoose.Schema.ObjectId,
        ref:'Category',
        required:[true,'product must belong to category']
    },
    imageCover:{
        type:String,
        required:[true,'product image cover is required']
    },
    images:[String]
},
{
    timestamps:true
});

const setImageUrl = (doc)=>{
    if(doc.imageCover){
        const imageUrl = `${process.env.BASE_URL}/products/${doc.imageCover}`;
        doc.imageCover = imageUrl;
    }
    if(doc.images){
        const imagesList =[];
        doc.images.forEach((image) => {
            const imageUrl = `${process.env.BASE_URL}/products/${image}`;
            imagesList.push(imageUrl);
        });
        doc.images = imagesList;
    }
}

productSchema.post('init',(doc)=>{
    setImageUrl(doc);
});

productSchema.post('save',(doc)=>{
    setImageUrl(doc);
});
productSchema.pre(/^find/,function(){
    this.populate({path:'category',select:'name'});
})

module.exports = mongoose.model('Product',productSchema);
const slugify = require('slugify');
const asyncHandler = require('express-async-handler');

const ApiError = require('../utills/apiError');
const Product = require('../models/productModel');


//@desc     create product
//@route    POST /api/products
//access    private
exports.createProduct = asyncHandler(async(req,res)=>{
    if(req.body.name){
        req.body.slug = slugify(req.body.name);
    }
    const product = await Product.create(req.body);
    res.status(201).json({data:product});
});

//@desc     get list of products
//@route    GET /api/products
//access    public
exports.getProducts = asyncHandler(async(req,res)=>{
    const page = req.query.page *1 || 1;
    const limit = req.query.limit *1 || 5;
    const skip = (page -1)* limit;

    const products = await Product.find({}).skip(skip).limit(limit).populate({path:'category'});
    res.status(200).json({results: products.length, page, data:products});
});


//@desc     get specific product
//@route    GET /api/products/:id
//access    public
exports.getProduct = asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    const product = await Product.findById(id);
    if(!product){
        return next(new ApiError(`No product for this id: ${id}`,404));
    }
    res.status(200).json({data:product});
});

//@desc     update specific product
//@route    PUT /api/products/:id
//access    private
exports.updateProduct = asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    if(req.body.name)   req.body.slug = slugify(req.body.name);
    const product = await Product.findOneAndUpdate({_id:id}, req.body, {new: true});
    if(!product){
        return next(new ApiError(`No product for this id: ${id}`,404));
    }
    res.status(200).json({data:product});
});

//@desc     delete specific product
//@route    DELETE /api/products/:id
//access    private
exports.deleteProduct = asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    const product = await Product.findByIdAndDelete(id);

    if(!product){
        return next(new ApiError(`No product for this id: ${id}`,404));
    }
    res.status(204).send();
});

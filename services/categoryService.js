const slugify = require('slugify')
const asyncHandler = require("express-async-handler");

const Category = require('../models/categoryModel');
const ApiError = require('../utills/apiError');

// @desc   create category
// @route  POST /api/categories
// access  private
exports.createCategory = asyncHandler(async(req,res)=>{
    const {name, order_num} = req.body;
    const category = await Category.create({name,order_num, slug: slugify(name)});
    res.status(201).json({data: category});
    
});


// @desc   get list of categories
// @route  GET /api/categories
// access  public
exports.getCategories = asyncHandler(async(req,res)=>{
    // pagination
    const page = req.query.page *1 || 1;
    const limit = req.query.limit *1 || 5;
    const skip = (page - 1)*limit;

    const categories = await Category.find({}).skip(skip).limit(limit);
    res.status(200).json({results: categories.length, page, data: categories});
});

// @desc   get specific category
// @route  GET /api/categories/:id
// access  public
exports.getCategory = asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    const category = await Category.findById(id);
    if(!category){
        return next(new ApiError(`No category for this id :${id}`,404));
    }
    res.status(200).json({data:category});
});

// @desc   update specific category
// @route  PUT /api/categories/:id
// access  private
exports.updateCategory= asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    const {name} = req.body;

    const category = await Category.findOneAndUpdate(
        {_id:id},
        {name,slug:slugify(name)},
        {new:true}
    );
    if(!category){
        return next(new ApiError(`No category for this id :${id}`,404));
    }
    res.status(200).json({data:category});
});

//@desc     delete specific category
//@route    DELETE /api/categories/:id
//@access   private
exports.deleteCategory = asyncHandler(async(req,res,next)=>{
    const {id}= req.params;
    const category = await Category.findByIdAndDelete(id);

    if(!category){
        return next(new ApiError(`No category for this id :${id}`,404));
    }
    res.status(204).send();
});



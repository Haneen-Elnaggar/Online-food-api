const asyncHandler = require('express-async-handler');
const {v4:uuidv4} = require('uuid');
const sharp = require('sharp');

const Category = require('../models/categoryModel');
const factory = require('./handlerFactory');
const {uploadSingleImage}=require('../middleware/uploadImageMiddleware');

exports.uploadCategoryImage = uploadSingleImage('image');

exports.resizeImage = asyncHandler(async(req,res,next)=>{
    if(req.file){
        const filename = `category-${uuidv4()}-${Date.now()}.jpeg`;
        await sharp(req.file.buffer)
        .resize(600,600)
        .toFormat('jpeg')
        .jpeg({quality:90})
        .toFile(`uploads/categories/${filename}`);

        // save in db
        req.body.image = filename;
    }
    next();
    
})

// @desc   create category
// @route  POST /api/categories
// access  private
exports.createCategory = factory.createOne(Category);


// @desc   get list of categories
// @route  GET /api/categories
// access  public
exports.getCategories = factory.getAll(Category)

// @desc   get specific category
// @route  GET /api/categories/:id
// access  public
exports.getCategory = factory.getOne(Category);

// @desc   update specific category
// @route  PUT /api/categories/:id
// access  private
exports.updateCategory= factory.updateOne(Category)

//@desc     delete specific category
//@route    DELETE /api/categories/:id
//@access   private
exports.deleteCategory = factory.deleteOne(Category);

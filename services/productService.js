const asyncHandler = require("express-async-handler");
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');

const Product = require('../models/productModel');
const factory = require('./handlerFactory');
const {uploadMixImages}=require('../middleware/uploadImageMiddleware')

exports.uploadProductImage = uploadMixImages([
    {
        name:'imageCover',
        maxCount:1
    },
    {
        name:'images',
        maxCount:5
    }
]);

exports.resizeProductImages = asyncHandler(async(req,res,next)=>{
    console.log(req.body.imageCover);
    if(req.files.imageCover){
        const imageCoverFileName = `product-${uuidv4()}-${Date.now()}-cover.jpeg`;

        await sharp(req.files.imageCover[0].buffer)
        .resize(2000,1333)
        .toFormat('jpeg')
        .jpeg({quality:95})
        .toFile(`uploads/products/${imageCoverFileName}`);

        req.body.imageCover = imageCoverFileName;
    }

    if(req.files.images){
        req.body.images = [];
        await Promise.all(
            req.files.images.map(async(img,index)=>{
                const imageName = `product-${uuidv4()}-${Date.now()}${index+1}.jpeg`;

                await sharp(img.buffer)
                .resize(2000,1333)
                .toFormat('jpeg')
                .jpeg({quality:95})
                .toFile(`uploads/products/${imageName}`);

                req.body.images.push(imageName);
            })

        )
        
    }
    next();
})

//@desc     create product
//@route    POST /api/products
//access    private
exports.createProduct = factory.createOne(Product);

//@desc     get list of products
//@route    GET /api/products
//access    public
exports.getProducts = factory.getAll(Product,'Products')
//@desc     get specific product
//@route    GET /api/products/:id
//access    public
exports.getProduct = factory.getOne(Product);

//@desc     update specific product
//@route    PUT /api/products/:id
//access    private
exports.updateProduct = factory.updateOne(Product)
//@desc     delete specific product
//@route    DELETE /api/products/:id
//access    private
exports.deleteProduct = factory.deleteOne(Product)
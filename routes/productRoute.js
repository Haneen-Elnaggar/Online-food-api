const express = require('express');

const {
    createProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
    resizeProductImages
}= require('../services/productService');

const {
    createProductValidator,
    getProductValidator,
    updateProductValidator,
    deleteProductValidator
}= require('../utills/validators/productValidator');

const authService = require('../services/authService');

const router = express.Router();

router.route('/')
    .get(getProducts)
    .post(authService.protect,authService.allowedTo('admin','manager'),uploadProductImage,resizeProductImages,createProductValidator,createProduct)

router.route('/:id')
    .get(getProductValidator,getProduct)
    .put(authService.protect,authService.allowedTo('admin','manager'),uploadProductImage,resizeProductImages,updateProductValidator,updateProduct)
    .delete(authService.protect,authService.allowedTo('admin'),deleteProductValidator,deleteProduct)

module.exports = router;
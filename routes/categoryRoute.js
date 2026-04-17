const express = require('express');

const {
    createCategory,
    getCategories,
    getCategory,
    updateCategory,
    deleteCategory
} = require('../services/categoryService');

const {
    createCategoryValidator,
    getCategoryValidator,
    updateCategoryValidator,
    deleteCategoryValidator
} = require('../utills/validators/categoryValidator');

const authService = require('../services/authService');

const router = express.Router();

router.route('/')
    .get(getCategories)
    .post(authService.protect,authService.allowedTo('admin','manager'),createCategoryValidator,createCategory);

router.route('/:id')
    .get(getCategoryValidator,getCategory)
    .put(authService.protect,authService.allowedTo('admin','manager'),updateCategoryValidator,updateCategory)
    .delete(authService.protect,authService.allowedTo('admin'),deleteCategoryValidator,deleteCategory);

module.exports = router;
const Category = require('../models/categoryModel');
const factory = require('./handlerFactory');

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

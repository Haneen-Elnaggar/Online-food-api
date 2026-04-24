const Product = require('../models/productModel');
const factory = require('./handlerFactory');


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
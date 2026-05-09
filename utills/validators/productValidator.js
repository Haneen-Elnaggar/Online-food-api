const {check} = require('express-validator');
const slugify = require('slugify');

const validatorMiddleware = require('../../middleware/validatorMiddleware');
const Category = require('../../models/categoryModel');

exports.createProductValidator = [
    check('name')
    .notEmpty()
    .withMessage('product name required')
    .isLength({min:1})
    .withMessage('Too short product name')
    .isLength({max:32})
    .withMessage('Too long product name')
    .custom((val,{req})=>{
        req.body.slug = slugify(val);
        return true;
    }),
    check('description')
    .notEmpty()
    .withMessage('description of the product is required')
    .isLength({min:10})
    .withMessage('Too short product description'),
    check('quantity')
    .notEmpty()
    .withMessage('product quantity is required'),
    check('price')
    .notEmpty()
    .withMessage('product price is required')
    .isNumeric()
    .withMessage('price must be a number')
    .isFloat({max:20000})
    .withMessage('Too much product price'),
    check('size')
    .notEmpty()
    .withMessage('product size is required')
    .isIn(['small','medium','large'])
    .withMessage('invalid size'),
    check('pieces')
    .optional()
    .isArray()
    .withMessage('pieces must be array'),
    check('pieces.*.name')
    .notEmpty()
    .withMessage('name of piece is required'),
    check('pieces.*.pieceQuantity')
    .notEmpty()
    .withMessage('piece quantity is required')
    .isNumeric()
    .withMessage('piece quantity must be number')
    .isInt({min:1})
    .withMessage('minimum quantity is 1'),
    check('category')
    .notEmpty()
    .withMessage('product must belong to category')
    .isMongoId()
    .withMessage('invalid id format')
    .custom((categoryId)=>{
        return Category.findById(categoryId).then((category)=>{
            if(!category){
                return Promise.reject(
                    new Error(`No category for this id:${categoryId}`)
                )
            }
        })
    }),check('imageCover')
    .notEmpty()
    .withMessage('product image cover is required'),
    check('images')
    .optional()
    .isArray()
    .withMessage('image should be array of string'),
    validatorMiddleware
];

exports.getProductValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid product id format'),
    validatorMiddleware
];

exports.updateProductValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid product id format'),
    check('name')
    .optional()
    .custom((val,{req})=>{
        req.body.slug = slugify(val);
        return true;
    }),
    check('size')
    .isIn(['small','medium','large'])
    .withMessage('invalid size'),
    validatorMiddleware
]

exports.deleteProductValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid product id format'),
    validatorMiddleware
]
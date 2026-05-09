const {check} = require('express-validator');
const slugify  = require('slugify');

const validatorMiddleware = require('../../middleware/validatorMiddleware');

exports.getCategoryValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid category id format'),
    validatorMiddleware
];

exports.createCategoryValidator =[
    check('name')
    .notEmpty()
    .withMessage('category required')
    .isLength({min:3})
    .withMessage('Too short category name')
    .isLength({max:32})
    .withMessage('Too long category name')
    .custom((val, {req})=>{
        req.body.slug= slugify(val);
        return true;
    }),
    check('order_num')
    .notEmpty()
    .withMessage('category must have order number')
    .isNumeric()
    .withMessage('order number must be a number')
    ,
    check('image')
    
    ,validatorMiddleware
];

exports.updateCategoryValidator = [
    check('id')
    .isMongoId()
    .withMessage('invalid category id format'),
    check('name')
    .optional()
    .custom((val,{req})=>{
        req.body.slug = slugify(val);
        return true;
    }),
    check('order_num')
    .optional(),
    validatorMiddleware
];

exports.deleteCategoryValidator = [
    check('id')
    .isMongoId()
    .withMessage('invalid category id format'),
    validatorMiddleware
];
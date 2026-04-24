const {check}= require('express-validator');

const validatorMiddleware= require('../../middleware/validatorMiddleware');

exports.createCouponValidator =[
    check('name')
    .notEmpty()
    .withMessage('Coupon name required')
    .isLength({min:3})
    .withMessage('Too short coupon name')
    .isLength({max:100})
    .withMessage('Too long coupon name'),

    check('expire')
    .notEmpty()
    .withMessage('Coupon expire date is required')
    .isDate()
    .withMessage('Coupon expire must be a date'),

    check('discount')
    .notEmpty()
    .withMessage('Coupon discount is required')
    .isNumeric()
    .withMessage('Coupon discount must be a number'),

    validatorMiddleware
];

exports.getCouponValidator =[
    check('id')
    .isMongoId()
    .withMessage('Invalid coupon id format'),

    validatorMiddleware
];


exports.updateCouponValidator =[
    check('id')
    .isMongoId()
    .withMessage('Invalid coupon id format'),

    check('name')
    .optional()
    .isLength({min:3})
    .withMessage('Too short coupon name'),

    check('expire')
    .optional()
    .isDate()
    .withMessage('Coupon expire must be a date'),

    check('discount')
    .optional()
    .isNumeric()
    .withMessage('Coupon discount must be a number'),

    validatorMiddleware
];

exports.deleteCouponValidator =[
    check('id')
    .isMongoId()
    .withMessage('Invalid coupon id format'),

    validatorMiddleware
];

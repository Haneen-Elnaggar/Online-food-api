const {check,body} = require('express-validator');
const slugify = require('slugify');
const bcrypt = require('bcryptjs');

const validatorMiddleware = require('../../middleware/validatorMiddleware');
const User = require('../../models/userModel');


exports.createUserValidator = [
    check('name')
    .notEmpty()
    .withMessage('User name required')
    .isLength({min:2})
    .withMessage('Too short User name')
    .isLength({max:30})
    .withMessage('Too long User name')
    .custom((val,{req})=>{
        req.body.slug = slugify(val);
        return true;
    }),

    check('phone')
    .notEmpty()
    .withMessage('Phone number of user is required')
    .isMobilePhone('ar-EG')
    .withMessage('invalid phone number, only accept Egypt phone number')
    .custom(async (val)=>{
        const user =await User.findOne({phone:val});
        if(user){
            throw new Error('phone number already in use');
        }
    }),

    check('password')
    .notEmpty()
    .withMessage('password required')
    .isLength({min:6})
    .withMessage('password must be at least 6 characters'),

    check('role')
    .optional()
    .isIn(['admin', 'user', 'manager'])
    .withMessage('invalid role')

    ,validatorMiddleware
];

exports.getUserValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid user id format'),
    validatorMiddleware
];

exports.updateUserValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid User id format'),

    check('name')
    .optional()
    .custom((val,{req})=>{
        req.body.slug = slugify(val);
        return true;
    }),

    check('phone')
    .optional()
    .isMobilePhone('ar-EG')
    .withMessage('invalid phone number, only accept Egypt phone number'),

    validatorMiddleware
]

exports.deleteUserValidator =[
    check('id')
    .isMongoId()
    .withMessage('invalid user id format'),
    validatorMiddleware
]

exports.changeUserPasswordValidator = [
    body('currentPassword')
    .notEmpty()
    .withMessage('You must enter your current password'),

    body('passwordConfirm')
    .notEmpty()
    .withMessage('You must enter the password confirm'),

    body('password')
    .notEmpty()
    .withMessage('You must enter the new password')
    .custom(async (val,{req})=>{
        // 1- verify current password
        const user = await User.findById(req.params.id);
        if(!user){
            throw new Error(`there is no user for this id:${req.params.id}`);
        }

        const isCorrectPassword =await bcrypt.compare(req.body.currentPassword,user.password);
        if(!isCorrectPassword){
            throw new Error('incorrect current password');
        }

        // 2- verify password confirm
        if(val !== req.body.passwordConfirm){
            throw new Error('password confirmation is incorrect');
        }
        return true;

    }),
    validatorMiddleware
];

exports.updateLoggedUserValedator = [
    check('name')
    .optional()
    .custom((val,{req})=>{
        req.body.slug = slugify(val);
        return true;
    }),

    check('phone')
    .optional()
    .isMobilePhone('ar-EG')
    .withMessage('invalid phone number, only accept Egypt phone number'),

    validatorMiddleware
]
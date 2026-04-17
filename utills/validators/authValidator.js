const {check} = require('express-validator');
const slugify = require('slugify');

const validatorMiddleware = require('../../middleware/validatorMiddleware');
const User = require('../../models/userModel');

exports.signupValidator=[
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
    .custom((val)=>{
        return User.findOne({phone:val}).then((user)=>{
            if(user){
                return Promise.reject(new Error('phone number already in user'));
            }
        })
    }),

    check('password')
    .notEmpty()
    .withMessage('password required')
    .isLength({min:6})
    .withMessage('password must be at least 6 characters')
    .custom((password,{req})=>{
        if(password !== req.body.passwordConfirm){
            throw new Error('password confirm incorrect');
        }
        return true;
    }),

    check('passwordConfirm')
    .notEmpty()
    .withMessage('password confirm is required'),

    validatorMiddleware
];

exports.loginValidator =[
    check('phone')
    .notEmpty()
    .withMessage('Phone number of user is required')
    .isMobilePhone('ar-EG')
    .withMessage('invalid phone number, only accept Egypt phone number'),

    check('password')
    .notEmpty()
    .withMessage('password required')
    .isLength({min:6})
    .withMessage('password must be at least 6 characters')
    .custom((password,{req})=>{
        if(password !== req.body.passwordConfirm){
            throw new Error('password confirm incorrect');
        }
        return true;
    }),

    check('passwordConfirm')
    .notEmpty()
    .withMessage('password confirm is required'),

    validatorMiddleware
]
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const crypto = require('crypto')

const User = require('../models/userModel');
const ApiError = require('../utills/apiError');
const createToken = require('../utills/createToken');
const sendSMS = require('../utills/sendSMS');
const sanitizeUser = require('../utills/sanitizeData');

//@desc     signup
//@route    POST api/auth/signup
//@access   public
exports.signup = asyncHandler(async(req,res)=>{
    //1- create user
    const user = await User.create({
        name:req.body.name,
        phone:req.body.phone,
        password:req.body.password
    });

    //2- create token
    const token = createToken(user._id)

    res.status(201).json({data:sanitizeUser(user) , token});
});

//@desc     login
//@route    POST api/auth/login
//@access   public
exports.login = asyncHandler(async(req,res,next)=>{
    // 1- check if phone and password in the body
    // 2- check if user exists & check if password is correct
    const user = await User.findOne({
        phone:req.body.phone
    });
    if(!user || !(await bcrypt.compare(req.body.password,user.password))){
        return next(new ApiError('Incorrect phone or password',401));
    }

    // 3- create token
    const token = createToken(user._id);

    res.status(200).json({data:user,token});
});

//@desc make sure the user is logged in
exports.protect = asyncHandler(async(req,res,next)=>{
    // 1- check if token exists, if exist get
    let token 
    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        token =req.headers.authorization.split(' ')[1];
    }

    if(!token){
        return next(new ApiError('You are not login, please login to get access this route',401));
    }
    // 2- verify token (no change happen, expired token)
    const decoded = jwt.verify(token,process.env.JWT_SECRET_KEY);

    const currentUser = await User.findById(decoded.userId);
    // 3- check if user exist
    if(!currentUser){
        return next(new ApiError('the user that belong to this token does not longer exist',401));
    }

    // 4- check if user changes his password after create token
    if(currentUser.passwordChangedAt){
        const passChangedTimestamp = parseInt(currentUser.passwordChangedAt.getTime() / 1000, 10);

        if(passChangedTimestamp > decoded.iat){
            return next(new ApiError('User recently change his password. please login again',401));
        }
    }
    req.user = currentUser;
    next();

});

//@desc Authorization (user permisions)
//["admin","manager"]
exports.allowedTo = (...roles)=>
    asyncHandler(async(req,res,next)=>{
        // 1- access roles
        // 2- access registered user
        if(!roles.includes(req.user.role)){
            return next(new ApiError('You are not allowed to access this route',403));
        }
        next();
    }
);

//@desc     forget Password
//@route    POST api/auth/forgetPassword
//@access   public
exports.forgetPassword = asyncHandler(async(req,res,next)=>{
    // 1- get user by phone
    const user = await User.findOne({phone:req.body.phone});
    if(!user){
        return next(new ApiError('No user for this phone',404));
    }

    // 2- if user exist, generate reset random 6 digits and save it in db
    const resetCode = Math.floor(100000+ Math.random()*900000).toString();
    const hashedResetCode = crypto
        .createHash('sha256')
        .update(resetCode)
        .digest('hex');
    
    user.passwordResetCode = hashedResetCode;
    user.passwordChangedAt = Date.now() + 10*60*1000;
    user.passwordResetVerified = false;

    await user.save();

    // 3- send the reset code via sms
    const smsMessage = `Hi ${user.name}, we recieved a request to reset the password on your food application account. \n
        ${resetCode}\n enter this code to complete the reset, valid for 10 minutes`;

    try{
        await sendSMS(user.phone,smsMessage);

    }
    catch(err){
        user.passwordResetCode = undefined;
        user.passwordChangedAt = undefined;
        user.passwordResetVerified = undefined;

        await user.save();
        return next(new ApiError(`Error in sending sms: ${err}`,500));
    }
    res.status(200).json({status:'success',message:'reset code was sent successfully'})
});

//@desc     verify password reset code
//@route    POST api/auth/verifyResetCode
//@access   public
exports.verifyPassResetCode = asyncHandler(async(req,res,next)=>{
    // 1- get user by reset code
    const resetCode = req.body.resetCode;
    const hashedResetCode = crypto
        .createHash('sha256')
        .update(resetCode)
        .digest('hex')
    
    const user = await User.findOne({
        passwordResetCode:hashedResetCode,
        passwordResetExpired:{$gt:Date.now()}
    });

    if(!user){
        return next(new ApiError('reset code invalid or expired',404));
    }

    // 2- reset code valid
    user.passwordResetVerified = true;
    await user.save();

    res.status(200).json({status:'success'});
});

//@desc     verify password reset code
//@route    POST api/auth/verifyResetCode
//@access   public
exports.resetPassword = asyncHandler(async(req,res,next)=>{
    const user = await User.findOne({phone:req.body.phone});
    if(!user){
        return next(new ApiError(`there is no user for this phone: ${req.body.phone}`,404));
    }

    if(!user.passwordResetVerified){
        return next(new ApiError('reset code not verified',400));
    }

    user.password = req.body.newPassword;
    user.passwordResetCode = undefined;
    user.passwordResetExpired = undefined;
    user.passwordResetVerified = undefined;

    await user.save();

    const token = createToken(user._id);
    res.status(200).json({token})
})


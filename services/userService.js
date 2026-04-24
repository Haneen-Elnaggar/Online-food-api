const asyncHandler = require("express-async-handler");
const bcrypt = require('bcryptjs');

const User = require('../models/userModel');
const ApiError = require('../utills/apiError');
const createToken = require('../utills/createToken');
const factory = require('./handlerFactory');


//@desc     create user
//@route    POST /api/users
//access    private
exports.createUser = factory.createOne(User);

//@desc     get list of users
//@route    GET /api/users
//access    private
exports.getUsers = factory.getAll(User);

//@desc     get specific user
//@route    GET /api/users/:id
//access    private
exports.getUser = factory.getOne(User);

//@desc     update specific user
//@route    PUT /api/users/:id
//access    private
exports.updateUser = factory.updateOne(User);

//@desc     delete specific user
//@route    DELETE /api/users/:id
//access    private
exports.deleteUser = factory.deleteOne(User);

//@desc     change user password
//@route    PUT /api/users/changePassword/:id
//access    private
exports.changeUserPassword = asyncHandler(async(req,res,next)=>{
    const user = await User.findByIdAndUpdate(req.params.id,{
        password:await bcrypt.hash(req.body.password,12),
        passwordChangedAt:Date.now()
    },{new:true});

    if(!user){
        return next(new ApiError(`No user for this id: ${req.params.id}`,404));
    }
    res.status(200).json({data:user});
});


//@desc     get logged user data
//@route    GET /api/users/getMe
//access    private/protect
exports.getLoggedUserData = asyncHandler(async(req,res,next)=>{
    req.params.id = req.user._id;
    next();
});

//@desc     update logged user data (without password)
//@route    PUT /api/users/updateMe
//access    private/protect
exports.updateLoggedUserData = asyncHandler(async(req,res)=>{
    const updatedUser = await User.findByIdAndUpdate(req.user._id,{
        name:req.body.name,
        phone:req.body.phone
    },
    {new:true});
    res.status(200).json({data:updatedUser});
});

//@desc     update logged user password
//@route    PUT /api/users/changeMyPassword
//access    private/protect
exports.updateLoggedUserPassword = asyncHandler(async(req,res)=>{
    const user = await User.findByIdAndUpdate(req.user._id,{
        password: await bcrypt.hash(req.body.password,12),
        passwordChangedAt:Date.now()
    },
    {new:true}
    );
    
    const token = createToken(user._id)
    res.status(200).json({data:user,token});
});

//@desc     get logged user data
//@route    DELETE /api/users/deleteMe
//access    private/protect
exports.deleteLoggedUserData = asyncHandler(async(req,res)=>{
    await User.findByIdAndDelete(req.user._id,{active:false});
    res.status(204).json({status:"success"});
});


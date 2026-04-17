const asyncHandler = require('express-async-handler');
const slugify = require('slugify');
const bcrypt = require('bcryptjs');

const User = require('../models/userModel');
const ApiError = require('../utills/apiError');
const createToken = require('../utills/createToken');


//@desc     create user
//@route    POST /api/users
//access    private
exports.createUser = asyncHandler(async(req,res)=>{
    if(req.body.name){
        req.body.slug = slugify(req.body.name);
    }
    const user = await User.create(req.body);
    res.status(201).json({data:user});
});

//@desc     get list of users
//@route    GET /api/users
//access    private
exports.getUsers = asyncHandler(async(req,res)=>{
    const page = req.query.page *1 || 1;
    const limit = req.query.limit *1 || 5;
    const skip = (page-1)*limit;

    const users = await User.find({}).skip(skip).limit(limit);
    res.status(200).json({results:users.length,page,data:users});
});

//@desc     get specific user
//@route    GET /api/users/:id
//access    private
exports.getUser = asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    const user = await User.findById(id);
    if(!user){
        return next(new ApiError(`No user for this id: ${id}`,404));
    }
    res.status(200).json({data:user});
});

//@desc     update specific user
//@route    PUT /api/users/:id
//access    private
exports.updateUser = asyncHandler(async(req,res,next)=>{
    if(req.body.name)   req.body.slug = slugify(req.body.name);
    const user = await User.findByIdAndUpdate(req.params.id,{
        name:req.body.name,
        slug:req.body.slug,
        phone:req.body.phone,
        role:req.body.role
    },{new:true}
    );

    if(! user){
        return next(new ApiError(`there is no user for this id: ${req.params.id}`,404));
    }
    res.status(200).json({data:user});
});

//@desc     delete specific user
//@route    DELETE /api/users/:id
//access    private
exports.deleteUser = asyncHandler(async(req,res,next)=>{
    const {id} = req.params;
    const user = await User.findByIdAndDelete(id);

    if(! user){
        return next(new ApiError(`there is no user for this id: ${id}`,404));
    }
    res.status(204).json({data:user});
});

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


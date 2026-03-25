const slugify = require('slugify')

const asyncHandler = require("express-async-handler");

const categoryModel = require('../models/categoryModel');

exports.createCategory = asyncHandler(async(req,res)=>{
    const name = req.body.name;
    categoryModel.create({name, slug: slugify(name)})
    .then((category)=>{ res.status(201).json({data: category})})
    .catch((err)=>{ res.status(400).send(err)})
});
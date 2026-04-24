const asyncHandler = require("express-async-handler");

const ApiFeatures = require('../utills/apiFeatures');
const ApiError = require('../utills/apiError');

exports.createOne = (Model)=> asyncHandler(async(req,res)=>{
    
    const newDocument = await Model.create(req.body);
    res.status(201).json({data: newDocument});
});

exports.getOne = (Model)=> asyncHandler(async(req,res,next)=>{
    const {id}= req.params;
    const document = await Model.findById(id);

    if(!document){
        return next(new ApiError(`No document for this id :${id}`,404));
    }
    res.status(200).json({data:document});
});

exports.getAll = (Model, modelname='')=> asyncHandler(async(req,res)=>{
    let filter ={};
    if(req.filterObj){
        filter = req.filterObj;
    }

    // const documentCount = await Model.countDocuments();
    const apiFeatures = new ApiFeatures(Model.find(filter),req.query)
    .filter()
    .search(modelname)
    .sort()
    .limitFields()
    
    const documentCount = await apiFeatures.mongooseQuery.clone().countDocuments();
    apiFeatures.paginate(documentCount)

    const {mongooseQuery , paginationResult } = apiFeatures;
    const documents = await mongooseQuery;
    res.status(200).json({results: documents.length, paginationResult, data: documents});

});

exports.updateOne = (Model)=> asyncHandler(async(req,res,next)=>{

    const documnet = await Model.findByIdAndUpdate(
        req.params.id,
        req.body,
        {new:true}
    );
    
    if(!documnet){
        return next(new ApiError(`No documnet for this id :${req.params.id}`,404));
    }
    documnet.save();
    res.status(200).json({data:documnet});
})

exports.deleteOne = (Model)=> asyncHandler(async(req,res,next)=>{
    const {id}= req.params;
    const document = await Model.findByIdAndDelete(id);

    if(!document){
        return next(new ApiError(`No document for this id :${id}`,404));
    }
    res.status(204).send();
});
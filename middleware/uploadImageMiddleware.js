const multer = require('multer');
const ApiError = require('../utills/apiError');

const multerOptions = ()=>{
    const multerStorage = multer.memoryStorage();

    const multerFilter = function(req,file,cb){
        if(file.mimetype.startsWith('image')){
            cb(null,true);
        }else{
            cb(new ApiError('only images allowed',400),false);
        }
    }

    const upload = multer({storage:multerStorage , fileFilter:multerFilter, limits:{fileSize: 2*1024*1024 /*2MB*/ }});
    return upload;
}

exports.uploadSingleImage = (fieldName) => multerOptions().single(fieldName);

exports.uploadMixImages = (arrayOfFields) => multerOptions().fields(arrayOfFields);
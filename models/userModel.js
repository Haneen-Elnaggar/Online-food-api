const mongoose = require('mongoose');
const bcrypt = require('bcryptjs')
const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'name of user is required'],
        trim:true,
        minLength:[2,'Too short user name'],
        maxLength:[30,'Too long user name']
    },
    slug:{
        type:String,
        lowercase:true
    },
    phone:{
        type:String,
        required:[true,'phone number of user is required'],
        unique:[true,'phone number must be unique']
    },
    password:{
        type:String,
        required:[true,'Password of user is required'],
        minLength:[6,'Too short password']
    },
    passwordChangedAt:Date,
    passwordResetCode:String,
    passwordResetExpired:Date,
    passwordResetVerified:Boolean,
    role:{
        type:String,
        enum:['admin','user','manager','driver'],
        default:'user'
    },
    active:{
        type:Boolean,
        default:true
    },
    addresses:[
        {
            id:{type:mongoose.Schema.Types.ObjectId},
            alias:String,
            details:String,
            phone:String,
            city:String
        }
    ]
},
{timestamps:true});

userSchema.pre('save',async function(){
    if(! this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password,12);
})
module.exports = mongoose.model('User',userSchema);
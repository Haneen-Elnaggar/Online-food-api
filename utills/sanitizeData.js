exports.sanitizeUser=function(user){
    if(!user) return null
    return{
        id:user._id,
        name:user.name,
        phone:user.phone
    }
}
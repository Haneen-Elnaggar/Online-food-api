const express = require('express');

const {
    createUserValidator,
    getUserValidator,
    updateUserValidator,
    deleteUserValidator,
    changeUserPasswordValidator,
    updateLoggedUserValedator
}= require('../utills/validators/userValidator');

const {
    createUser,
    getUser,
    getUsers,
    updateUser,
    deleteUser,
    changeUserPassword,
    getLoggedUserData,
    updateLoggedUserData,
    updateLoggedUserPassword,
    deleteLoggedUserData
}= require('../services/userService');

const authService = require('../services/authService');
const router = express.Router();

router.use(authService.protect);

router.get('/getMe',getLoggedUserData,getUser);
router.put('/updateMe',updateLoggedUserValedator,updateLoggedUserData);
router.put('/changeMyPassword',updateLoggedUserPassword);
router.delete('/deleteMe',deleteLoggedUserData);


router.route('/')
    .get(authService.allowedTo('admin','manager'),getUsers)
    .post(authService.allowedTo('admin'),createUserValidator,createUser)

router.route('/:id')
    .get(authService.allowedTo('admin','manager'),getUserValidator,getUser)
    .put(authService.allowedTo('admin'),updateUserValidator,updateUser)
    .delete(authService.allowedTo('admin'),deleteUserValidator,deleteUser)

router.route('/changePassword/:id').put(changeUserPasswordValidator,changeUserPassword)

module.exports = router;
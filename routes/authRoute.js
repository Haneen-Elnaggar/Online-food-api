const express =require('express');

const {
    signup,
    login,
    forgetPassword,
    verifyPassResetCode,
    resetPassword
}= require('../services/authService');

const {
    signupValidator,
    loginValidator
}= require('../utills/validators/authValidator');

const router = express.Router();

router.route('/signup').post(signupValidator,signup)
router.route('/login').post(loginValidator,login)
router.route('/forgetPassword').post(forgetPassword)
router.route('/verifyResetCode').post(verifyPassResetCode)
router.route('/resetPassword').put(resetPassword)

module.exports= router;
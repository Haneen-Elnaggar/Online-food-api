const express = require('express');

const {
    getCoupons,
    getCoupon,
    createCoupon,
    updateCoupon,
    deleteCoupon
}= require('../services/couponService');

const {
    getCouponValidator,
    createCouponValidator,
    updateCouponValidator,
    deleteCouponValidator
}= require('../utills/validators/couponValidator');

const AuthService = require('../services/authService');
const router = express.Router();

router.use(AuthService.protect,AuthService.allowedTo('admin','manager'));

router.route('/')
    .get(getCoupons)
    .post(createCouponValidator,createCoupon)

router.route('/:id')
    .get(getCouponValidator,getCoupon)
    .put(updateCouponValidator,updateCoupon)
    .delete(deleteCouponValidator,deleteCoupon)

module.exports = router
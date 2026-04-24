const factory = require('./handlerFactory');
const Coupon = require('../models/couponModel');

// @desc   get list of coupons
// @route  GET /api/coupons
// access  private/ (admin-manager)
exports.getCoupons = factory.getAll(Coupon);

// @desc   get specific coupon
// @route  GET /api/coupons/:couponId
// access  private/ (admin-manager)
exports.getCoupon = factory.getOne(Coupon);

// @desc   create coupon
// @route  POST /api/coupons
// access  private/ (admin-manager)
exports.createCoupon = factory.createOne(Coupon);

// @desc   update specific coupon
// @route  PUT /api/coupons/:couponId
// access  private/ (admin-manager)
exports.updateCoupon = factory.updateOne(Coupon);

// @desc   delete specific coupon
// @route  DELEET /api/coupons/:couponId
// access  private/ (admin-manager)
exports.deleteCoupon = factory.deleteOne(Coupon);
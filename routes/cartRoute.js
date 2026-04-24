const express = require('express');

const {
    addProductToCart,
    getLoggedUserCart,
    removeSpecificCartItem,
    clearCart,
    updateCartItemQuantity,
    applyCoupon
}= require('../services/cartService');

const AuthService = require('../services/authService');

const router = express.Router();

router.use(AuthService.protect, AuthService.allowedTo('user'));

router.route('/')
    .get(getLoggedUserCart)
    .post(addProductToCart)
    .delete(clearCart)

router.put('/applyCoupon',applyCoupon);

router.route('/:itemId')
    .put(updateCartItemQuantity)
    .delete(removeSpecificCartItem)


module.exports = router;
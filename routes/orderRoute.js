const express = require('express');

const {
    createCashOrder,
    assignDriver,
    filterOrdersForLoggedUser,
    getAllOrders,
    getOrder,
    updateOrderStatus,
    updateOrderToPaid,
    checkoutSession
}= require('../services/orderService');

const AuthService = require('../services/authService');

const router = express.Router();

router.use(AuthService.protect);

router.get('/checkout-session/:cartId',AuthService.allowedTo('user'),checkoutSession);

router.post('/:cartId',AuthService.allowedTo('user'),createCashOrder);
router.get('/',AuthService.allowedTo('user','admin','manager'),filterOrdersForLoggedUser,getAllOrders);
router.get('/:id',AuthService.allowedTo('admin','manager'),getOrder);
router.put('/:id/status',AuthService.allowedTo('admin','manager'),updateOrderStatus);
router.put('/:id/pay',AuthService.allowedTo('admin','manager'),updateOrderToPaid);
router.put('/:id/assign-driver',AuthService.allowedTo('admin','manager'),assignDriver);

module.exports = router;
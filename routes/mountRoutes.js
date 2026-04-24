const categoryRoute = require('./categoryRoute');
const productRoute = require('./productRoute');
const userRoute = require('./userRoute');
const authRoute = require('./authRoute');
const couponRoute = require('./couponRoute');
const cartRoute = require('./cartRoute');
const orderRoute = require('./orderRoute');

const mountRoutes = (app)=>{
app.use('/api/categories',categoryRoute);
app.use('/api/products',productRoute);
app.use('/api/users',userRoute);
app.use('/api/auth',authRoute);
app.use('/api/coupons',couponRoute);
app.use('/api/carts',cartRoute);
app.use('/api/orders',orderRoute);
}

module.exports = mountRoutes;
const categoryRoute = require('./categoryRoute');
const productRoute = require('./productRoute');
const userRoute = require('./userRoute');
const authRoute = require('./authRoute');


const mountRoutes = (app)=>{
app.use('/api/categories',categoryRoute);
app.use('/api/products',productRoute);
app.use('/api/users',userRoute);
app.use('/api/auth',authRoute);
}

module.exports = mountRoutes;
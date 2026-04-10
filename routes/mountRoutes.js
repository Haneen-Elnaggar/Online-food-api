const categoryRoute = require('./categoryRoute');
const productRoute = require('./productRoute');


const mountRoutes = (app)=>{
app.use('/api/categories',categoryRoute);
app.use('/api/products',productRoute);
}

module.exports = mountRoutes;
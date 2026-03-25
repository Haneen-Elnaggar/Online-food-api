const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
dotenv.config({path:'config.env'});

const dbConnection = require('./config/database');
const categoryRoute = require('./routes/categoryRoute')

// connect db
dbConnection();

const app = express()

// Middleware
app.use(express.json());

if(process.env.NODE_ENV == 'development'){
    app.use(morgan('dev'));
    console.log(`mode: ${process.env.NODE_ENV}`);
}

//mount routes
app.use('/api/categories',categoryRoute);


const PORT = process.env.PORT || 3000;
const server = app.listen(PORT,()=>{
    console.log(`App Running On Port ${PORT}`);
});
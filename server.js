const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const qs = require('qs');

dotenv.config({path:'config.env'});

const ApiError = require('./utills/apiError');
const globalError = require('./middleware/errorMiddleware')
const dbConnection = require('./config/database');
const mountRoutes = require('./routes/mountRoutes');

// connect db
dbConnection();

const app = express()

// Middleware
app.use(express.json());

app.set('query parser', str=> qs.parse(str));

if(process.env.NODE_ENV == 'development'){
    app.use(morgan('dev'));
    console.log(`mode: ${process.env.NODE_ENV}`);
}

//mount routes
mountRoutes(app);

app.use((req,res,next)=>{
    next(new ApiError(`can't found this route:${req.originalUrl}`,404));
});

// Global error handling middleware for express
app.use(globalError)


const PORT = process.env.PORT || 3000;
const server = app.listen(PORT,()=>{
    console.log(`App Running On Port ${PORT}`);
});

process.on('unhandledRejection',(err)=>{
    console.error(`UnhandledRejection Errors: ${err.name} | ${err.message}`);
    server.close(()=>{
        console.error('shutting down....');
        process.exit(1);
    });
});
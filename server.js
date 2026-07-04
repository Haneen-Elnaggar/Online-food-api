const path = require('path')

const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const qs = require('qs');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const helmet = require('helmet');
const http = require('http');

dotenv.config({path:'config.env'});

const ApiError = require('./utills/apiError');
const globalError = require('./middleware/errorMiddleware')
const dbConnection = require('./config/database');
const mountRoutes = require('./routes/mountRoutes');
const initSocket = require('./socket/socket')

// connect db
dbConnection();

const app = express()
const server = http.createServer(app);
const io = initSocket(server);

app.set('io',io)
app.use(express.static('public'));

// Middleware
app.use(express.json({limit:'10kb'}));

app.use('/uploads',express.static(path.join(__dirname,'uploads')));

app.set('query parser', str=> qs.parse(str));

if(process.env.NODE_ENV == 'development'){
    app.use(morgan('dev'));
    console.log(`mode: ${process.env.NODE_ENV}`);
}

const limiter = rateLimit({
    windowMs:15*60*1000,
    limit: 100,
    message: 'Too many attempts, try again later'
});

app.use(helmet());
app.use(hpp({whitelist:['price','quantity']}));
app.use('/api',limiter);

//mount routes
mountRoutes(app);

app.use((req,res,next)=>{
    next(new ApiError(`can't found this route:${req.originalUrl}`,404));
});

// Global error handling middleware for express
app.use(globalError)

const PORT = process.env.PORT || 3000;
server.listen(PORT,()=>{
    console.log(`App Running On Port ${PORT}`);
});

process.on('unhandledRejection',(err)=>{
    console.error(`UnhandledRejection Errors: ${err.name} | ${err.message}`);
    server.close(()=>{
        console.error('shutting down....');
        process.exit(1);
    });
});
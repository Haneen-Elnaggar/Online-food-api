const socketio = require('socket.io');
const jwt = require('jsonwebtoken');

const User = require('../models/userModel');
const Order = require("../models/orderModel");

module.exports = function(server){

    const io = socketio(server);

    let customers = [];

    io.use(async(socket,next)=>{
        try{
            const token = socket.handshake.auth.token;

            if(!token){
                return next(new Error('Authentication failed'));
            }

            const decoded = jwt.verify(token,process.env.JWT_SECRET_KEY);

            const user = await User.findById(decoded.userId);

            if(!user){
                return next(new Error('User not found'));
            }
            socket.user = user;

            const room = `user_${user._id}`;
            socket.join(room);

            next()
        }catch(err){
            next(new Error(`Unauthorized:${err}`));
        }
    })

    io.on('connection',(socket)=>{

        if(socket.user.role === 'admin'){
            io.emit('customerList',customers);
        }
        if(socket.user.role === 'user'){
            customers.push({
                room:`user_${socket.user._id}`,
                userId:socket.user._id,
                name:socket.user.name
            });

            io.emit('customerList',customers);
        }

        socket.on('joinRoom', (room) => {

            if (socket.user.role !== 'admin') return;

            socket.join(room);

        });

        socket.on('customerMessage',(msg,cb)=>{

            if(typeof msg.text !== 'string' ||
                msg.text.trim() === ''
            ){
                return cb({
                    success:false,
                    message:'message is empty'
                })
            }

            const room = `user_${socket.user._id}`;

            io.to(room).emit('customerMessage',{
                sender:socket.user.name,
                senderId:socket.user._id,
                room,
                text:msg.text
            });

            cb({success:true})
        })

        socket.on('adminMessage',(msg,cb)=>{

            if(typeof msg.text !== 'string' ||
                msg.text.trim() === ''
            ){
                return cb({
                    success:false,
                    message:'message is empty'
                })
            }

            io.to(msg.room).emit('adminMessage',{
                sender:socket.user.name,
                senderId:socket.user._id,
                text:msg.text
            });

            cb({success:true});
        });

        socket.on('joinOrder',(orderId)=>{
            socket.join(orderId);
        })

        socket.on("driverLocation",async({ orderId, lat, lng })=>{
            const order = await Order.findById(orderId);

            if(!order) return;
            if(!order.driver) return;

            if(order.driver.toString() !== socket.user._id.toString()) return;

            order.driverCurrentLocation = {lat,lng};

            await order.save();

            io.to(orderId).emit("driverLocationUpdated",{
                lat,
                lng
            })
        })

        socket.on("customerLocation",async({orderId,lat,lng})=>{
            const order = await Order.findById(orderId);

            if(!order) return;
            if(!order.user) return;

            if(order.user.toString() !== socket.user._id.toString()) return;

            order.customerCurrentLocation = {lat,lng};

            await order.save();

            io.to(orderId).emit("customerLocationUpdated",{
                lat,
                lng
            })
        })

        socket.on('disconnect',()=>{

            customers = customers.filter(
                customer => customer.userId.toString() !== socket.user._id.toString()
            );

            io.emit('customerList',customers);

        });

    });

    return io;

}


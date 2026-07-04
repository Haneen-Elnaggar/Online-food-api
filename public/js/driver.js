/* global io */

const socket = io({
    auth:{
        token: localStorage.getItem('token')
    }
})

const orderId = '69eb8df2a001cf28d3a53596';

socket.emit('joinOrder',orderId);

const status = document.getElementById('status');

let lastSent = 0;
navigator.geolocation.watchPosition((position)=>{
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    status.innerHTML = `
        latitude:${lat}<br>
        longitude:${lng}
    `
    
    const now = Date.now();
    if(now - lastSent < 5000){
        return
    };

    lastSent = now;

    socket.emit("driverLocation",{
        orderId,
        lat,
        lng
    })
})
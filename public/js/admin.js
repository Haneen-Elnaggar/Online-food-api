/* global io */
const chatBox = document.getElementById('chatBox');
const adminForm = document.getElementById('adminForm');
const adminMessage = document.getElementById('adminMessage');
const customersList = document.getElementById('customersList');
let currentRoom  = null;
const conversations = {};

const socket = io({
    auth:{
        token:localStorage.getItem('token')
    }
});


socket.on('customerMessage',(msg)=>{

    if(!conversations[msg.room]) conversations[msg.room] = [];

    conversations[msg.room].push(msg);

    if(currentRoom  === msg.room) renderConversation(currentRoom );
})

socket.on('customerList',(customers)=>{

    customersList.innerHTML ='';

    customers.forEach(customer => {
        const li = document.createElement('li');

        li.textContent=customer.name;

        li.addEventListener('click',()=>{
            const allCustomers = document.querySelectorAll('#customersList li');

            allCustomers.forEach((item)=>{
                item.classList.remove('active-customer');
            })

            li.classList.add('active-customer');

            currentRoom  = customer.room;
            socket.emit('joinRoom',currentRoom)
            renderConversation(currentRoom );
        })
        customersList.appendChild(li);
    });
})

adminForm.addEventListener('submit',(e)=>{
    e.preventDefault();

    if(!currentRoom ){
        alert('please select a customer first');
        return;
    }

    const msg = adminMessage.value.trim();

    if(!msg) return;

    const adminMsg = {
        sender: 'Admin',
        text:msg,
        room:currentRoom 
    };

    if(!conversations[currentRoom ]){
        conversations[currentRoom ] = [];
    }

    conversations[currentRoom ].push(adminMsg);

    socket.timeout(5000).emit('adminMessage',adminMsg,(err,response)=>{
        if(err){
            alert('Server Timeout');
            return;
        }

        if(response.success){
            renderConversation(currentRoom );
        }

    });

    adminMessage.value='';
    adminMessage.focus();

})
function outputMessage (msg) {
    const div = document.createElement('div');

    div.classList.add('message');

    if (msg.sender === 'Admin') {
        div.classList.add('admin');
    } else {
        div.classList.add('customer');
    }


    div.textContent = `${msg.sender}: ${msg.text}`;
    chatBox.appendChild(div);

    chatBox.scrollTop = chatBox.scrollHeight;
}

function renderConversation(room) {
    chatBox.innerHTML='';
    const messages = conversations[room];

    if(!messages) return;
    messages.forEach(msg => {
        outputMessage(msg);
    });
}
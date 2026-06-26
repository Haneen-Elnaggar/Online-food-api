/* global io */
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput')
const chatMessages = document.querySelector('.chat-messages');

const socket = io({
    auth:{
        token:localStorage.getItem('token')
    }
});

socket.on('messageReceived',(msgRecieverd)=>{
    outputMessage(msgRecieverd);

})

socket.on('adminMessage',(msg)=>{
    outputMessage(msg);
})

chatForm.addEventListener('submit',(e)=>{
    e.preventDefault();

    const msg = messageInput.value.trim();

    if(!msg) return;

    socket.timeout(5000).emit('customerMessage',{text:msg},(err,response)=>{

        if(err){
            alert('Server timeout');
            return;
        }
        if(response.success){
            outputMessage({
                sender:'You',
                text:msg
            });
        }else{
            alert(response.message)
        }

    });

    messageInput.value = '';
    messageInput.focus();    
});


function outputMessage (msg) {
    const div = document.createElement('div');

    div.classList.add('message');

    if(msg.sender === 'You'){
        div.classList.add('customer');
    }else{
        div.classList.add('admin');
    }

    div.innerHTML = `<p class="meta">${msg.sender}: ${msg.text} </p>`;

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
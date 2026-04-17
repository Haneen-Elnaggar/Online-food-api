const twilio = require('twilio');

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID, 
    process.env.TWILIO_AUTH_TOKEN
);


const sendSMS = async(recipientPhone,message) =>{
  try{
    const sms = await client.messages.create({
        body: message || "Your password reset code",
        from: process.env.TWILIO_PHONE_NUMBER,
        to: recipientPhone,
    });
    return sms;
  }
  catch(err){
    console.error('Twilio Error:', err.message);
    throw err;
  }
}

module.exports = sendSMS;
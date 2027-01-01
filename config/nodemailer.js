import nodemailer from 'nodemailer'
import dotenv from 'dotenv';
dotenv.config();



const transporter=nodemailer.createTransport({
    host :"in-v3.mailjet.com",
    port:587,
    auth:{
        user:"test",
        pass:"test"
    },
    tls: {
    rejectUnauthorized: false 
  }
});
export default transporter;
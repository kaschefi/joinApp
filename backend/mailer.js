require('dotenv').config();
const nodemailer = require('nodemailer');

async function sendTestEmail() {
    //  Create the 'Transporter' (The connection to Gmail)
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    //  Define the 'Mail Options' (The envelope)
    const mailOptions = {
        from: `Uni Project <${process.env.EMAIL_USER}>`,
        to: 'kaschefirad@gmail.com',
        subject: 'Node.js Email Test',
        text: 'This email was sent successfully using Node.js and an App Password!',
        html: '<h1>Success!</h1><p>Your uni project email system is working.</p>'
    };

    //  Send the mail
    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(' Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error(' Error occurred:', error.message);
    }
}
async function sendCancelationEmail(receiverEmail,eventTitle) {
    //  Create the 'Transporter' (The connection to Gmail)
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    //  Define the 'Mail Options' (The envelope)
    const mailOptions = {
        from: `Join App <${process.env.EMAIL_USER}>`,
        to: `${receiverEmail}`,
        subject: 'Event cancelation',
        text: 'Event cancelation',
        html: `<p>the Event ${eventTitle} has been cancelled :( </p>`
    };

    //  Send the mail
    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(' Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error(' Error occurred:', error.message);
    }
}
module.exports = {
    sendTestEmail,
    sendCancelationEmail
}
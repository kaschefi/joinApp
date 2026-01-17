require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendTestEmail() {
    const mailOptions = {
        from: `JoinApp <${process.env.EMAIL_USER}>`,
        to: 'kaschefirad@gmail.com',
        subject: 'Node.js Email Test',
        text: 'Success! email system is working.',
        html: '<h1>Success!</h1><p>email system is working.</p>'
    };
    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Test Email sent successfully!');
        return info;
    } catch (error) {
        console.error('Test Email Error:', error.message);
    }
}

async function sendTicketEmail(receiverEmail, eventTitle, userFirstname, eventDate, location) {
    const mailOptions = {
        from: `Join App <${process.env.EMAIL_USER}>`,
        to: receiverEmail,
        subject: `Your Ticket for ${eventTitle}!`,
        html: `
            <div style="font-family: sans-serif; line-height: 1.5;">
                <h2>Hi ${userFirstname}, here is your ticket!</h2>
                <p>The event <strong>"${eventTitle}"</strong> is starting soon.</p>
                <p><strong>When:</strong> ${eventDate}</p>
                <p><strong>Where:</strong> ${location}</p>
                <br>
                <p>Enjoy the event!<br>The JoinApp Team</p>
            </div>`
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(` Ticket sent to ${receiverEmail}`);
    } catch (error) {
        console.error(` Error sending ticket to ${receiverEmail}:`, error.message);
    }
}

async function sendCancelationEmail(receiverEmail, eventTitle, userFirstname) {
    const mailOptions = {
        from: `Join App <${process.env.EMAIL_USER}>`,
        to: receiverEmail,
        subject: `Event Cancelled: ${eventTitle}`,
        html: `
            <div style="font-family: sans-serif; line-height: 1.5;">
                <p>Dear <strong>${userFirstname}</strong>,</p>
                <p>The event <strong>"${eventTitle}"</strong> has been cancelled.</p>
                <p>But you can always find new ones in our website ;) <p>
                <p>Link to our website: <a href="http://10.124.27.58:3000/"
                style="color: #007bff; text-decoration: none;">JoinApp Website</a></p>
                <br>                
                <p>Best regards,<br>The JoinApp Team</p>
            </div>`
    };
    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(` Cancellation sent to ${receiverEmail}`);
        return info;
    } catch (error) {
        console.error(` Error sending to ${receiverEmail}:`, error.message);
    }
}

async function sendBlockAccountEmail(receiverEmail, userFirstname, reason = 'no reason') {
    const mailOptions = {
        from: `Join App <${process.env.EMAIL_USER}>`,
        to: receiverEmail,
        subject: 'Your Account has been blocked',
        text: `Dear ${userFirstname}, your account has been blocked for ${reason}.`,
        html: `<div style="font-family: sans-serif; line-height: 1.5;">
                <p>Dear ${userFirstname},</p><p>Account blocked due to: <strong>${reason}</strong>.</p>
                <p>If you believe this was a mistake, or if you have any questions regarding this action, please feel free to contact our support team by replying to this email.</p>
                <p>Link to our website: <a href="http://10.124.27.58:3000/"
                style="color: #007bff; text-decoration: none;">JoinApp Website</a></p>
                <br>                
                <p>Best regards,<br>The JoinApp Team</p>
                </div>
        `
    };
    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(' Block Email sent successfully!');
        return info;
    } catch (error) {
        console.error(' Block Email Error:', error.message);
    }
}

module.exports = {
    sendTestEmail,
    sendCancelationEmail,
    sendBlockAccountEmail,
    sendTicketEmail,
};
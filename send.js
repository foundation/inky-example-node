// Example: sending the built email via SMTP using nodemailer
//
// Install nodemailer first: npm install nodemailer
// Then configure your SMTP settings below.
//
// For ESP-specific sending, replace nodemailer with:
//   - SendGrid: @sendgrid/mail
//   - Postmark: postmark
//   - Mailgun: mailgun-js
//   - Amazon SES: @aws-sdk/client-ses

const fs = require("fs");

// Uncomment and install: npm install nodemailer
// const nodemailer = require("nodemailer");

const html = fs.readFileSync("dist/welcome-merged.html", "utf-8");
const text = fs.readFileSync("dist/welcome.txt", "utf-8");

// Configure your SMTP server
const smtpConfig = {
  host: "smtp.example.com",
  port: 587,
  secure: false,
  auth: {
    user: "your-username",
    pass: "your-password",
  },
};

async function send() {
  // const transport = nodemailer.createTransport(smtpConfig);
  // const info = await transport.sendMail({
  //   from: '"My App" <noreply@example.com>',
  //   to: "alice@example.com",
  //   subject: "Welcome!",
  //   text: text,
  //   html: html,
  // });
  // console.log("sent:", info.messageId);

  console.log("SMTP config not set — edit send.js with your credentials.");
  console.log("HTML length:", html.length, "bytes");
  console.log("Text length:", text.length, "bytes");
}

send().catch(console.error);

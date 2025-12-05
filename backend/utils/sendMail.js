const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

async function sendOrderEmail(email, order) {
  const message = `
  Bonjour ${email},
  Votre commande #${order._id} a été bien enregistrée.
  Total : ${order.totalAmount} $
  Merci de votre achat !`;

  await transporter.sendMail({
    from: "EcoCart <no-reply@ecocart.com>",
    to: email,
    subject: "Confirmation de commande",
    text: message,
  });
}

module.exports = sendOrderEmail;

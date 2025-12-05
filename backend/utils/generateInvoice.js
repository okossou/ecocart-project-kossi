const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

function generateInvoice(order) {
  const invoiceDir = path.join(__dirname, "..", "invoices");
  if (!fs.existsSync(invoiceDir)) fs.mkdirSync(invoiceDir);

  const filePath = path.join(invoiceDir, `invoice_${order._id}.pdf`);
  const doc = new PDFDocument();

  doc.pipe(fs.createWriteStream(filePath));

  // HEADER
  doc.fontSize(22).text("FACTURE - EcoCart", { align: "center" });
  doc.moveDown();

  // INFOS COMMANDE
  doc.fontSize(14).text(`Numéro commande : ${order._id}`);
  doc.text(`Date : ${new Date(order.createdAt).toLocaleDateString()}`);
  doc.text(`Client : ${order.user?.email || "email inconnu"}`);
  doc.moveDown();

  // ARTICLES
  doc.fontSize(16).text("Articles :", { underline: true });

  order.items.forEach((item) => {
    doc.fontSize(12).text(
      `${item.quantity} × ${item.product?.name || "Produit"} — ${item.price} $`
    );
  });

  doc.moveDown();

  // TOTAL
  doc.fontSize(14).text(`Total : ${order.totalAmount} $`, {
    align: "right",
  });

  doc.end();

  return filePath;
}

module.exports = generateInvoice;

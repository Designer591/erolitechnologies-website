import PDFDocument from "pdfkit";
import { env } from "../config/env.js";

export function streamQuotationPdf(res, quotation, settings = {}) {
  const contactEmail = settings.contact_email || env.business.email;
  const whatsapp = settings.whatsapp_number || env.business.whatsapp;
  const location = settings.business_location || env.business.location;

  const doc = new PDFDocument({ size: "A4", margin: 48 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="EROLITECHNOLOGIES-${quotation.quote_number}.pdf"`
  );

  doc.pipe(res);

  // Header band
  doc.rect(0, 0, doc.page.width, 108).fill("#07152f");

  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(20).text("EROLITECHNOLOGIES", 48, 34);
  doc
    .fillColor("#83b4ff")
    .font("Helvetica")
    .fontSize(9)
    .text("INDEPENDENT TECHNOLOGY SERVICES BRAND  |  SOFTWARE · SYSTEMS · DIGITAL", 48, 59);

  doc
    .fillColor("#cbd8ee")
    .fontSize(9)
    .text(location, 48, 76)
    .text(`${contactEmail}  |  WhatsApp: +${whatsapp}`, 230, 76);

  // Quotation badge
  doc
    .fillColor("#1769ff")
    .font("Helvetica-Bold")
    .fontSize(12)
    .text("PROJECT QUOTATION", 48, 128);

  doc
    .fillColor("#14213a")
    .font("Helvetica-Bold")
    .fontSize(18)
    .text(quotation.quote_number, 48, 146);

  const metaY = 132;
  doc.font("Helvetica").fontSize(10).fillColor("#475569");
  doc.text(`Status: ${String(quotation.status || "").replace(/_/g, " ").toUpperCase()}`, 360, metaY);
  doc.text(`Issued: ${new Date(quotation.created_at).toISOString().slice(0, 10)}`, 360, metaY + 16);
  if (quotation.valid_until) {
    doc.text(`Valid Until: ${String(quotation.valid_until).slice(0, 10)}`, 360, metaY + 32);
  }

  doc.moveTo(48, 182).lineTo(547, 182).strokeColor("#dfe6f0").stroke();

  // Client section
  let y = 200;
  doc.fillColor("#14213a").font("Helvetica-Bold").fontSize(11).text("PREPARED FOR", 48, y);
  y += 18;
  doc.font("Helvetica").fontSize(10).fillColor("#1e293b");
  doc.text(`Client: ${quotation.client_name}`, 48, y);
  y += 15;
  if (quotation.organisation) {
    doc.text(`Organisation: ${quotation.organisation}`, 48, y);
    y += 15;
  }
  doc.text(`Email: ${quotation.client_email}`, 48, y);
  y += 15;
  if (quotation.client_phone) {
    doc.text(`Phone: ${quotation.client_phone}`, 48, y);
    y += 15;
  }

  // Service & Scope
  y += 14;
  doc.fillColor("#14213a").font("Helvetica-Bold").fontSize(11).text("SERVICE & SCOPE SUMMARY", 48, y);
  y += 18;
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#1769ff").text(quotation.service_name, 48, y);
  y += 18;

  const scopeText = quotation.scope_summary || quotation.requirements || "Scope pending final consultation.";
  doc.font("Helvetica").fontSize(10).fillColor("#334155").text(scopeText, 48, y, {
    width: 499,
    lineGap: 3
  });
  y = doc.y + 22;

  // Amount box
  doc.roundedRect(48, y, 499, 64, 8).fillAndStroke("#f5f8fd", "#d6e3f8");
  doc.fillColor("#475569").font("Helvetica-Bold").fontSize(10).text("QUOTED AMOUNT", 66, y + 14);
  const amountLabel =
    quotation.quoted_amount !== null && quotation.quoted_amount !== undefined
      ? `${quotation.currency || "USD"} ${Number(quotation.quoted_amount).toFixed(2)}`
      : "Pending Administrator Review";
  doc.fillColor("#07152f").font("Helvetica-Bold").fontSize(18).text(amountLabel, 66, y + 32);

  if (quotation.budget_range) {
    doc
      .fillColor("#64748b")
      .font("Helvetica")
      .fontSize(9)
      .text(`Client Reference Budget: ${quotation.budget_range}`, 320, y + 26);
  }

  y += 88;

  // Important Notice
  doc.fillColor("#14213a").font("Helvetica-Bold").fontSize(10).text("NOTES & TERMS", 48, y);
  y += 16;
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#475569")
    .text(
      "1. This quotation is issued by EROLITECHNOLOGIES (an independent technology services brand based in Harare, Zimbabwe) and is valid only once reviewed and marked as quoted by an administrator.\n" +
        "2. Final project timeline, milestones, and payment schedule are confirmed in writing prior to development commencement.\n" +
        `3. For questions or acceptance, reply to ${contactEmail} or message +${whatsapp} on WhatsApp.`,
      48,
      y,
      { width: 499, lineGap: 4 }
    );

  doc
    .fontSize(8)
    .fillColor("#94a3b8")
    .text("EROLITECHNOLOGIES  ·  https://erolitechnologies.xo.je  ·  Harare, Zimbabwe", 48, 770, {
      align: "center",
      width: 499
    });

  doc.end();
}

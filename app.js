import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// ---------------- CORS CONFIG ----------------
app.use(cors({
  origin: "*",               // allow all origins (or put your domain)
  methods: ["GET", "POST"],  // allow needed HTTP methods
  allowedHeaders: ["Content-Type"],
}));

// app.options("*", cors()); // Handle preflight requests globally

// Parse JSON body
app.use(express.json());


// ---------------- HEALTH CHECK ----------------
app.get("/health", (req, res) => {
    console.log("Health check requested");
  res.status(200).json({
    status: "OK",
    message: "Mail API is running.",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});


// ---------------- SEND EMAIL API ----------------
app.post("/send-email", async (req, res) => {
  const { fullName, email, message, designation, company } = req.body;

  console.log("Received email request:", req.body);
  if (!fullName || !email || !message) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields."
    });
  }

  // Setup SMTP transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Professional HTML email
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; background:#f4f4f7; padding:20px;">
      <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:8px; padding:20px; border:1px solid #e0e0e0;">
        
        <h2 style="color:#333; text-align:center; margin-bottom:20px;">
           New Contact Inquiry – Haitech Website
        </h2>

        <table style="width:100%; border-collapse:collapse;">
          <tr><td style="padding:10px; font-weight:bold; width:150px; color:#555;">Name</td><td style="padding:10px; background:#f7f7f7; border-radius:4px;">${fullName}</td></tr>
          <tr><td style="padding:10px; font-weight:bold; color:#555;">Email</td><td style="padding:10px; background:#f7f7f7; border-radius:4px;">${email}</td></tr>
          <tr><td style="padding:10px; font-weight:bold; color:#555;">Company</td><td style="padding:10px; background:#f7f7f7; border-radius:4px;">${company}</td></tr>
          <tr><td style="padding:10px; font-weight:bold; color:#555;">Designation</td><td style="padding:10px; background:#f7f7f7; border-radius:4px;">${designation}</td></tr>
          <tr><td style="padding:10px; font-weight:bold; color:#555;">Message</td><td style="padding:10px; background:#f7f7f7; border-radius:4px;">${message}</td></tr>
        </table>

        <p style="margin-top:25px; font-size:14px; color:#888; text-align:center;">
          This email was generated automatically from the Haitech website contact form.
        </p>

      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Haitech Website Inquiry" <${process.env.EMAIL_USER}>`,
      to: process.env.TO_EMAIL,
      subject: `New Inquiry from ${fullName}`,
      html: emailHtml,
    });

    console.log("Email sent successfully");
    return res.status(200).json({
      success: true,
      message: "Email sent successfully!",
    });
  } catch (error) {
    console.error("Email Error:", error);

    return res.status(500).json({
      success: false,
      error: "Failed to send email",
      details: error.message,
    });
  }
});


// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Mail server running on port ${PORT}`));

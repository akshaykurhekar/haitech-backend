import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";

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

const emailHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="color-scheme" content="light dark">
    <meta name="supported-color-schemes" content="light dark">
  </head>

  <body style="
      margin:0;
      padding:20px;
      font-family:Arial, sans-serif;
      background:#F5F7FA;
      color:#22252A;
    ">

    <div style="
        max-width:650px;
        margin:auto;
        background:#FFFFFF;
        border-radius:12px;
        border:1px solid #E5E7EB;
        overflow:hidden;
      ">

      <!-- Brand Name Header -->
      <div style="text-align:center; padding:30px 20px;">
        <h1 style="
            margin:0;
            font-size:26px;
            color:#1F3B57;
            font-weight:700;
            letter-spacing:0.5px;
          ">
          Haitech Solutions
        </h1>
      </div>

      <!-- Inquiry Header Section -->
      <div style="
          background:#CFE9F7;
          padding:25px;
          text-align:center;
        ">
        <h2 style="margin:0; color:#1F3B57; font-size:22px; font-weight:600;">
          New Contact Inquiry
        </h2>
        <p style="margin-top:8px; color:#4A5563; font-size:14px;">
          Message submitted via Haitech Website
        </p>
      </div>

      <!-- Content Card -->
      <div style="
          background:#F5F7FA;
          padding:25px;
        ">
        
        <table style="width:100%; border-collapse:separate; font-size:15px;">
          <tr>
            <td style="padding:10px 0; font-weight:bold; width:160px; color:#4A5563;">Name</td>
            <td style="padding:10px; background:#FFFFFF; border-radius:6px;">${fullName}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; font-weight:bold; color:#4A5563;">Email</td>
            <td style="padding:10px; background:#FFFFFF; border-radius:6px;">${email}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; font-weight:bold; color:#4A5563;">Company</td>
            <td style="padding:10px; background:#FFFFFF; border-radius:6px;">${company}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; font-weight:bold; color:#4A5563;">Designation</td>
            <td style="padding:10px; background:#FFFFFF; border-radius:6px;">${designation}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; font-weight:bold; color:#4A5563;">Message</td>
            <td style="padding:10px; background:#FFFFFF; border-radius:6px;">${message}</td>
          </tr>
        </table>

        <p style="
            margin-top:25px;
            font-size:13px;
            text-align:center;
            color:#4A5563;
          ">
          This email was generated automatically from the Haitech website contact form.
        </p>

      </div>
    </div>

    <!-- DARK MODE -->
    <style>
      @media (prefers-color-scheme: dark) {
        body {
          background:#1F1F1F !important;
          color:#EAEAEA !important;
        }
        div[style*="max-width"] {
          background:#2A2A2A !important;
          border-color:#3A3A3A !important;
        }
        td[style*="background:#FFFFFF"] {
          background:#3A3A3A !important;
          color:#EAEAEA !important;
        }
        div[style*="background:#CFE9F7"] {
          background:#2D4F63 !important;
          color:#EAEAEA !important;
        }
        h1, h2, p, td {
          color:#EAEAEA !important;
        }
        a {
          background:#CDEB6B !important;
          color:#22252A !important;
        }
      }
    </style>

  </body>
  </html>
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

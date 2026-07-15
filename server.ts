import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

  app.post("/api/extract-card", async (req, res) => {
    try {
      const { imageBase64, cardTypeHint, rawOcrText } = req.body;
      
      const prompt = `You are an expert AI OCR & Enterprise Document Parsing Engine for SmartCard AI, an advanced Android document scanner similar to Adobe Scan + Google Lens.
Analyze the provided card/document image thoroughly. Automatically identify the document type without manual hint.
Extract ALL visible text and structured fields into a precise JSON object with the following keys:
- cardType (string, automatically detected from: "Aadhaar Card", "PAN Card", "Driving Licence", "Passport", "Voter ID", "Employee ID", "Student ID", "Business Card", "Credit/Debit Card", "Health Card", "Insurance Card", "Membership Card", "Library Card", "Event Pass", "Custom ID")
- fullName (string)
- fatherName (string)
- spouseName (string)
- dateOfBirth (string)
- gender (string)
- nationality (string)
- companyOrOrg (string)
- designation (string)
- department (string)
- phoneNumber (string)
- email (string)
- website (string)
- address (string)
- city (string)
- state (string)
- postalCode (string)
- district (string)
- idNumber (string - mask sensitive parts if credit/debit card e.g. ****-****-****-1234 or Aadhaar e.g. XXXX-XXXX-1234)
- issueDate (string)
- expiryDate (string)
- issuingAuthority (string)
- vehicleClasses (string)
- bloodGroup (string)
- bankName (string)
- cardNetwork (string - e.g. Visa, Mastercard, RuPay)
- tags (array of strings, e.g. ["Identity", "Finance", "VIP"])
- additionalNotes (string)
- confidenceScore (number between 0 and 1)
- fieldConfidences (object mapping field name to confidence number 0-1, e.g. {"fullName": 0.98, "idNumber": 0.95})

Return ONLY valid JSON without markdown formatting blocks if possible, or inside standard json block.`;

      let responseText = "";
      if (imageBase64) {
        let base64Data = "";
        let mimeType = "image/jpeg";

        if (imageBase64.startsWith("http://") || imageBase64.startsWith("https://")) {
          console.log("Downloading remote image URL for Gemini extraction:", imageBase64);
          const imgResponse = await fetch(imageBase64);
          if (!imgResponse.ok) {
            throw new Error(`Failed to download image from URL: ${imageBase64} (Status: ${imgResponse.status})`);
          }
          const arrayBuffer = await imgResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          base64Data = buffer.toString("base64");
          const contentType = imgResponse.headers.get("content-type");
          if (contentType) {
            mimeType = contentType;
          }
        } else if (imageBase64.startsWith("data:")) {
          const matches = imageBase64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
          if (matches && matches.length === 3) {
            mimeType = matches[1];
            base64Data = matches[2];
          } else {
            base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
          }
        } else {
          base64Data = imageBase64;
        }

        const imagePart = {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        };

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [prompt, imagePart]
        });
        responseText = response.text || "{}";
      } else {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `${prompt}\nRaw OCR Text:\n${rawOcrText}`
        });
        responseText = response.text || "{}";
      }

      let cleanJson = responseText.trim();
      if (cleanJson.startsWith("```json")) {
        cleanJson = cleanJson.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```/, "").replace(/```$/, "").trim();
      }

      const parsedData = JSON.parse(cleanJson);
      res.json({ success: true, data: parsedData });
    } catch (error: any) {
      console.error("Gemini Extraction Error:", error);
      res.status(500).json({ success: false, error: error.message || "Failed to extract card data" });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

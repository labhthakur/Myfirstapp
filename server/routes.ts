import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { transcribeAudio, generateSummary, generateTitle } from "./openai";
import { YoutubeTranscript } from "youtube-transcript";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "audio/mpeg",
      "audio/wav",
      "audio/m4a",
      "audio/mp4",
      "video/mp4",
      "audio/x-m4a",
    ];
    
    if (allowedTypes.includes(file.mimetype) || file.mimetype.startsWith("audio/") || file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Please upload an audio or video file."));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all notes
  app.get("/api/notes", async (req, res) => {
    try {
      const notes = await storage.getAllNotes();
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ error: "Failed to fetch notes" });
    }
  });

  // Get single note
  app.get("/api/notes/:id", async (req, res) => {
    try {
      const note = await storage.getNote(req.params.id);
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      console.error("Error fetching note:", error);
      res.status(500).json({ error: "Failed to fetch note" });
    }
  });

  // Transcribe audio file
  app.post("/api/transcribe/audio", upload.single("audio"), async (req, res) => {
    let filePath: string | undefined;
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file provided" });
      }

      filePath = req.file.path;
      console.log("Transcribing audio file:", req.file.originalname);

      // Transcribe audio using OpenAI Whisper
      const transcriptionResult = await transcribeAudio(filePath);
      
      // Generate title from transcript
      const title = await generateTitle(transcriptionResult.text);

      // Generate summary automatically
      const summaryResult = await generateSummary(transcriptionResult.text);

      // Create note
      const note = await storage.createNote({
        title,
        sourceType: "audio",
        transcript: transcriptionResult.text,
        summary: summaryResult.summary,
        keyPoints: summaryResult.keyPoints,
        actionItems: summaryResult.actionItems,
        duration: Math.floor(transcriptionResult.duration || 0),
      });

      // Clean up uploaded file
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      res.json(note);
    } catch (error) {
      console.error("Error transcribing audio:", error);
      
      // Clean up file on error
      if (filePath && fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (cleanupError) {
          console.error("Error cleaning up file:", cleanupError);
        }
      }
      
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to transcribe audio" 
      });
    }
  });

  // Transcribe YouTube video
  app.post("/api/transcribe/youtube", async (req, res) => {
    try {
      const { url } = req.body;

      if (!url) {
        return res.status(400).json({ error: "No YouTube URL provided" });
      }

      console.log("Transcribing YouTube video:", url);

      // Extract video ID from URL
      const videoIdMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
      if (!videoIdMatch) {
        return res.status(400).json({ error: "Invalid YouTube URL" });
      }

      const videoId = videoIdMatch[1];

      // Get transcript from YouTube
      const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
      
      if (!transcriptItems || transcriptItems.length === 0) {
        return res.status(404).json({ error: "No transcript available for this video" });
      }

      // Combine transcript text
      const transcript = transcriptItems.map(item => item.text).join(" ");
      
      // Calculate total duration
      const duration = transcriptItems.length > 0 
        ? Math.floor(transcriptItems[transcriptItems.length - 1].offset / 1000)
        : 0;

      // Generate title from transcript
      const title = await generateTitle(transcript);

      // Generate AI summary
      const summaryResult = await generateSummary(transcript);

      // Create note with timestamps
      const timestamps = transcriptItems.map(item => ({
        time: Math.floor(item.offset / 1000),
        text: item.text,
      }));

      const note = await storage.createNote({
        title,
        sourceType: "youtube",
        sourceUrl: url,
        transcript,
        summary: summaryResult.summary,
        keyPoints: summaryResult.keyPoints,
        actionItems: summaryResult.actionItems,
        timestamps,
        duration,
      });

      res.json(note);
    } catch (error) {
      console.error("Error transcribing YouTube video:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to transcribe YouTube video" 
      });
    }
  });

  // Generate summary for existing note
  app.post("/api/notes/:id/summarize", async (req, res) => {
    try {
      const note = await storage.getNote(req.params.id);
      
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }

      console.log("Generating summary for note:", note.id);

      // Generate AI summary
      const summaryResult = await generateSummary(note.transcript);

      // Update note with summary
      const updatedNote = await storage.updateNote(note.id, {
        summary: summaryResult.summary,
        keyPoints: summaryResult.keyPoints,
        actionItems: summaryResult.actionItems,
      });

      res.json(updatedNote);
    } catch (error) {
      console.error("Error generating summary:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to generate summary" 
      });
    }
  });

  // Export note as TXT or PDF
  app.get("/api/notes/:id/export", async (req, res) => {
    try {
      const note = await storage.getNote(req.params.id);
      
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }

      const format = req.query.format as string || "txt";

      if (format === "txt") {
        // Generate TXT file
        let content = `${note.title}\n`;
        content += `${"=".repeat(note.title.length)}\n\n`;
        content += `Created: ${new Date(note.createdAt).toLocaleString()}\n`;
        content += `Source: ${note.sourceType}\n`;
        if (note.sourceUrl) {
          content += `URL: ${note.sourceUrl}\n`;
        }
        content += `\n--- TRANSCRIPT ---\n\n`;
        content += `${note.transcript}\n\n`;
        
        if (note.summary) {
          content += `--- AI SUMMARY ---\n\n`;
          content += `${note.summary}\n\n`;
        }
        
        if (note.keyPoints && note.keyPoints.length > 0) {
          content += `--- KEY POINTS ---\n\n`;
          note.keyPoints.forEach((point, i) => {
            content += `${i + 1}. ${point}\n`;
          });
          content += `\n`;
        }
        
        if (note.actionItems && note.actionItems.length > 0) {
          content += `--- ACTION ITEMS ---\n\n`;
          note.actionItems.forEach((item, i) => {
            content += `${i + 1}. ${item}\n`;
          });
        }

        res.setHeader("Content-Type", "text/plain");
        res.setHeader("Content-Disposition", `attachment; filename="${note.title}.txt"`);
        res.send(content);
      } else if (format === "pdf") {
        // Generate PDF file
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        let page = pdfDoc.addPage([595, 842]); // A4 size
        const { width, height } = page.getSize();
        const margin = 50;
        let y = height - margin;

        const drawText = (text: string, size: number, isBold = false) => {
          const currentFont = isBold ? boldFont : font;
          const lines = text.split("\n");
          
          for (const line of lines) {
            if (y < margin + 50) {
              page = pdfDoc.addPage([595, 842]);
              y = height - margin;
            }
            
            page.drawText(line, {
              x: margin,
              y,
              size,
              font: currentFont,
              color: rgb(0, 0, 0),
            });
            y -= size + 5;
          }
        };

        // Title
        drawText(note.title, 18, true);
        y -= 10;
        
        // Metadata
        drawText(`Created: ${new Date(note.createdAt).toLocaleString()}`, 10);
        drawText(`Source: ${note.sourceType}`, 10);
        if (note.sourceUrl) {
          drawText(`URL: ${note.sourceUrl}`, 10);
        }
        y -= 10;

        // Transcript
        drawText("TRANSCRIPT", 14, true);
        y -= 5;
        const transcriptLines = note.transcript.match(/.{1,80}(\s|$)/g) || [note.transcript];
        drawText(transcriptLines.join("\n"), 10);
        y -= 10;

        // Summary
        if (note.summary) {
          drawText("AI SUMMARY", 14, true);
          y -= 5;
          const summaryLines = note.summary.match(/.{1,80}(\s|$)/g) || [note.summary];
          drawText(summaryLines.join("\n"), 10);
          y -= 10;
        }

        // Key Points
        if (note.keyPoints && note.keyPoints.length > 0) {
          drawText("KEY POINTS", 14, true);
          y -= 5;
          note.keyPoints.forEach((point, i) => {
            drawText(`${i + 1}. ${point}`, 10);
          });
          y -= 10;
        }

        // Action Items
        if (note.actionItems && note.actionItems.length > 0) {
          drawText("ACTION ITEMS", 14, true);
          y -= 5;
          note.actionItems.forEach((item, i) => {
            drawText(`${i + 1}. ${item}`, 10);
          });
        }

        const pdfBytes = await pdfDoc.save();
        
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${note.title}.pdf"`);
        res.send(Buffer.from(pdfBytes));
      } else {
        res.status(400).json({ error: "Invalid export format. Use 'txt' or 'pdf'" });
      }
    } catch (error) {
      console.error("Error exporting note:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to export note" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

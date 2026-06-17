"use client";

export async function extractTextFromFile(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "pdf") {
    return extractFromPDF(file);
  } else if (ext === "docx" || ext === "doc") {
    return extractFromDOCX(file);
  } else {
    throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");
  }
}

async function extractFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  // Dynamically import pdfjs-dist to avoid SSR issues
  const pdfjsLib = await import("pdfjs-dist");

  // Resolve the worker file as a URL via the bundler (webpack/Next.js) rather
  // than hardcoding a CDN path — this stays correct regardless of the
  // installed pdfjs-dist version and avoids "fake worker" / version-mismatch
  // errors that happen when the worker script doesn't match the API version.
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const textParts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: unknown) => {
        const textItem = item as { str: string };
        return textItem.str;
      })
      .join(" ");
    textParts.push(pageText);
  }

  const result = textParts.join("\n").trim();
  if (!result) throw new Error("Could not extract text from PDF. The file may be scanned/image-based.");
  return result;
}

async function extractFromDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  // Dynamically import mammoth
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ arrayBuffer });

  if (!result.value.trim()) {
    throw new Error("Could not extract text from DOCX. The file may be empty or corrupted.");
  }

  return result.value.trim();
}

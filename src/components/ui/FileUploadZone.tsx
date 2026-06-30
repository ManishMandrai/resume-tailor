"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FaFileUpload } from "react-icons/fa";

interface Props {
  onFileAccepted: (file: File) => void;
  isProcessing?: boolean;
}

export default function FileUploadZone({ onFileAccepted, isProcessing }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: unknown[]) => {
      setError(null);
      if (rejectedFiles.length > 0) {
        setError("Please upload a valid PDF or DOCX file (max 10MB).");
        return;
      }
      const file = acceptedFiles[0];
      if (file) {
        setFileName(file.name);
        onFileAccepted(file);
      }
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
    },
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 px-8 py-4 flex flex-col items-center justify-center text-center
          ${
            isDragActive
              ? "border-accent bg-accent/10 scale-[1.01]"
              : "border-border bg-surface hover:border-accent/50 hover:bg-surface/80"
          }
          ${isProcessing ? "opacity-60 pointer-events-none" : ""}`}
      >
        <input {...getInputProps()} disabled={isProcessing} />

        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center mb-5 transition-all duration-300 ${
            isDragActive ? "bg-accent text-white scale-110" : "bg-accent/10 text-accent"
          }`}
        >

            <FaFileUpload  />
          {/* <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 16V4M12 4L7 9M12 4l5 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20 16.5v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg> */}
        </div>

        {fileName ? (
          <div className="space-y-1">
            <p className="text-textPrimary font-medium text-sm">{fileName}</p>
            <p className="text-textSecondary text-xs">Click or drop a new file to replace</p>
          </div>
        ) : (
          <>
            <p className="text-textPrimary font-medium mb-1">
              {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
            </p>
            <p className="text-textSecondary text-sm mb-4">or click to browse files</p>
            <div className="flex gap-2">
              <span className="text-[11px] px-2.5 py-1 rounded-md bg-background border border-border text-textSecondary font-mono">
                .PDF
              </span>
              <span className="text-[11px] px-2.5 py-1 rounded-md bg-background border border-border text-textSecondary font-mono">
                .DOCX
              </span>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-error text-sm bg-error/10 border border-error/20 rounded-lg px-4 py-2.5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
            <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}

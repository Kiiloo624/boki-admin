"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";

interface PhotoUploaderProps {
  slug: string;
  existingPhotos: string[];
  onPhotosChange: (photos: string[]) => void;
}

interface UploadState {
  file: File;
  preview: string;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

export function PhotoUploader({
  slug,
  existingPhotos,
  onPhotosChange,
}: PhotoUploaderProps) {
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function getAdminKey() {
    return sessionStorage.getItem("boki_admin_key") ?? "";
  }

  const uploadFile = useCallback(
    async (file: File, index: number) => {
      setUploads((prev) =>
        prev.map((u, i) => (i === index ? { ...u, status: "uploading" } : u))
      );

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`/api/venues/${slug}/photos`, {
          method: "POST",
          headers: { "x-admin-key": getAdminKey() },
          body: formData,
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(text);
        }

        const data = (await res.json()) as { photos: string[] };
        onPhotosChange(data.photos);

        setUploads((prev) =>
          prev.map((u, i) => (i === index ? { ...u, status: "done" } : u))
        );
      } catch (err) {
        setUploads((prev) =>
          prev.map((u, i) =>
            i === index
              ? { ...u, status: "error", error: (err as Error).message }
              : u
          )
        );
      }
    },
    [slug, onPhotosChange]
  );

  function addFiles(files: FileList | null) {
    if (!files) return;
    const accepted = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    const newUploads: UploadState[] = accepted.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      status: "pending",
    }));

    setUploads((prev) => {
      const startIndex = prev.length;
      const next = [...prev, ...newUploads];
      // kick off uploads
      newUploads.forEach((_, i) => {
        void uploadFile(accepted[i], startIndex + i);
      });
      return next;
    });
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function removeUpload(index: number) {
    setUploads((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  const hasPhotos = existingPhotos.length > 0 || uploads.length > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Existing photos */}
      {existingPhotos.length > 0 && (
        <div>
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[#5e6278]">
            Current Photos ({existingPhotos.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {existingPhotos.map((url, i) => (
              <div
                key={url}
                className="relative size-20 overflow-hidden rounded-lg border border-[#e8eaf0]"
              >
                <Image
                  src={url}
                  alt={`Photo ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload queue */}
      {uploads.length > 0 && (
        <div>
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[#5e6278]">
            Uploading
          </p>
          <div className="flex flex-wrap gap-2">
            {uploads.map((u, i) => (
              <div
                key={u.preview}
                className="relative size-20 overflow-hidden rounded-lg border border-[#e8eaf0]"
              >
                <Image
                  src={u.preview}
                  alt="Upload preview"
                  fill
                  className="object-cover"
                  sizes="80px"
                />
                {/* Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  {u.status === "uploading" && (
                    <Loader2 className="size-5 animate-spin text-white" />
                  )}
                  {u.status === "done" && (
                    <span className="text-[10px] font-semibold text-white">
                      ✓
                    </span>
                  )}
                  {u.status === "error" && (
                    <span className="text-[10px] font-semibold text-red-400">
                      ✗
                    </span>
                  )}
                </div>
                {u.status !== "uploading" && (
                  <button
                    onClick={() => removeUpload(i)}
                    className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X className="size-2.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-8 transition-all ${
          dragging
            ? "border-[#1035E6] bg-[#1035E6]/5"
            : "border-[#e2e5ef] bg-[#f8f9fa] hover:border-[#1035E6]/40 hover:bg-[#f0f3ff]"
        }`}
      >
        {hasPhotos ? (
          <Upload className="size-5 text-[#b0b5c8]" />
        ) : (
          <ImageIcon className="size-6 text-[#b0b5c8]" />
        )}
        <div className="text-center">
          <p className="text-[13px] font-medium text-[#5e6278]">
            {dragging ? "Drop to upload" : "Drop images here or click to browse"}
          </p>
          <p className="mt-0.5 text-[11px] text-[#b0b5c8]">
            JPG, PNG, WebP — uploads directly to Supabase Storage
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>
    </div>
  );
}

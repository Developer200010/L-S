"use client";

import { useContext, useState } from "react";
import { Star } from "@/components/ui/fields";
import { FieldError, FormErrors } from "@/components/ui/form-errors";
import { Icon } from "@/components/ui/icon";
import { ACCEPTED_FILES, MAX_FILES, MAX_TOTAL_BYTES, MAX_TOTAL_MB } from "@/lib/upload-limits";

const sizeOf = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Click or drop to choose documents. Checks number and size before anything is sent. */
export function FilesField({ label = "Your documents", optional = false }: { label?: string; optional?: boolean }) {
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const shown = !!useContext(FormErrors).errors.files;

  return (
    <div>
      <span className="label" id="files-label">
        {label}
        {!optional && <Star />}
      </span>
      <div className="relative rounded-md border-2 border-dashed border-tan bg-sand/50 px-5 py-9 text-center transition-colors focus-within:border-crimson hover:border-crimson">
        <Icon name="upload" className="mx-auto size-10 text-crimson" />
        <p className="mt-3 font-semibold">Choose files, or drop them here</p>
        <p id="files-hint" className="mt-1 text-base text-slate">
          PDF, JPG, PNG or HEIC. Up to {MAX_FILES} files, {MAX_TOTAL_MB} MB in total.
        </p>
        {/* Covers the whole box, so clicking and dropping both work without extra code. */}
        <input
          type="file"
          name="files"
          multiple
          required={!optional}
          data-missing="Please choose at least one file."
          accept={ACCEPTED_FILES}
          aria-labelledby="files-label"
          aria-describedby="files-hint files-problem files-error"
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          onChange={(event) => {
            const input = event.currentTarget;
            const chosen = [...(input.files ?? [])];
            const message =
              chosen.length > MAX_FILES
                ? `Please choose up to ${MAX_FILES} files.`
                : chosen.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_BYTES
                  ? `These files are over ${MAX_TOTAL_MB} MB in total. Please send fewer at a time.`
                  : "";
            // Stops the form from being sent until it is fixed.
            input.setCustomValidity(message);
            setProblem(message);
            setFiles(chosen);
          }}
        />
      </div>
      <p id="files-problem" role="status" className="mt-2 font-semibold text-crimson empty:hidden">
        {!shown && problem}
      </p>
      <FieldError name="files" id="files-error" />
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-line rounded-md border border-line">
          {files.map((file, i) => (
            <li key={`${i}-${file.name}`} className="flex justify-between gap-4 px-4 py-2.5 text-base">
              <Icon name="file" className="mt-1 size-5 text-crimson" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-slate">{sizeOf(file.size)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

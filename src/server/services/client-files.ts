import { InputError } from "@/lib/form-data";
import { MAX_FILES, MAX_TOTAL_BYTES, MAX_TOTAL_MB } from "@/lib/upload-limits";

/** Reads the type from the file's first bytes, because its name can say anything. */
function detectType(data: Buffer) {
  if (data.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (/^ftyp(heic|heix|mif1|msf1)$/.test(data.subarray(4, 12).toString("latin1"))) return "image/heic";
  return null;
}

const problem = (message: string) => new InputError(message, { files: message });

/** Checks the documents a client chose and gets them ready to save. */
export async function readClientFiles(data: FormData) {
  const files = data.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) throw problem("Please choose at least one file.");
  if (files.length > MAX_FILES) throw problem(`Please send up to ${MAX_FILES} files at a time.`);
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_BYTES) {
    throw problem(`Please keep the files under ${MAX_TOTAL_MB} MB in total.`);
  }
  return Promise.all(
    files.map(async (file) => {
      const bytes = Buffer.from(await file.arrayBuffer());
      const contentType = detectType(bytes);
      if (!contentType) throw problem(`"${file.name}" is not a PDF, JPG, PNG or HEIC file.`);
      return { name: file.name.slice(-150), contentType, size: file.size, data: bytes };
    }),
  );
}

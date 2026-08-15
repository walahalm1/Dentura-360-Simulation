import { NextResponse } from "next/server";
import { mkdir, stat } from "fs/promises";
import { createWriteStream } from "fs";
import path from "path";
import crypto from "crypto";
import { Readable } from "stream";
import { pipeline } from "stream";
import { promisify } from "util";

export const runtime = "nodejs";            // Required for Node streams
export const dynamic = "force-dynamic";     // Avoid static optimization

const pump = promisify(pipeline);

// Ensure upload directory exists
async function ensureDir(dir: string) {
  try {
    await stat(dir);
  } catch {
    await mkdir(dir, { recursive: true });
  }
}

function randomBase36(n = 8) {
  return crypto.randomBytes(n).toString("hex");
}

function sanitizeBase(name: string) {
  // Remove directories and keep a safe base filename
  const base = name.replace(/^.*[\\/]/, "");
  return base.replace(/[^\w.-]+/g, "_");
}

function pickExtFromNameOrType(originalName?: string, contentType?: string) {
  // 1) try from original name
  if (originalName && originalName.includes(".")) {
    const ext = originalName.split(".").pop();
    if (ext && /^[a-zA-Z0-9]{1,10}$/.test(ext)) return `.${ext.toLowerCase()}`;
  }
  // 2) naive mapping from content-type
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/ogg": ".ogv",
    "image/HEIC":".heic",
  };
  if (contentType && map[contentType]) return map[contentType];
  return ""; // fallback: no extension
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();

    // Prefer file if provided; otherwise use remote URL
    const file = form.get("file") as unknown as File | null;
    const url = (form.get("url") as string | null)?.trim() || null;

    if (!file && !url) {
      return NextResponse.json(
        { error: "Provide either 'file' or 'url' in FormData." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "assets", "uploads");
    await ensureDir(uploadDir);

    let finalName = "";
    let relUrl = "";
    let bytesWritten = 0;

    if (file) {
      // --- Local file path via <input type="file" name="file">
      const originalName = sanitizeBase((file as any).name ?? "upload");
      const ext = pickExtFromNameOrType(originalName, (file as any).type);
      finalName = `${Date.now()}-${randomBase36(6)}-${originalName}${ext ? "" : ""}`;
      // If original already had an extension, we kept it; if not, ext may be "".

      const absPath = path.join(uploadDir, finalName);
      const writeStream = createWriteStream(absPath);

      // Stream from the Web ReadableStream to Node stream without loading to memory
      const nodeReadable = Readable.fromWeb(file.stream() as any);
      await pump(
        nodeReadable.on("data", (chunk) => (bytesWritten += chunk.length)),
        writeStream
      );

      relUrl = `/assets/uploads/${finalName}`;
    } else if (url) {
      // --- Remote URL case
      // Basic validation
      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        return NextResponse.json({ error: "Invalid URL format." }, { status: 400 });
      }

      const res = await fetch(parsed.toString());
      if (!res.ok || !res.body) {
        return NextResponse.json(
          { error: `Failed to fetch remote resource: ${res.status} ${res.statusText}` },
          { status: 400 }
        );
      }

      // Derive filename
      const pathPart = sanitizeBase(parsed.pathname || "remote");
      const ct = res.headers.get("content-type") || undefined;
      const extFromCT = pickExtFromNameOrType(undefined, ct);
      const baseNoExt = pathPart.replace(/\.[a-zA-Z0-9]{1,10}$/, "");
      finalName = `${Date.now()}-${randomBase36(6)}-${baseNoExt}${extFromCT}`;

      const absPath = path.join(uploadDir, finalName);
      const writeStream = createWriteStream(absPath);

      const nodeReadable = Readable.fromWeb(res.body as unknown as ReadableStream);
      await pump(
        nodeReadable.on("data", (chunk) => (bytesWritten += chunk.length)),
        writeStream
      );

      relUrl = `/assets/uploads/${finalName}`;
    }

    return NextResponse.json({
      url: relUrl,                 // public URL to use in your app
      filename: finalName,         // stored filename
      size: bytesWritten,          // number of bytes written
      message: "Upload successful",
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Internal upload error", details: String(err?.message || err) },
      { status: 500 }
    );
  }
}

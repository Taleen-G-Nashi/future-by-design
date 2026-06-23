import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const ticketBasePath = path.join(
  process.cwd(),
  "public",
  "images",
  "ticket-base.jpg"
);

function escapeSvgText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getNameFontSize(fullName: string) {
  if (fullName.length > 32) return 30;
  if (fullName.length > 24) return 34;
  if (fullName.length > 18) return 38;

  return 42;
}

export async function createTicketImage(fullName: string) {
  const baseImage = await readFile(ticketBasePath);
  const metadata = await sharp(baseImage).metadata();
  const width = metadata.width || 1600;
  const height = metadata.height || 517;
  const safeFullName = escapeSvgText(fullName);
  const fontSize = getNameFontSize(fullName);

  const nameOverlay = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <style>
        .ticket-name {
          fill: #0B376D;
          font-family: "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif;
          font-size: ${fontSize}px;
          font-weight: 700;
          letter-spacing: 0;
        }
      </style>
      <text
        class="ticket-name"
        x="${Math.round(width * 0.87)}"
        y="${Math.round(height * 0.3)}"
        text-anchor="middle"
        dominant-baseline="middle"
      >${safeFullName}</text>
    </svg>
  `);

  return sharp(baseImage)
    .composite([{ input: nameOverlay, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  MAX_AUDIO_BYTES,
  MAX_IMAGE_BYTES,
  detectFileType,
  extToMime,
  isValidMediaKey,
  maxBytesForKind,
} from "../lib/uploads";

function bytes(...values: number[]): Uint8Array {
  return new Uint8Array(values);
}

test("detects images from magic bytes and ignores misleading names", () => {
  const jpeg = bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0);
  assert.equal(detectFileType(jpeg)?.mime, "image/jpeg");

  const png = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0);
  assert.equal(detectFileType(png)?.ext, "png");

  const webp = new Uint8Array(Buffer.from("RIFF\0\0\0\0WEBPVP8 ", "latin1"));
  assert.equal(detectFileType(webp)?.mime, "image/webp");

  const gif = new Uint8Array(Buffer.from("GIF89a123456", "latin1"));
  assert.equal(detectFileType(gif)?.ext, "gif");

  const avif = new Uint8Array(Buffer.from("\0\0\0\x1cftypavif\0\0\0\0", "latin1"));
  assert.equal(detectFileType(avif)?.mime, "image/avif");
});

test("detects audio formats and separates M4A from AVIF", () => {
  const m4a = new Uint8Array(Buffer.from("\0\0\0\x20ftypM4A \0\0\0\0", "latin1"));
  const detectedM4a = detectFileType(m4a);
  assert.equal(detectedM4a?.kind, "audio");
  assert.equal(detectedM4a?.mime, "audio/mp4");
  assert.equal(detectedM4a?.ext, "m4a");

  const ogg = new Uint8Array(Buffer.from("OggS12345678", "latin1"));
  assert.equal(detectFileType(ogg)?.mime, "audio/ogg");

  const wav = new Uint8Array(Buffer.from("RIFF\0\0\0\0WAVEfmt ", "latin1"));
  assert.equal(detectFileType(wav)?.mime, "audio/wav");

  const mp3 = new Uint8Array(Buffer.from("ID3\x04\0\0\0\0\0\0\0\0\0\0", "latin1"));
  assert.equal(detectFileType(mp3)?.mime, "audio/mpeg");

  const flac = new Uint8Array(Buffer.from("fLaC\0\0\0\0\0\0\0\0", "latin1"));
  assert.equal(detectFileType(flac)?.mime, "audio/flac");
});

test("rejects HTML, SVG, scripts, plain text and short files", () => {
  const html = new Uint8Array(Buffer.from("<html><script>alert(1)</script></html>", "latin1"));
  assert.equal(detectFileType(html), null);
  const svg = new Uint8Array(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>', "latin1"));
  assert.equal(detectFileType(svg), null);
  const script = new Uint8Array(Buffer.from("#!/bin/sh\nrm -rf /", "latin1"));
  assert.equal(detectFileType(script), null);
  assert.equal(detectFileType(new Uint8Array(4)), null);
  assert.equal(detectFileType(new Uint8Array(0)), null);
});

test("the bundled sample artwork and sample melody have the expected signatures", () => {
  const webp = new Uint8Array(readFileSync("public/images/memory-01.webp"));
  const detectedWebp = detectFileType(webp);
  assert.equal(detectedWebp?.mime, "image/webp");
  assert.equal(detectedWebp?.kind, "image");

  const audio = new Uint8Array(readFileSync("public/audio/sample-melody-1.m4a"));
  const detectedAudio = detectFileType(audio);
  assert.equal(detectedAudio?.mime, "audio/mp4");
  assert.equal(detectedAudio?.kind, "audio");
});

test("media keys accept only server-generated upload paths", () => {
  const valid = "uploads/123e4567-e89b-42d3-a456-426614174000.webp";
  assert.equal(isValidMediaKey(valid), true);
  assert.equal(isValidMediaKey("uploads/123e4567-e89b-42d3-a456-426614174000.m4a"), true);

  assert.equal(isValidMediaKey("uploads/../secret.webp"), false);
  assert.equal(isValidMediaKey("/uploads/123e4567-e89b-42d3-a456-426614174000.webp"), false);
  assert.equal(isValidMediaKey("uploads/123e4567-e89b-42d3-a456-426614174000.svg"), false);
  assert.equal(isValidMediaKey("uploads/123e4567-e89b-42d3-a456-426614174000.html"), false);
  assert.equal(isValidMediaKey("uploads/not-a-uuid.webp"), false);
  assert.equal(isValidMediaKey("images/memory-01.webp"), false);
});

test("upload limits and MIME lookup match the API rules", () => {
  assert.equal(MAX_IMAGE_BYTES, 8 * 1024 * 1024);
  assert.equal(MAX_AUDIO_BYTES, 12 * 1024 * 1024);
  assert.equal(maxBytesForKind("image"), MAX_IMAGE_BYTES);
  assert.equal(maxBytesForKind("audio"), MAX_AUDIO_BYTES);
  assert.equal(extToMime("webp"), "image/webp");
  assert.equal(extToMime("m4a"), "audio/mp4");
  assert.equal(extToMime("svg"), null);
  assert.equal(extToMime("html"), null);
});

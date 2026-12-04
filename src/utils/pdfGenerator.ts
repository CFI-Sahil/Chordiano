import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { jsPDF } from 'jspdf';
import type { ParsedSong } from '../types/song';
import { transposeChord, transposeKey } from './transpose';

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const FONT_NAME = 'NotoSansDevanagari';
const FONT_URL = '/fonts/NotoSansDevanagari-Regular.ttf';

let cachedFontBase64: string | null = null;

async function loadDevanagariFontBase64(): Promise<string | null> {
  if (cachedFontBase64) return cachedFontBase64;
  try {
    const res = await fetch(FONT_URL);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    cachedFontBase64 = btoa(binary);
    return cachedFontBase64;
  } catch {
    return null;
  }
}

export function sanitizePdfFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, '-');
  return `${cleaned || 'Chordkey-Song'}.pdf`;
}

function setFontForText(
  doc: jsPDF,
  text: string,
  hasDevanagariFont: boolean,
  style: 'normal' | 'bold' = 'normal',
) {
  if (hasDevanagariFont && DEVANAGARI_REGEX.test(text)) {
    doc.setFont(FONT_NAME, 'normal');
  } else {
    doc.setFont('helvetica', style);
  }
}

function renderSongToDoc(
  doc: jsPDF,
  song: ParsedSong,
  semitones: number,
  hasDevanagariFont: boolean,
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const maxWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 18;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = 18;
    }
  };

  // Title
  doc.setFontSize(18);
  doc.setTextColor(24, 29, 23);
  setFontForText(doc, song.title, hasDevanagariFont, 'bold');
  const titleLines = doc.splitTextToSize(song.title, maxWidth) as string[];
  for (const tLine of titleLines) {
    ensureSpace(8);
    doc.text(tLine, marginX, y);
    y += 7.5;
  }

  // Metadata: Language | Original Key | Transposed Key
  const currentKey = transposeKey(song.originalKey, semitones);
  const metaParts = [song.language, `Original Key: ${song.originalKey}`];
  if (semitones !== 0) {
    metaParts.push(`Transposed Key: ${currentKey}`);
  }
  doc.setFontSize(10);
  doc.setTextColor(63, 73, 63);
  doc.setFont('helvetica', 'normal');
  doc.text(metaParts.join('  •  '), marginX, y);
  y += 4;

  // Divider
  doc.setDrawColor(190, 202, 188);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 7;

  // Lines
  for (const line of song.primaryLines) {
    if (line.type === 'empty') {
      y += 4;
      continue;
    }

    if (line.type === 'heading' && line.headingText) {
      ensureSpace(10);
      doc.setFontSize(9.5);
      doc.setTextColor(0, 101, 44);
      doc.setFont('helvetica', 'bold');
      doc.text(line.headingText.toUpperCase(), marginX, y);
      y += 5.5;
      continue;
    }

    const segments = line.segments ?? [];
    const hasChords = segments.some((seg) => Boolean(seg.chord));
    const lineHeightNeeded = hasChords ? 11.5 : 6;
    ensureSpace(lineHeightNeeded);

    let cursorX = marginX;
    const chordY = y;
    const lyricY = hasChords ? y + 4.5 : y;

    for (const seg of segments) {
      const chordText = seg.chord ? transposeChord(seg.chord, semitones) : '';
      const lyricText = seg.lyric || '';

      doc.setFontSize(10.5);
      setFontForText(doc, lyricText, hasDevanagariFont, 'normal');
      const lyricWidth = doc.getTextWidth(lyricText);

      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      const chordWidth = chordText ? doc.getTextWidth(chordText) + 1.5 : 0;

      const segmentWidth = Math.max(lyricWidth, chordWidth);

      // Wrap to next line if segment exceeds page width
      if (cursorX + segmentWidth > pageWidth - marginX && cursorX > marginX) {
        y += hasChords ? 11.5 : 6;
        ensureSpace(lineHeightNeeded);
        cursorX = marginX;
      }

      if (chordText) {
        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 101, 44);
        doc.text(chordText, cursorX, hasChords ? y : chordY);
      }

      if (lyricText) {
        doc.setFontSize(10.5);
        doc.setTextColor(24, 29, 23);
        setFontForText(doc, lyricText, hasDevanagariFont, 'normal');
        doc.text(lyricText, cursorX, hasChords ? y + 4.5 : lyricY);
      }

      cursorX += segmentWidth;
    }

    y += hasChords ? 11.5 : 6;
  }
}

function addPageNumbers(doc: jsPDF) {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(111, 122, 110);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });
  }
}

async function createDocWithFonts(): Promise<{
  doc: jsPDF;
  hasDevanagariFont: boolean;
}> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fontBase64 = await loadDevanagariFontBase64();
  let hasDevanagariFont = false;
  if (fontBase64) {
    doc.addFileToVFS('NotoSansDevanagari-Regular.ttf', fontBase64);
    doc.addFont('NotoSansDevanagari-Regular.ttf', FONT_NAME, 'normal');
    hasDevanagariFont = true;
  }
  return { doc, hasDevanagariFont };
}

export async function generateSongPdfBlob(
  song: ParsedSong,
  semitones = 0,
): Promise<{ blob: Blob; filename: string }> {
  const { doc, hasDevanagariFont } = await createDocWithFonts();
  renderSongToDoc(doc, song, semitones, hasDevanagariFont);
  addPageNumbers(doc);
  return {
    blob: doc.output('blob'),
    filename: sanitizePdfFilename(song.title),
  };
}

export async function generateListPdfBlob(
  listName: string,
  songs: ParsedSong[],
): Promise<{ blob: Blob; filename: string }> {
  const { doc, hasDevanagariFont } = await createDocWithFonts();
  songs.forEach((song, index) => {
    if (index > 0) {
      doc.addPage();
    }
    renderSongToDoc(doc, song, 0, hasDevanagariFont);
  });
  addPageNumbers(doc);
  return {
    blob: doc.output('blob'),
    filename: sanitizePdfFilename(listName),
  };
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function downloadPdfBlob(
  blob: Blob,
  filename: string,
): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const base64 = await blobToBase64(blob);
    const result = await Filesystem.writeFile({
      path: filename,
      data: base64,
      directory: Directory.Cache,
    });
    await Share.share({
      title: filename,
      files: [result.uri],
      dialogTitle: `Save ${filename}`,
    });
    return result.uri;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

/**
 * PDF Font Embedding Module
 * This module handles font embedding for jsPDF to support Vietnamese characters.
 *
 * NOTE: This file only affects PDF generation, not website fonts.
 */

// Cache for loaded fonts
let fontCache = {
  regular: null,
  bold: null,
  loaded: false,
  error: false,
};

/**
 * Convert ArrayBuffer to Base64 string
 */
const arrayBufferToBase64 = (buffer) => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

/**
 * Load font from URL and return as base64
 */
const loadFontFromUrl = async (url) => {
  try {
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) {
      throw new Error(`Failed to fetch font: ${response.status}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    return arrayBufferToBase64(arrayBuffer);
  } catch (error) {
    console.warn('Error loading font from', url, ':', error.message);
    return null;
  }
};

/**
 * Preload fonts into cache - tries multiple sources
 */
export const preloadFonts = async () => {
  if (fontCache.loaded) return fontCache;
  if (fontCache.error) return fontCache;

  // List of font sources to try (TTF format required by jsPDF)
  const fontSources = [
    // DejaVu Sans - widely used, good Unicode support
    {
      regular: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf',
      bold: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf',
    },
    // Liberation Sans - good alternative
    {
      regular:
        'https://cdn.jsdelivr.net/npm/liberation-fonts@2.1.5/liberation-sans/LiberationSans-Regular.ttf',
      bold: 'https://cdn.jsdelivr.net/npm/liberation-fonts@2.1.5/liberation-sans/LiberationSans-Bold.ttf',
    },
  ];

  for (const source of fontSources) {
    console.log('Trying to load fonts from:', source.regular);
    const regular = await loadFontFromUrl(source.regular);

    if (regular) {
      const bold = await loadFontFromUrl(source.bold);
      fontCache = {
        regular,
        bold: bold || regular, // Use regular as fallback for bold
        loaded: true,
        error: false,
      };
      console.log('Fonts loaded successfully');
      return fontCache;
    }
  }

  // All sources failed
  console.warn('All font sources failed, will use default fonts');
  fontCache.error = true;
  return fontCache;
};

/**
 * Register Vietnamese fonts to a jsPDF document
 * @param {jsPDF} doc - The jsPDF document instance
 * @returns {Promise<boolean>} - True if fonts were registered successfully
 */
export const registerVietnameseFonts = async (doc) => {
  try {
    // Load fonts if not already cached
    if (!fontCache.loaded && !fontCache.error) {
      await preloadFonts();
    }

    // If fonts failed to load, return false to use default fonts
    if (fontCache.error || !fontCache.regular) {
      console.warn('Vietnamese fonts not available, using default helvetica');
      doc.setFont('helvetica', 'normal');
      return false;
    }

    // Register fonts with jsPDF
    doc.addFileToVFS('CustomFont-Regular.ttf', fontCache.regular);
    doc.addFont('CustomFont-Regular.ttf', 'CustomFont', 'normal');

    if (fontCache.bold) {
      doc.addFileToVFS('CustomFont-Bold.ttf', fontCache.bold);
      doc.addFont('CustomFont-Bold.ttf', 'CustomFont', 'bold');
    }

    // Set default font
    doc.setFont('CustomFont', 'normal');

    return true;
  } catch (error) {
    console.error('Error registering fonts:', error);
    doc.setFont('helvetica', 'normal');
    return false;
  }
};

/**
 * Set font style helper
 * @param {jsPDF} doc - The jsPDF document instance
 * @param {string} style - 'normal' or 'bold'
 * @param {boolean} fontsRegistered - Whether custom fonts are registered
 */
export const setFontStyle = (doc, style, fontsRegistered) => {
  if (fontsRegistered) {
    doc.setFont('CustomFont', style);
  } else {
    // Fallback to helvetica
    doc.setFont('helvetica', style === 'bold' ? 'bold' : 'normal');
  }
};

export default {
  registerVietnameseFonts,
  setFontStyle,
  preloadFonts,
};

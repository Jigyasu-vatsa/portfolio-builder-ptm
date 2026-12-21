export function sanitizeEmbeddedStylesForPrint(rawStylesHtml: string): string {
  if (!rawStylesHtml) return '';

  let cleaned = rawStylesHtml
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (full, cssBody) =>
      /(razorpay|paytm-pg|paytm_checkout)/i.test(cssBody) ? '' : full
    )
    .replace(/<link[^>]*href=["']\/[^"']*["'][^>]*>/gi, '');

  // Neutralize dark color-scheme and dark body canvas rules injected from src/index.css
  cleaned = cleaned
    .replace(/color-scheme\s*:\s*dark\s*;?/gi, 'color-scheme: light;')
    .replace(/background-color\s*:\s*#0b1120\s*;?/gi, 'background-color: #ffffff;')
    .replace(/background-color\s*:\s*#020617\s*;?/gi, 'background-color: #ffffff;')
    .replace(/background-color\s*:\s*#171b21\s*;?/gi, 'background-color: #ffffff;');

  return cleaned;
}

export function buildStandaloneResumeHtmlDocument(options: {
  fullName?: string;
  resumeInnerHtml: string;
  embeddedStylesHtml?: string;
}): string {
  const cleanName = (options.fullName || 'Resume').replace(/[^a-zA-Z0-9_-]/g, '_');
  const sanitizedStyles = sanitizeEmbeddedStylesForPrint(options.embeddedStylesHtml || '');

  return `<!DOCTYPE html>
<html lang="en" class="light" style="color-scheme: light only !important; background: #ffffff !important; background-color: #ffffff !important;">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
  <title>${cleanName} - JIGSY INDIA Resume</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800&family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  ${sanitizedStyles}
  <style id="jigsy-print-white-canvas-lock">
    @page {
      size: A4 portrait;
      margin: 8mm 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    :root, html, body {
      color-scheme: light only !important;
      background: #ffffff !important;
      background-color: #ffffff !important;
      color: #0f172a !important;
      margin: 0 !important;
      padding: 0 !important;
      min-height: 100vh !important;
      width: 100% !important;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .print-sheet-container {
      width: 100% !important;
      max-width: 820px !important;
      margin: 0 auto !important;
      padding: 16px !important;
      background: #ffffff !important;
      background-color: #ffffff !important;
    }
    .print-sheet-container .resume-print-target {
      box-shadow: none !important;
      border: none !important;
      border-radius: 0 !important;
      margin: 0 auto !important;
    }
    @media print {
      .print-sheet-container {
        max-width: 100% !important;
        padding: 0 !important;
      }
    }
  </style>
</head>
<body style="background: #ffffff !important; background-color: #ffffff !important; color: #0f172a !important; margin: 0 !important; padding: 0 !important;">
  <div class="print-sheet-container">
    ${options.resumeInnerHtml}
  </div>
</body>
</html>`;
}

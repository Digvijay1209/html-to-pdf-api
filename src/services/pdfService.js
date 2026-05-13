const puppeteer = require('puppeteer');

const TIMEOUT_MS = 30_000;

function buildPdfOptions(body) {
  const { format, landscape, margin, printBackground } = body;

  const options = {
    format: ['A4', 'Letter'].includes(format) ? format : 'A4',
    landscape: landscape === true,
    printBackground: printBackground !== false,
    timeout: TIMEOUT_MS,
  };

  if (margin && typeof margin === 'object') {
    options.margin = {
      top: margin.top ?? '0px',
      right: margin.right ?? '0px',
      bottom: margin.bottom ?? '0px',
      left: margin.left ?? '0px',
    };
  }

  return options;
}

async function htmlToPdf(html, options) {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote', '--single-process'],
  });

  try {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(TIMEOUT_MS);

    await page.setContent(html, { waitUntil: 'networkidle0', timeout: TIMEOUT_MS });

    const pdf = await page.pdf(options);
    return pdf;
  } finally {
    await browser.close();
  }
}

async function urlToPdf(url, options) {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote', '--single-process'],
  });

  try {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(TIMEOUT_MS);

    await page.goto(url, { waitUntil: 'networkidle0', timeout: TIMEOUT_MS });

    const pdf = await page.pdf(options);
    return pdf;
  } finally {
    await browser.close();
  }
}

module.exports = { htmlToPdf, urlToPdf, buildPdfOptions };

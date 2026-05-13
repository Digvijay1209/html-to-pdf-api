const express = require('express');
const { htmlToPdf, urlToPdf, buildPdfOptions } = require('../services/pdfService');

const router = express.Router();

router.post('/convert', async (req, res) => {
  const { html } = req.body;

  if (!html || typeof html !== 'string' || html.trim() === '') {
    return res.status(400).json({ error: 'Bad Request: "html" field is required and must be a non-empty string' });
  }

  try {
    const pdfOptions = buildPdfOptions(req.body);
    const pdf = await htmlToPdf(html, pdfOptions);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="output.pdf"',
      'Content-Length': pdf.length,
    });
    res.send(pdf);
  } catch (err) {
    if (err.name === 'TimeoutError' || err.message?.includes('timeout')) {
      return res.status(504).json({ error: 'Conversion timed out after 30 seconds' });
    }
    console.error('HTML conversion error:', err.message);
    res.status(500).json({ error: 'PDF conversion failed', detail: err.message });
  }
});

router.post('/convert/url', async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Bad Request: "url" field is required' });
  }

  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: 'Bad Request: "url" is not a valid URL' });
  }

  try {
    const pdfOptions = buildPdfOptions(req.body);
    const pdf = await urlToPdf(url, pdfOptions);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="output.pdf"',
      'Content-Length': pdf.length,
    });
    res.send(pdf);
  } catch (err) {
    if (err.name === 'TimeoutError' || err.message?.includes('timeout')) {
      return res.status(504).json({ error: 'Conversion timed out after 30 seconds' });
    }
    console.error('URL conversion error:', err.message);
    res.status(500).json({ error: 'PDF conversion failed', detail: err.message });
  }
});

module.exports = router;

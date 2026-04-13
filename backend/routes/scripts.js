const express = require('express');
const router = express.Router();
const { getScripts } = require('../services/scriptParser');

router.get('/', async (req, res) => {
  try {
    const scripts = await getScripts();
    res.json(scripts);
  } catch (error) {
    console.error('Error reading scripts:', error);
    res.status(500).json({ error: 'Failed to read scripts' });
  }
});

module.exports = router;

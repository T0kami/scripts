const express = require('express');
const router = express.Router();
const { executeScript } = require('../services/executor');

router.post('/', async (req, res) => {
  const { server, script, params } = req.body;
  
  if (!server || !script) {
    return res.status(400).json({ error: 'Server and script are required' });
  }

  try {
    const result = await executeScript(server, script, params);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;

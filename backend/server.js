require('dotenv').config();
const express = require('express');
const basicAuth = require('./middleware/auth');
const scriptsRouter = require('./routes/scripts');
const executeRouter = require('./routes/execute');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use('/api', basicAuth);
app.use('/api/scripts', scriptsRouter);
app.use('/api/execute', executeRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});

function basicAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.set('WWW-Authenticate', 'Basic realm="Diagnostic Launchpad"');
    return res.status(401).send('Authentication required.');
  }

  const base64auth = (authHeader.split(' ')[1] || '');
  const [user, pwd] = Buffer.from(base64auth, 'base64').toString().split(':');

  if (user === process.env.AUTH_USER && pwd === process.env.AUTH_PASS) {
    return next();
  } else {
    res.set('WWW-Authenticate', 'Basic realm="Diagnostic Launchpad"');
    return res.status(401).send('Authentication required.');
  }
}

module.exports = basicAuth;

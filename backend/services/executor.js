const fs = require('fs');
const path = require('path');
const { Client } = require('ssh2');
const { getScripts } = require('./scriptParser');

function escapeShellArg(arg) {
  return `'${String(arg).replace(/'/g, "'\\''")}'`;
}

async function executeScript(server, scriptName, paramsObject = {}) {
  // Validate server
  if (!/^[a-zA-Z0-9._-]+$/.test(server)) {
    throw new Error('Invalid server name');
  }

  // Validate script name against allowlist
  const scripts = await getScripts();
  const allowedScript = scripts.find(s => s.id === scriptName);
  if (!allowedScript) {
    throw new Error('Script not found or not allowed');
  }

  // Cross-validate paramsObject against allowedScript.params
  const safeParams = {};
  const allowedParamNames = allowedScript.params.map(p => p.name);
  for (const [k, v] of Object.entries(paramsObject)) {
    if (!allowedParamNames.includes(k)) {
      throw new Error(`Parameter '${k}' is not allowed for this script`);
    }
    safeParams[k] = v;
  }

  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '..', 'scripts', scriptName);
    
    // Inject parameters safely via exports block prepended to script
    let exportsBlock = `export TARGET_SERVER=${escapeShellArg(server)}\n`;
    for (const [k, v] of Object.entries(safeParams)) {
      exportsBlock += `export ${k}=${escapeShellArg(v)}\n`;
    }

    const scriptContent = fs.readFileSync(scriptPath, 'utf8');
    const finalScript = exportsBlock + '\n' + scriptContent;

    const conn = new Client();
    
    conn.on('ready', () => {
      conn.exec('bash -s', (err, stream) => {
        if (err) {
          conn.end();
          return resolve({ stdout: '', stderr: '', exitCode: -1, error: err.message });
        }
        
        let stdout = '';
        let stderr = '';

        stream.on('close', (code, signal) => {
          conn.end();
          resolve({ stdout, stderr, exitCode: code });
        }).on('data', (data) => {
          stdout += data.toString();
        }).stderr.on('data', (data) => {
          stderr += data.toString();
        });

        // Write the dynamically generated bash script into the SSH stream
        stream.write(finalScript);
        stream.end();
      });
    }).on('error', (err) => {
      resolve({ stdout: '', stderr: '', exitCode: -1, error: 'SSH Connection Error: ' + err.message });
    });

    const privateKeyPath = process.env.SSH_KEY_PATH || path.join(__dirname, '..', '..', '.vagrant', 'machines', 'default', 'virtualbox', 'private_key');
    const pk = fs.existsSync(privateKeyPath) ? fs.readFileSync(privateKeyPath) : undefined;
    
    let sshHost = server;
    if (server === 'TEST_VAGRANT') {
      sshHost = '192.168.56.10'; // Map for local test Vagrant VM
    }

    conn.connect({
      host: sshHost,
      port: 22,
      username: process.env.SSH_USERNAME || 'vagrant',
      privateKey: pk,
      password: process.env.SSH_PASSWORD || 'vagrant',
      readyTimeout: 30000
    });
  });
}

module.exports = { executeScript };

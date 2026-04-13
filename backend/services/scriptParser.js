const fs = require('fs').promises;
const path = require('path');

const SCRIPTS_DIR = path.join(__dirname, '..', 'scripts');

async function getScripts() {
  try {
    const files = await fs.readdir(SCRIPTS_DIR);
    const shFiles = files.filter(f => f.endsWith('.sh'));
    
    const scripts = [];
    
    for (const file of shFiles) {
      const filePath = path.join(SCRIPTS_DIR, file);
      const content = await fs.readFile(filePath, 'utf-8');
      
      const lines = content.split('\n');
      const metadata = {
        id: file,
        name: file,
        description: '',
        params: []
      };
      
      for (const line of lines) {
        if (!line.trim().startsWith('#')) continue;
        
        const nameMatch = line.match(/@name:\s*(.*)/);
        if (nameMatch) metadata.name = nameMatch[1].trim();
        
        const descMatch = line.match(/@description:\s*(.*)/);
        if (descMatch) metadata.description = descMatch[1].trim();
        
        const paramMatch = line.match(/@param:\s*([a-zA-Z0-9_-]+)\s*(?:-\s*(.*))?/);
        if (paramMatch) {
          metadata.params.push({
            name: paramMatch[1].trim(),
            description: paramMatch[2] ? paramMatch[2].trim() : ''
          });
        }
      }
      
      scripts.push(metadata);
    }
    
    return scripts;
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.warn(`Scripts directory not found: ${SCRIPTS_DIR}. Returning empty list.`);
      return [];
    }
    throw err;
  }
}

module.exports = { getScripts };

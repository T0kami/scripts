const path = require('path');
const { executeScript } = require('../services/executor');

async function runTest() {
  console.log('--- Starting TDD SSH Execution Test ---');
  try {
    const result = await executeScript('192.168.56.10', 'check_cpu.sh');
    
    if (result.exitCode === 0 && result.stdout.includes('Simulating CPU check...')) {
      console.log('✅ SSH execution successful!');
      console.log('Output:', result.stdout.trim());
    } else {
      console.error('❌ Test failed. Exit code:', result.exitCode);
      console.error('STDOUT:', result.stdout);
      console.error('STDERR:', result.stderr);
      console.error('ERRORMSG:', result.error);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Thrown Exception inside Test:', err);
    process.exit(1);
  }
}

runTest();

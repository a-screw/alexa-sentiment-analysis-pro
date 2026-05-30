import { spawn } from 'child_process';

const child = spawn('python3', ['debug_vocabulary.py']);

child.stdout.on('data', (data) => {
    process.stdout.write(data.toString());
});

child.stderr.on('data', (data) => {
    process.stderr.write(data.toString());
});

child.on('close', (code) => {
    console.log(`[*] Checked vocabulary with code ${code}`);
    process.exit(code || 0);
});

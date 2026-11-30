import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const clientDir = fileURLToPath(new URL('../', import.meta.url))
const serverEntry = fileURLToPath(new URL('../../server/index.js', import.meta.url))

const server = spawn(process.execPath, [serverEntry], {
  cwd: fileURLToPath(new URL('../../server/', import.meta.url)),
  env: { ...process.env, API_PORT: '5001' },
  stdio: 'inherit',
})
const client = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
  cwd: clientDir,
  stdio: 'inherit',
})

function stop() {
  if (!server.killed) server.kill()
  if (!client.killed) client.kill()
}

server.on('error', error => console.error('Could not start API server:', error.message))
client.on('error', error => console.error('Could not start web client:', error.message))
server.on('exit', code => {
  if (code && code !== 0) console.error(`API server exited with code ${code}`)
})
client.on('exit', code => {
  if (code && code !== 0) console.error(`Web client exited with code ${code}`)
})
process.on('SIGINT', stop)
process.on('SIGTERM', stop)

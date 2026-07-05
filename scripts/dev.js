import { spawn } from 'child_process'

const isWin = process.platform === 'win32'

function run(command, args) {
  return spawn(command, args, {
    stdio: 'inherit',
    shell: isWin,
  })
}

const server = run('node', ['server/index.js'])
const client = run(isWin ? 'npx.cmd' : 'npx', ['vite'])

function shutdown() {
  server.kill()
  client.kill()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

server.on('exit', (code) => {
  if (code !== 0 && code !== null) shutdown()
})

client.on('exit', (code) => {
  if (code !== 0 && code !== null) shutdown()
})

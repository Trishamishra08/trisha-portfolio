// Runs the backend's Maven wrapper from the repo root, on any OS: `node scripts/mvn.mjs spring-boot:run`.
// Needs only a JDK 21+ on PATH (or JAVA_HOME); Maven itself is downloaded by the wrapper on first use.
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const backend = fileURLToPath(new URL('../backend', import.meta.url))
const win = process.platform === 'win32'
const wrapper = path.join(backend, win ? 'mvnw.cmd' : 'mvnw')
const args = process.argv.slice(2)

// .cmd files must run through a shell on Windows; one quoted command string keeps paths with spaces intact
const child = win ? spawn(`"${wrapper}" ${args.join(' ')}`, { cwd: backend, stdio: 'inherit', shell: true }) : spawn(wrapper, args, { cwd: backend, stdio: 'inherit' })
child.on('error', (e) => {
  console.error(`Could not start Maven: ${e.message}\nInstall a JDK 21+ and make sure \`java -version\` works.`)
  process.exit(1)
})
child.on('exit', (code) => process.exit(code ?? 1))

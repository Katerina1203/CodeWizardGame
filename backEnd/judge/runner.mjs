import * as fs from 'node:fs/promises'
import { performance } from 'node:perf_hooks'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const RESULT_MARKER = '__JUDGE_RESULT__'

function safeMessage(err) {
  if (err && typeof err === 'object' && 'message' in err) return String(err.message)
  return String(err)
}

async function readConfig() {
  const raw = await fs.readFile('/work/tests.json', 'utf8')
  return JSON.parse(raw)
}

function withTimeout(promise, ms, label) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(label || 'Timed out')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

async function main() {
  const started = performance.now()

  let cfg
  try {
    cfg = await readConfig()
  } catch (e) {
    emit({
      status: 'runtime_error',
      tests: [],
      message: `Failed to read tests: ${safeMessage(e)}`,
    })
    return
  }

  const functionName = String(cfg?.functionName || '')
  const tests = Array.isArray(cfg?.tests) ? cfg.tests : []
  const timeLimitMs = Number(cfg?.timeLimitMs || 2000)

  if (!functionName) {
    emit({ status: 'runtime_error', tests: [], message: 'Missing functionName in tests.' })
    return
  }

  let userMod
  try {
    userMod = await import(pathToFileURL('/work/user.mjs').href)
  } catch (e) {
    emit({
      status: 'runtime_error',
      tests: [],
      message: `Failed to load submission: ${safeMessage(e)}`,
    })
    return
  }

  // Prefer normalized export. Then named export. Then default export.
  // This lets students solve with `export default function(...) {}` without a name.
  const fn = userMod?.__judge_export__ ?? userMod?.[functionName] ?? userMod?.default
  if (typeof fn !== 'function') {
    emit({
      status: 'runtime_error',
      tests: [],
      message: `Submission must define function '${functionName}' (or export a default function).`,
    })
    return
  }

  const perTestBudget = Math.max(50, Math.floor(timeLimitMs / Math.max(1, tests.length)))
  const results = []
  let anyFailed = false

  for (const t of tests) {
    const name = String(t?.name || 'test')
    const args = Array.isArray(t?.args) ? t.args : []
    const expected = t?.expected

    try {
      const out = await withTimeout(Promise.resolve(fn(...args)), perTestBudget, `Test '${name}' timed out`)
      const passed = isDeepStrictEqual(out, expected)
      results.push(passed ? { name, passed: true } : { name, passed: false, message: 'Wrong answer.' })
      if (!passed) anyFailed = true
    } catch (e) {
      results.push({ name, passed: false, message: safeMessage(e) })
      anyFailed = true
      // Treat exceptions as runtime errors overall, but still report per-test.
      emit({
        status: 'runtime_error',
        tests: results,
        message: safeMessage(e),
        runtimeMs: Math.round(performance.now() - started),
      })
      return
    }
  }

  emit({
    status: anyFailed ? 'wrong_answer' : 'accepted',
    tests: results,
    runtimeMs: Math.round(performance.now() - started),
  })
}

function emit(obj) {
  // Output is parsed by the backend using RESULT_MARKER + JSON payload.
  // Keep it as a single line to be easy to extract.
  process.stdout.write(`${RESULT_MARKER}${JSON.stringify(obj)}\n`)
}

await main()


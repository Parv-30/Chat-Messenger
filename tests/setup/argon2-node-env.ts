// argon2-browser's Emscripten-generated WASM loader (node_modules/argon2-browser/dist/argon2.js)
// reads its config from `self.Module` and, in modern Node, unconditionally attempts to fetch()
// the .wasm binary over HTTP (because Node now ships global `fetch` and
// `WebAssembly.instantiateStreaming`, which the loader's browser-path check doesn't guard
// against). Node has no `self` global by default, so any override placed on `global.Module`
// is silently ignored and the loader falls through to the network fetch, which fails in the
// test environment. Polyfilling `self` and pre-seeding `self.Module.instantiateWasm` to read
// the .wasm file from disk makes the loader use the real WASM binary instead.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const globalAny = globalThis as unknown as { self?: typeof globalThis; Module?: unknown }

if (typeof globalAny.self === 'undefined') {
  globalAny.self = globalThis
}

const here = path.dirname(fileURLToPath(import.meta.url))
const wasmPath = path.resolve(here, '../../node_modules/argon2-browser/dist/argon2.wasm')
const wasmBinary = new Uint8Array(readFileSync(wasmPath))

;(globalAny.self as unknown as { Module: unknown }).Module = {
  wasmBinary,
  instantiateWasm(info: WebAssembly.Imports, receiveInstance: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void) {
    WebAssembly.instantiate(wasmBinary, info).then((result) => {
      receiveInstance(result.instance, result.module)
    })
    return {}
  },
}

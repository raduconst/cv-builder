import { defineConfig } from 'jest'

export default defineConfig({
  testEnvironment: 'node',
  extensionsToTreatAsEsm: ['.ts'],
  transform: {},
})

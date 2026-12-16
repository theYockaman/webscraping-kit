import { run } from './run.js';

try {
  const { code, out } = await run(process.argv.slice(2));
  (code === 0 ? console.log : console.error)(out.trimEnd());
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

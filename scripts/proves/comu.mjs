// Eines compartides per les proves de Node.
let errors = 0;
export const bad = (...what) => { if (errors++ < 20) console.log('  ✗', ...what); };
export function end(summary) {
  console.log(`  ${summary} · ${errors} errors`);
  process.exit(errors ? 1 : 0);
}

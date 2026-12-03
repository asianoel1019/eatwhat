import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('PowerShell script encoding guard', () => {
  it('ensures scripts/scp-deploy.ps1 has UTF-8 BOM (EF BB BF) for Windows PowerShell 5.1', () => {
    const scriptPath = path.resolve(process.cwd(), 'scripts/scp-deploy.ps1');
    const buf = fs.readFileSync(scriptPath);
    expect(buf[0]).toBe(0xef);
    expect(buf[1]).toBe(0xbb);
    expect(buf[2]).toBe(0xbf);
  });
});

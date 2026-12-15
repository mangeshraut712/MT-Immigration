import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

function dep(pkg: PackageJson, name: string): string {
  return pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? '';
}

describe('README stack versions', () => {
  const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as PackageJson;
  const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8');

  it('quotes the Next.js, Tailwind, Zod, and Jest versions declared in package.json', () => {
    expect(dep(pkg, 'next')).toBe('^16.4.6');
    expect(readme).toContain('Next.js-16.4.6-');
    expect(readme).toMatch(/`next`\s+\|\s+`16\.4\.6`/);
    expect(readme).not.toMatch(/Next\.js 16\.2\b/);
    expect(readme).not.toContain('16.2.0');

    expect(dep(pkg, 'tailwindcss')).toBe('^4.3.3');
    expect(readme).toMatch(/`tailwindcss`\s+\|\s+`4\.3\.3`/);
    expect(readme).not.toContain('3.4.18');

    expect(dep(pkg, 'zod')).toBe('^4.6.7');
    expect(readme).toMatch(/`zod`\s+\|\s+`4\.6\.7`/);
    expect(readme).not.toContain('4.1.13');

    expect(dep(pkg, 'jest')).toMatch(/^\^30\./);
    expect(dep(pkg, '@testing-library/react')).toMatch(/^\^16\./);
    expect(dep(pkg, '@testing-library/jest-dom')).toMatch(/^\^6\./);
    expect(readme).toContain('`30.x`, `16.x`, `6.x`');
    expect(readme).not.toContain('`29.x`, `13.x`, `5.x`');
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');

test('production dist/index.html exists, uses subpath assets, and sets mobile-native viewport', () => {
  const entry = path.join(distDir, 'index.html');
  assert.ok(fs.existsSync(entry), 'Expected dist/index.html to exist after build');

  const html = fs.readFileSync(entry, 'utf8');
  assert.match(html, /<html[^>]+lang="zh-CN"/i, 'HTML should declare lang="zh-CN"');
  assert.match(html, /viewport-fit=cover/i, 'Viewport must include viewport-fit=cover');
  assert.doesNotMatch(html, /user-scalable=no|maximum-scale=1/i, 'Must never disable pinch zoom');
  assert.match(html, /<title>[^<]+<\/title>/i, 'Entry HTML must have a non-empty <title>');
  // Verify built script/css do not hardcode broken root "/assets/" or MSYS-mangled Windows paths
  assert.doesNotMatch(html, /src="\/assets\//, 'Script path must respect Vite base subpath');
  assert.doesNotMatch(html, /Program Files/i, 'Built asset URLs must not contain MSYS-converted Windows paths');
});

test('PWA manifest, service worker, icons, and 404 fallback exist and are valid', () => {
  const manifestPath = path.join(distDir, 'manifest.webmanifest');
  assert.ok(fs.existsSync(manifestPath), 'Expected dist/manifest.webmanifest to exist');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.ok(manifest.name && manifest.short_name, 'Manifest must define name and short_name');
  assert.equal(manifest.display, 'standalone', 'Manifest display should be standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2, 'Manifest should list PWA icons');

  assert.ok(fs.existsSync(path.join(distDir, 'sw.js')), 'Expected dist/sw.js to exist');
  assert.ok(fs.existsSync(path.join(distDir, '404.html')), 'Expected dist/404.html for GitHub Pages refresh');
  assert.ok(fs.existsSync(path.join(distDir, 'icons', 'icon-192.png')), 'Expected icon-192.png');
  assert.ok(fs.existsSync(path.join(distDir, 'icons', 'icon-512.png')), 'Expected icon-512.png');
});

test('knowledge datasets meet minimum content volume targets without placeholder markers', () => {
  const countryFiles = [
    'countriesPriority1.ts',
    'countriesPriority2.ts',
    'countriesPriority3.ts',
    'countriesGlobalAsiaOceania.ts',
    'countriesGlobalEuropeAmericas.ts',
    'countriesGlobalAfrica.ts',
  ];
  let totalCountries = 0;
  for (const cf of countryFiles) {
    const content = fs.readFileSync(path.join(root, 'src', 'data', cf), 'utf8');
    totalCountries += (content.match(/iso2:\s*'[a-z]{2}'/g) || []).length;
    assert.doesNotMatch(content, /TODO|FIXME|lorem ipsum|待补充/i, `${cf} must not contain placeholders`);
  }
  assert.ok(totalCountries >= 193, `Expected >= 193 countries, found ${totalCountries}`);

  const geo = fs.readFileSync(path.join(root, 'src', 'data', 'geographyTopics.ts'), 'utf8');
  const geoCount = (geo.match(/id:\s*'geo-ch\d+-/g) || []).length;
  assert.ok(geoCount >= 100, `Expected >= 100 geography topics, found ${geoCount}`);

  const cp = fs.readFileSync(path.join(root, 'src', 'data', 'chokepoints.ts'), 'utf8');
  const cpCount = (cp.match(/nameZh:/g) || []).length;
  assert.ok(cpCount >= 50, `Expected >= 50 chokepoints, found ${cpCount}`);

  const gp = fs.readFileSync(path.join(root, 'src', 'data', 'geopolitics.ts'), 'utf8');
  const gpCount = (gp.match(/moduleIndex:/g) || []).length;
  assert.ok(gpCount >= 50, `Expected >= 50 geopolitics topics, found ${gpCount}`);

  const orgs = fs.readFileSync(path.join(root, 'src', 'data', 'organizations.ts'), 'utf8');
  const orgCount = (orgs.match(/foundedYear:/g) || []).length;
  assert.ok(orgCount >= 30, `Expected >= 30 international organizations, found ${orgCount}`);

  const hist = fs.readFileSync(path.join(root, 'src', 'data', 'historyEvents.ts'), 'utf8');
  const histCount = (hist.match(/sortYear:/g) || []).length;
  assert.ok(histCount >= 100, `Expected >= 100 history events, found ${histCount}`);

  // No placeholder markers in data files
  for (const text of [geo, cp, gp, orgs, hist]) {
    assert.doesNotMatch(text, /TODO|FIXME|lorem ipsum|待补充/i, 'Datasets must not contain placeholder markers');
  }
});

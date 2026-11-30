// デザイン案を proposals/ に書き出す。node tools/build-proposals.mjs
// 内容は本番の index.html と okaeri/index.html から読むので、本番を編集したら作り直す。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadData, writeAssets } from './proposals/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = root + '/proposals';
const { bt, ok } = loadData(root);
const assets = writeAssets(bt, out + '/assets');

const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b', 'c'];
for (const id of ids) {
  const mod = await import(`./proposals/${id}.mjs`);
  fs.writeFileSync(`${out}/${id}-bloomterra.html`, mod.renderBT(bt, assets));
  fs.writeFileSync(`${out}/${id}-okaeri.html`, mod.renderOK(ok, assets));
  console.log('wrote', id);
}

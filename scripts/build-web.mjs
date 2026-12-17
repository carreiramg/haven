// Gera web-teste/index.html: a app inteira num só ficheiro HTML (para partilhar com testers).
// Uso: npm run build:web
import { execSync } from 'node:child_process';
import fs from 'node:fs';

execSync('npx expo export -p web', { stdio: 'inherit' });
let html = fs.readFileSync('dist/index.html', 'utf8');
const m = html.match(/<script src="([^"]+)" defer><\/script>/);
if (!m) throw new Error('Não encontrei o script da build em dist/index.html');
const js = fs.readFileSync('dist' + m[1], 'utf8').replace(/<\/script/gi, '<\\/script');
const swap = (a, b) => {
  if (html.includes(a)) html = html.split(a).join(b);
};
swap('<html lang="en">', '<html lang="pt-PT">');
swap('<link rel="icon" href="/favicon.ico"/>', '');
swap('<meta httpEquiv="X-UA-Compatible" content="IE=edge" />', '');
swap(
  '<title>HAVEN</title>',
  '<title>HAVEN — versão de teste</title>\n    <meta name="claude:search" content="Versão de teste da app HAVEN, uma app minimalista de hábitos. Mostra uma percentagem de foco, um avatar fofo em cenários que mudam com a atividade (escritório, ginásio, natureza), um copo de água interativo, blocos de foco sem distrações e um modo desligar para a noite ou para casa." />\n    <style>html,body{background:#F3F5F9}</style>',
);
const i = html.indexOf(m[0]);
html = html.slice(0, i) + '<script>' + js + '</script>' + html.slice(i + m[0].length);
fs.mkdirSync('web-teste', { recursive: true });
fs.writeFileSync('web-teste/index.html', html);
console.log(`web-teste/index.html · ${(html.length / 1024 / 1024).toFixed(2)} MB`);

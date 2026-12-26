const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8').replace(/\r\n/g,'\n');
const js=['platform.js','library.js','dictionary.js','validate.ts','merge.js','backup.js','planner.js','lessons.js','words.js','start.js'].map(read).join('\n;\n');
const bundle=esbuild.transformSync(js,{loader:'ts',target:'es2018',format:'iife',charset:'utf8',legalComments:'none',minifyWhitespace:true});
const css=['base.css','mobile.css','embedded.css'].map(read).join('\n');
const html=`<!doctype html>
<html lang="zh-CN" data-theme="dark"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#10151e">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="六级日课">
<meta name="format-detection" content="telephone=no">
<meta name="referrer" content="no-referrer">
<meta name="description" content="每天一小时练习大学英语六级。词汇、语法、阅读、听力分项测评，支持查词、跟读和生词复习。">
<title>六级日课 · 90 天英语练习册</title>
<link rel="icon" href="./favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
<link rel="manifest" href="./study.webmanifest">
<style>${css}</style>
</head><body>
<noscript>请开启 JavaScript 后重新打开练习册。</noscript>
${read('workbook.html')}
${read('account.html')}
<script>${bundle.code.replace(/<\/script/gi,'<\\/script')}</script>
</body></html>`;
const dest=path.join(__dirname,'docs','index.html');
if(html.split('</script>').length!==2)throw Error('Embedded script delimiter');
if(/chatgpt|api\/progress|oai-authenticated|appgprj_|:\\\\Users/i.test(html))throw Error('Unexpected dependency in the public build');
fs.writeFileSync(dest,html);
console.log('Built',Buffer.byteLength(html),'bytes');

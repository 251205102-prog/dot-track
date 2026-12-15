'use strict';
const {createServer} = require('node:http');
const {render} = require('./build.cjs');
const {output,csp} = render();
const host = '127.0.0.1:4178';
const types = {html:'text/html',js:'text/javascript',css:'text/css'};
createServer((req,res) => {
  const name = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (req.headers.host !== host || !['GET','HEAD'].includes(req.method) ||
      !req.url.startsWith('/') || !output.has(name) || name === '_headers') {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200,{
    'Content-Type':types[name.split('.').pop()]+'; charset=utf-8',
    'Content-Security-Policy':csp,
    'Cache-Control':'no-store',
    'Referrer-Policy':'no-referrer',
    'X-Content-Type-Options':'nosniff'
  });
  res.end(req.method === 'HEAD' ? '' : output.get(name));
}).listen(4178,'127.0.0.1', () => console.log('http://'+host+'/'));

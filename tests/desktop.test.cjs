'use strict';
const { test }=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const MAIN=path.join(__dirname,'../desktop/main.js');
function boot() {
  const state={};
  class BrowserWindow {
    constructor(options) {this.options=options;this.handlers={};this.webContents={handlers:{},setWindowOpenHandler:fn=>state.openHandler=fn,on:(name,fn)=>this.webContents.handlers[name]=fn};state.window=this;}
    once(event,callback) {this.handlers[event]=callback;}
    loadURL(url) {this.url=url;}
    static getAllWindows(){return state.window?[state.window]:[];}
  }
  const electron={
    app:{requestSingleInstanceLock:()=>true,whenReady:()=>Promise.resolve(),on:(name,fn)=>state['app_'+name]=fn,quit:()=>state.quit=true},
    BrowserWindow,
    Menu:{buildFromTemplate:items=>items,setApplicationMenu:()=>{}},
    net:{fetch:async(url)=>({url})},
    protocol:{registerSchemesAsPrivileged:spec=>state.scheme=spec,handle:(scheme,fn)=>state.handler=fn},
    session:{defaultSession:{setPermissionRequestHandler:handler=>state.permissions=handler,setPermissionCheckHandler:handler=>state.permissionCheck=handler}},
    shell:{openExternal:async url=>{state.external=url;}}
  };
  const ctx={require:id=>id==='electron'?electron:require(id), __dirname:path.dirname(MAIN), module:{exports:{}},console,process,URL,Response};
  vm.runInNewContext(fs.readFileSync(MAIN,'utf8'),ctx,{filename:MAIN});
  return {state, exported:ctx.module.exports};
}
 test('Desktop öffnet ausschließlich lokale Seiten und aktiviert Browser-Sandbox',async()=>{
  const {state}=boot();await new Promise(setImmediate);
  assert.equal(state.window.url,'liveeq://app/index.html');
  assert.equal(state.window.options.webPreferences.nodeIntegration,false);
  assert.equal(state.window.options.webPreferences.contextIsolation,true);
  assert.equal(state.window.options.webPreferences.sandbox,true);
  assert.equal(state.window.options.webPreferences.webSecurity,true);
  assert.equal(state.scheme[0].privileges.standard,true);
  assert.equal(state.permissionCheck(),false);
 });
 test('Desktop-Protokoll akzeptiert nur erlaubte lokale Dateien',async()=>{
  const {state,exported}=boot();await new Promise(setImmediate);
  for(const name of ['index.html','mixer.html','eq-lab.html','audio-engine.js','style.css']){
    assert.equal(exported.localName('liveeq://app/'+name),name);
    assert.ok((await state.handler({url:'liveeq://app/'+name})).url.startsWith('file:'));
  }
  for(const url of ['https://evil.test/','liveeq://other/index.html','liveeq://app/private.env','liveeq://app/%2e%2e/passwd','liveeq://app/%5cprivate.txt']){
    assert.equal(exported.localName(url),null,url);
    assert.equal((await state.handler({url})).status,404);
  }
 });
 test('Desktop verhindert Navigation ins Netz und gestattet nur bekannte Fachquellen',async()=>{
  const {state,exported}=boot();await new Promise(setImmediate);
  assert.equal(exported.allowedExternal('https://www.shure.com/de'),true);
  assert.equal(exported.allowedExternal('https://evil.shure.com/'),false);
  assert.equal(exported.allowedExternal('http://www.shure.com'),false);
  const fn=state.window.webContents.handlers['will-navigate'];
  let prevented=false;fn({preventDefault:()=>prevented=true},'https://example.com/evil');assert.equal(prevented,true);
  prevented=false;fn({preventDefault:()=>prevented=true},'liveeq://app/mixer.html');assert.equal(prevented,false);
  assert.equal(state.openHandler({url:'https://malicious.example.com'}).action,'deny');
 });

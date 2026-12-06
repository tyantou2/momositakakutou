const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../js/vdo-peer.js'),'utf8');
test('adapter forwards bounded SDK recovery and ignores events after teardown',async()=>{
 let sdk;class FakeSDK{constructor(options){this.options=options;this.handlers={};sdk=this;}addEventListener(n,fn){(this.handlers[n]||=[]).push(fn);}emit(n,detail={}){for(const fn of this.handlers[n]||[])fn({detail});}autoConnect(){return Promise.resolve({stop:()=>{this.stopped=true;}});}disconnect(){this.closed=true;}sendData(){return true;}}
 const box={VDONinjaSDK:FakeSDK,queueMicrotask};box.globalThis=box;vm.runInNewContext(source,box);const peer=new box.VdoPeer('test-room'),events=[];for(const name of ['open','disconnected','reconnecting','reconnected','error'])peer.on(name,e=>events.push([name,e]));await new Promise(setImmediate);assert.equal(sdk.options.maxReconnectAttempts,3);assert.equal(peer.open,true);
 sdk.emit('disconnected',{willReconnect:true});assert.equal(peer.disconnected,true);sdk.emit('reconnecting',{attempt:1});sdk.emit('reconnected');assert.equal(peer.open,true);sdk.emit('reconnectFailed');assert.equal(events.at(-1)[1].type,'recovery-failed');const count=events.length;peer.destroy();sdk.emit('reconnected');sdk.emit('reconnectFailed');assert.equal(events.length,count);assert.equal(sdk.closed,true);
});



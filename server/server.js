const WebSocket=require('ws');
const http=require('http');
const port=process.env.PORT||8081;
const server=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({ok:true,service:'Illegal Bikes Multiplayer'}));});
const wss=new WebSocket.Server({server});
const clients=new Map();let nextId=1;
function snapshot(mode){return [...clients.entries()].filter(([,p])=>p.mode===mode).map(([id,p])=>({id,x:p.x,y:p.y,z:p.z,name:p.name,mode:p.mode}));}
function broadcast(){for(const ws of wss.clients)if(ws.readyState===WebSocket.OPEN){const p=clients.get(ws.playerId);if(!p)continue;ws.send(JSON.stringify({type:'players',self:ws.playerId,players:snapshot(p.mode)}));}}
wss.on('connection',ws=>{const id=String(nextId++);clients.set(id,{x:0,y:0,z:0,name:'Rider',mode:'free'});ws.playerId=id;ws.send(JSON.stringify({type:'welcome',id}));broadcast();
ws.on('message',raw=>{if(raw.length>1024)return;let data;try{data=JSON.parse(raw.toString())}catch{return}const p=clients.get(id);if(!p||!data||typeof data!=='object')return;
if(data.type==='join'){if(typeof data.name==='string')p.name=data.name.slice(0,20);if(data.mode==='race'||data.mode==='free')p.mode=data.mode;broadcast()}
if(data.type==='move'){for(const k of ['x','y','z'])if(typeof data[k]==='number'&&Number.isFinite(data[k]))p[k]=Math.max(-300,Math.min(300,data[k]));broadcast()}
});
ws.on('close',()=>{clients.delete(id);broadcast()});
});
server.listen(port,'0.0.0.0',()=>console.log('Illegal Bikes multiplayer listening on '+port));
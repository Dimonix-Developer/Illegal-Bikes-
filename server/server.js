const WebSocket=require('ws');
const wss=new WebSocket.Server({port:process.env.PORT||8081});
const clients=new Map();let nextId=1;
function snapshot(){return [...clients.entries()].map(([id,p])=>({id,x:p.x,y:p.y,z:p.z,name:p.name}))}
function broadcast(){for(const ws of wss.clients)if(ws.readyState===WebSocket.OPEN){const payload=JSON.stringify({type:'players',self:ws.playerId,players:snapshot()});ws.send(payload)}}
wss.on('connection',ws=>{const id=String(nextId++);clients.set(id,{x:0,y:0,z:0,name:'Rider'});ws.playerId=id;ws.send(JSON.stringify({type:'welcome',id}));broadcast();
ws.on('message',raw=>{if(raw.length>1024)return;let data;try{data=JSON.parse(raw.toString())}catch{return}const p=clients.get(id);if(!p||!data||typeof data!=='object')return;
if(data.type==='join'&&typeof data.name==='string')p.name=data.name.slice(0,20);
if(data.type==='move'){for(const k of ['x','y','z'])if(typeof data[k]==='number'&&Number.isFinite(data[k]))p[k]=Math.max(-200,Math.min(200,data[k]));broadcast()}
});
ws.on('close',()=>{clients.delete(id);broadcast()});
});
wss.on('listening',()=>console.log('Chatly 3D multiplayer listening on '+(process.env.PORT||8081)));
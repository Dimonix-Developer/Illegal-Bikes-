const {app,BrowserWindow}=require('electron');
function createWindow(){const win=new BrowserWindow({width:1280,height:800,minWidth:800,minHeight:600,backgroundColor:'#101827',title:'Chatly 3D',webPreferences:{contextIsolation:true,nodeIntegration:false}});win.loadFile('index.html');}
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
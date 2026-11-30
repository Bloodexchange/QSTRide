const {spawn}=require('node:child_process');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
let closing=false,child;
function serve(){
 child=spawn(process.execPath,[path.join(root,'node_modules/expo/bin/cli'),'start','--localhost','--port','8081','--max-workers','2'],{cwd:root,stdio:'inherit',env:{...process.env,BROWSER:'none',EXPO_NO_TELEMETRY:'1'}});
 child.on('exit',code=>{if(!closing && code!==0){console.error('Metro exited. Retrying in 3 seconds.');setTimeout(serve,3000)}});
}
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{closing=true;child?.kill()});
serve();

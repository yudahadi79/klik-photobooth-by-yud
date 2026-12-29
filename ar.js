/* Klik! Photobooth V3 — original face effects using a browser-local landmark model.
   MediaPipe assets are loaded on demand; camera frames never leave this application. */
const AR=(()=>{
'use strict';
const SDK='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs';
const WASM='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const effects=[
 {id:'none',name:'Tanpa efek',icon:'○'},
 {id:'cat',name:'Cat Face',icon:'🐱'},
 {id:'bunny',name:'Bunny',icon:'🐰'},
 {id:'bear',name:'Teddy Bear',icon:'🐻'},
 {id:'love',name:'Love Hearts',icon:'💗'},
 {id:'blush',name:'Cute Blush',icon:'🌸'},
 {id:'sparkle',name:'Sparkle',icon:'✨'}
];
let video,overlay,picker,status,retry,mirror,model=null,loading=null,ready=false,active=false,busy=false,failed=false,choice='none',raf=0,lastVideoTime=-1,lastDetect=0,lastStamp=-1,faces=[],statusMessage='';
const byId=id=>document.getElementById(id);
function show(message,error=false){if(!status)return;if(message!==statusMessage){status.textContent=message;statusMessage=message;}retry.hidden=!error;retry.disabled=busy;}
function renderPicker(){if(!picker)return;picker.replaceChildren();for(const effect of effects){const b=document.createElement('button');b.type='button';b.disabled=busy;b.className=choice===effect.id?'selected':'';b.setAttribute('aria-pressed',choice===effect.id);const icon=document.createElement('span');icon.className='ar-thumb';icon.setAttribute('aria-hidden','true');icon.textContent=effect.icon;b.append(icon,document.createTextNode(effect.name));b.onclick=()=>choose(effect.id);picker.append(b);}}
function init(){video=byId('video');overlay=byId('arOverlay');picker=byId('arPicker');status=byId('arStatus');retry=byId('arRetry');mirror=byId('mirror');renderPicker();retry.onclick=()=>{if(busy)return;failed=false;if(model){try{model.close();}catch{}model=null;}ready=false;activate();};show('Pilih efek untuk mengikuti wajah.');window.addEventListener('resize',refresh);if(typeof ResizeObserver!=='undefined')new ResizeObserver(refresh).observe(overlay);}
function clear(){if(!overlay)return;const ctx=overlay.getContext('2d');ctx.clearRect(0,0,overlay.width,overlay.height);}
function halt(){if(raf)cancelAnimationFrame(raf);raf=0;faces=[];lastVideoTime=-1;lastDetect=0;clear();}
function choose(id){if(busy||!effects.some(e=>e.id===id))return;choice=id;renderPicker();if(id==='none'){halt();show('Tanpa efek wajah.');return;}if(!active){show('Aktifkan kamera untuk mencoba '+effects.find(e=>e.id===id).name+'.');return;}activate();}
async function getModel(){if(model&&ready)return model;if(loading)return loading;failed=false;loading=(async()=>{const {FaceLandmarker,FilesetResolver}=await import(SDK);const files=await FilesetResolver.forVisionTasks(WASM);const options={runningMode:'VIDEO',numFaces:2,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.5,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false};let result;try{result=await FaceLandmarker.createFromOptions(files,{...options,baseOptions:{modelAssetPath:MODEL,delegate:'GPU'}});}catch{result=await FaceLandmarker.createFromOptions(files,{...options,baseOptions:{modelAssetPath:MODEL,delegate:'CPU'}});}model=result;ready=true;return model;})();try{return await loading;}finally{loading=null;}}
async function activate(){if(!active||choice==='none')return;if(failed){show('Efek AR gagal dimuat. Coba lagi atau pilih tanpa efek.',true);return;}if(!ready)show('Memuat model wajah… perlu internet saat pertama kali.');
 try{await getModel();if(!active||choice==='none')return;if(!raf){lastVideoTime=-1;lastDetect=0;show('Arahkan wajah ke kamera.');raf=requestAnimationFrame(tick);}}
 catch(e){failed=true;ready=false;halt();if(active&&choice!=='none')show('Efek AR tidak tersedia. Periksa internet atau browser.',true);}
}
function start(){active=true;halt();if(choice==='none')show('Pilih efek untuk mengikuti wajah.');else activate();}
function stop(){active=false;halt();if(choice!=='none')show('Aktifkan kamera untuk melanjutkan efek wajah.');}
function reset(){stop();choice='none';busy=false;renderPicker();show('Pilih efek untuk mengikuti wajah.');}
function setBusy(value){busy=Boolean(value);if(picker)for(const b of picker.children)b.disabled=busy;if(retry)retry.disabled=busy;}
function infer(force=false){if(!active||!ready||!model||!video||video.readyState<2||!video.videoWidth)return false;if(!force&&video.currentTime===lastVideoTime)return true;try{const ts=Math.max(performance.now(),lastStamp+.01);lastStamp=ts;const result=model.detectForVideo(video,ts);faces=Array.isArray(result.faceLandmarks)?result.faceLandmarks:[];lastVideoTime=video.currentTime;show(faces.length?faces.length+' wajah terdeteksi · efek aktif':'Belum ada wajah terdeteksi. Arahkan wajah ke kamera.');return true;}catch(e){failed=true;ready=false;halt();show('Pelacakan wajah berhenti. Coba lagi.',true);return false;}}
function tick(time){raf=0;if(!active||choice==='none'||!ready)return;if(time-lastDetect>75){lastDetect=time;infer();}if(!ready)return;refresh();raf=requestAnimationFrame(tick);}
function refresh(){if(!overlay||!video)return;const rect=overlay.getBoundingClientRect();if(!rect.width||!rect.height)return;const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);if(overlay.width!==w)overlay.width=w;if(overlay.height!==h)overlay.height=h;const ctx=overlay.getContext('2d');ctx.clearRect(0,0,w,h);if(active&&ready&&choice!=='none'&&video.videoWidth)drawAll(ctx,w,h,video.videoWidth,video.videoHeight,mirror.checked,faces,choice);}
function bake(canvas){if(choice==='none')return true;if(!ready||!active||!video.videoWidth||!infer(true)||!faces.length)return false;const ctx=canvas.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.filter='none';drawAll(ctx,canvas.width,canvas.height,video.videoWidth,video.videoHeight,mirror.checked,faces,choice);ctx.restore();return true;}
// Same centered object-fit:cover projection for the live overlay and final image.
function projector(w,h,iw,ih,flipped){const scale=Math.max(w/iw,h/ih),dx=(w-iw*scale)/2,dy=(h-ih*scale)/2;return point=>{const x=point.x*iw*scale+dx;return {x:flipped?w-x:x,y:point.y*ih*scale+dy};};}
function drawAll(ctx,w,h,iw,ih,flipped,list,effect){const project=projector(w,h,iw,ih,flipped);for(const points of list){if(!points||points.length<455)continue;const p=i=>project(points[i]);const nose=p(1),forehead=p(10),chin=p(152),edges=[p(234),p(454)].sort((a,b)=>a.x-b.x),eyes=[p(33),p(263)].sort((a,b)=>a.x-b.x);const width=Math.hypot(edges[1].x-edges[0].x,edges[1].y-edges[0].y),angle=Math.atan2(eyes[1].y-eyes[0].y,eyes[1].x-eyes[0].x);if(!Number.isFinite(width)||width<5||!Number.isFinite(angle))continue;const f={nose,forehead,chin,edges,eyes,width,angle};drawEffect(ctx,f,effect);}}
function local(ctx,p,scale,angle,paint){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.scale(scale,scale);paint();ctx.restore();}
function shape(ctx,color,paint,stroke='#fff5f0',line=2){ctx.beginPath();paint(ctx);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=line;ctx.stroke();}}
function ellipse(ctx,x,y,rx,ry,fill,stroke=null,lw=2){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
function heart(ctx,x,y,r,color='#ef789e',angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);shape(ctx,color,p=>{p.moveTo(0,r*.85);p.bezierCurveTo(-r*1.6,-r*.2,-r*.65,-r*1.5,0,-r*.55);p.bezierCurveTo(r*.65,-r*1.5,r*1.6,-r*.2,0,r*.85);},'#fff6f5',1.7);ctx.restore();}
function star(ctx,x,y,r,color){ctx.save();ctx.translate(x,y);shape(ctx,color,p=>{p.moveTo(0,-r);p.quadraticCurveTo(r*.19,-r*.19,r,0);p.quadraticCurveTo(r*.2,r*.19,0,r);p.quadraticCurveTo(-r*.2,r*.19,-r,0);p.quadraticCurveTo(-r*.2,-r*.2,0,-r);},'#fff8eb',1.4);ctx.restore();}
function mix(a,b,t){return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};}
function blush(ctx,f,freckles){for(const side of [-1,1]){const edge=f.edges[side<0?0:1],center=mix(f.nose,edge,.65);local(ctx,center,f.width/100,f.angle,()=>{const gradient=ctx.createRadialGradient(0,0,1,0,0,13);gradient.addColorStop(0,'rgba(237,91,125,0.58)');gradient.addColorStop(1,'rgba(237,91,125,0)');ctx.save();ctx.scale(1,.65);ellipse(ctx,0,0,14,14,gradient);ctx.restore();if(freckles){[[-7,0],[-3,2],[2,-1],[6,1]].forEach(([x,y])=>ellipse(ctx,x,y,1,1,'rgba(157,75,61,.6)'));}});}}
function drawEffect(ctx,f,id){const scale=f.width/100,angle=f.angle,n=f.nose;const head=f.forehead;
 if(id==='cat'||id==='bunny'||id==='bear'){
  local(ctx,head,scale,angle,()=>{for(const side of [-1,1]){
   ctx.save();ctx.translate(side*(id==='bunny'?23:33),2);ctx.rotate(side*.18);
   if(id==='cat'){shape(ctx,'#b7a6be',p=>{p.moveTo(-17,7);p.quadraticCurveTo(-20,-21,-13,-41);p.quadraticCurveTo(-1,-37,18,2);},'#fff2e8',2.5);shape(ctx,'#efacc1',p=>{p.moveTo(-10,-2);p.quadraticCurveTo(-12,-17,-10,-29);p.quadraticCurveTo(1,-23,8,0);},null);}
   if(id==='bunny'){ellipse(ctx,0,-24,12,33,'#fff8ed','#eac3cc',2);ellipse(ctx,0,-24,6.5,26,'#efa6be');}
   if(id==='bear'){ellipse(ctx,0,-6,17,17,'#b98967','#fff1df',2);ellipse(ctx,0,-6,10,10,'#f1c9ac');}
   ctx.restore();
  }});
  blush(ctx,f,false);
  local(ctx,n,scale,angle,()=>{if(id==='bear'){ellipse(ctx,0,4,13,10,'rgba(242,201,174,.77)');ellipse(ctx,0,0,5.5,3.8,'#694331');}else if(id==='cat'){shape(ctx,'#ba647c',p=>{p.moveTo(-6,-2);p.quadraticCurveTo(0,-5,6,-2);p.quadraticCurveTo(5,2,0,5);p.quadraticCurveTo(-5,2,-6,-2);},'#fff1ed',1.3);for(const side of [-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(side*15,3+i*4);ctx.lineTo(side*32,-2+i*9);ctx.strokeStyle='rgba(255,247,239,.94)';ctx.lineWidth=1.8;ctx.lineCap='round';ctx.stroke();}}else{heart(ctx,0,0,5,'#e48aa8');ellipse(ctx,-2,11,2,4,'#fffdfa');ellipse(ctx,2,11,2,4,'#fffdfa');}});
 }
 if(id==='love'){blush(ctx,f,false);local(ctx,head,scale,angle,()=>{heart(ctx,-34,-12,10,'#f196b6',-.22);heart(ctx,-8,-28,13,'#e76593',.1);heart(ctx,22,-25,10,'#ffb1c9',.2);heart(ctx,39,-7,7,'#f281a4',.3);});}
 if(id==='blush'){blush(ctx,f,true);local(ctx,n,scale,angle,()=>{[-1,1].forEach(side=>{const x=side*29,y=6;for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ellipse(ctx,x+Math.cos(a)*4,y+Math.sin(a)*4,2.8,2.8,'#fbb4c9');}ellipse(ctx,x,y,2.1,2.1,'#ffef9a');});});}
 if(id==='sparkle'){local(ctx,n,scale,angle,()=>{star(ctx,-39,-22,10,'#ffda78');star(ctx,38,-17,9,'#f9cf65');star(ctx,-30,13,5,'#ffeaaa');star(ctx,34,17,5,'#ffdf87');});local(ctx,head,scale,angle,()=>{star(ctx,-12,-18,6,'#ffdf87');star(ctx,16,-12,8,'#ffda78');});}
}
return {init,start,stop,reset,setBusy,refresh,bake,selected:()=>choice};
})();

// Orthographic product studies. Arbitrary design units, never catalogue dimensions.
function novaObject(canvas,id,angle,spread){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const W=canvas.width,H=canvas.height,img=ctx.createImageData(W,H),buf=img.data,z=new Float32Array(W*H).fill(-Infinity);
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lift=.36,co=Math.sqrt(1-lift*lift);
 const scale=H/[3.85,4.5,4,3.5,3.7,3.55,4,4,4.3,3.6,4,3.55][id];
 const ink=0x344951,sea=0x198380,light=0xe1e6dc,oak=0xe8b076,metal=0x90adae,copper=0xff8344,black=0x112631;
 function project(x,y,d){const t=s*x+c*d;return [W/2+scale*(c*x-s*d),H*.478-scale*(co*y-lift*t),co*t+lift*y]}
 function tri(A,B,C,col){
 const [x,y,h]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-h,ex=C[0]-x,ey=C[1]-y,ez=C[2]-h,D=dx*ey-dy*ex;
 if(Math.abs(D)<.001)return;
 let nx=(dy*ez-dz*ey)/scale,ny=(dz*ex-dx*ez)/scale,nz=D/(scale*scale),len=Math.hypot(nx,ny,nz)*Math.sign(D);
 let k=.61+.52*Math.max(0,(-.51*nx-.78*ny+.36*nz)/len)+.19*(1-Math.abs(nz/len))**3;
 const r=(col>>16)*k,g=(col>>8&255)*k,b=(col&255)*k;
 const x0=Math.max(0,Math.floor(Math.min(x,B[0],C[0]))),x1=Math.min(W-1,Math.ceil(Math.max(x,B[0],C[0]))),y1=Math.min(H-1,Math.ceil(Math.max(y,B[1],C[1])));
 for(let j=Math.max(0,Math.floor(Math.min(y,B[1],C[1])));j<=y1;j++)for(let i=x0;i<=x1;i++){
 const u=((i-x)*ey-(j-y)*ex)/D,v=((j-y)*dx-(i-x)*dy)/D;if(u<-.00001||v<-.00001||u+v>1.00001)continue;
 const p=j*W+i,t=h+u*dz+v*ez;if(t<=z[p])continue;z[p]=t;buf[p*4]=r;buf[p*4+1]=g;buf[p*4+2]=b;buf[p*4+3]=255
 }}
 function box(x,y,d,w,h,l,color,r=.035,rot=0,tilt=0){
 r=Math.min(r,w/2,l/2);const bevel=Math.min(.028,h*.28,r*.6);
 const pt=(u,v,t)=>{const q=t*Math.cos(tilt)-v*Math.sin(tilt);return project(x+u*Math.cos(rot)-q*Math.sin(rot),y+v*Math.cos(tilt)+t*Math.sin(tilt),d+q*Math.cos(rot)+u*Math.sin(rot))};
 let prev;for(const [v,inset] of [[-h/2,bevel],[-h/2+bevel,0],[h/2-bevel,0],[h/2,bevel]]){
 const ring=[];for(let j=0;j<4;j++)for(let m=0;m<=6;m++){
 const t=(j+m/6)*Math.PI/2;ring.push(pt((j===0||j===3?1:-1)*(w/2-r)+(r-inset)*Math.cos(t),v,(j<2?1:-1)*(l/2-r)+(r-inset)*Math.sin(t)))}
 ring.forEach((p,i)=>{const f=(i+1)%ring.length;if(prev){tri(prev[i],prev[f],p,color);tri(p,ring[f],prev[f],color)}
 if(inset)tri(pt(0,v,0),p,ring[f],color)});prev=ring
 }}
 const disc=(x,y,d,w,h,col)=>box(x,y,d,w,h,w,col,w/2);
 const lens=(x,y,d,w)=>{box(x,y,d,w,.12,w,black,w/2,0,Math.PI/2);box(x,y,d+.07,w*.67,.04,w*.67,sea,w/2,0,Math.PI/2);box(x,y,d+.1,w*.4,.03,w*.4,ink,w/2,0,Math.PI/2)};
 const stand=()=>{box(0,-1,0,1,.09,.72,metal,.12);box(0,-.47,0,.14,1,.13,ink)};
 const m=spread?.32:0;
 switch(id){
 case 0:
 for(let j=0;j<5;j++){let t=j*2*Math.PI/5;box(.49*Math.cos(t),-1.13,.49*Math.sin(t),1,.095,.12,metal,.05,t);disc(.95*Math.cos(t),-1.24,.95*Math.sin(t),.21,.16,black)}
 disc(0,-.91,0,.22,.62,ink);disc(0,-.57,0,.15,.25,copper);
 box(0,-.37+m,0,1.63,.26,1.46,sea,.29);box(0,.49+m,-.68,1.52,1.56,.21,sea,.09,0,.14);
 for(let j=0;j<13;j++)box(0,.12+j*.082+m,-.51-j*.011,1.23,.016,.022,ink);
 for(let i of [-1,1]){box(i*.85,-.15+m,0,.09,.58,.12,ink);box(i*.85,.15+m,0,.2,.085,.85,black,.09)}break;
 case 1:case 8:
 box(0,.51+m,0,3.35,.16,1.55,oak,id===1?.65:.08);box(0,.597+m,0,.8,.02,.16,ink);
 for(let i of [-1,1])if(id===1){disc(i*.92,-.29,0,.51,1.45,sea);disc(i*.92,-1,0,1,.09,ink)}
 else{box(i*1.35,-.29,0,.18,1.45,.18,light);box(i*1.35,-1,0,.21,.09,1.4,ink)}break;
 case 2:case 6:
 stand();box(0,.35+m,0,2.88,1.68,.15,ink);box(0,.35+m,.083,2.78,1.57,.03,id===2?sea:light);
 if(id===2){for(let i of [-1,1])box(i*.37,.35,.11,.15,.91,.03,i===1?copper:light);for(let j=0;j<41;j++)box((j-20)*.018,.75-j*.02,.11,.144,.051,.03,light)}
 else box(0,-.49+m,.13,1.6,.08,.22,metal);break;
 case 3:stand();box(0,.21+m,0,2.65,.6,.57,ink,.22);lens(0,.21+m,.32,.47);disc(.96,.52+m,0,.12,.04,copper);break;
 case 4:case 5:
 if(id===5){disc(0,-1,0,1.1,.11,ink);disc(0,-.51,0,.12,1,metal)}
 disc(0,(id===5?.42:0)+m,0,id===5?.78:1.5,id===5?1.29:2.1,ink);
 for(let j=0;j<12;j++)disc(0,(id===5?-.06:-.8)+j*(id===5?.087:.14)+m,0,id===5?.8:1.52,.025,sea);
 disc(0,(id===5?1.09:1.07)+m,0,id===5?.64:1.38,.045,copper);break;
 case 7:box(0,0,0,2.18,2.26,1.25,oak);for(let i of [-1,1]){box(i*(.54+m),0,.66,1.05,2.2,.1,light);box(i*(.13+m),0,.75,.06,.51,.09,ink)}break;
 case 9:box(0,m,0,2.37,.94,1.8,light,.23);lens(.56,m,.93,.75);for(let j=0;j<7;j++)box(-.96+j*.12,m,.91,.056,.55,.04,ink);break;
 case 10:stand();disc(0,-.14,0,.2,1.78,ink);box(.51,.6,0,1.17,.21,.18,metal);box(.99,.6,.51,.19,.21,1.1,ink);box(.99,.6,1.08+m,.8,.83,.1,sea);break;
 case 11:box(0,m,0,2.57,.54,1.23,metal,.17);for(let j=0;j<5;j++)box(-.89+j*.44,m,.62,.29,.14,.04,j===4?copper:black)
 }
 ctx.putImageData(img,0,0)
}

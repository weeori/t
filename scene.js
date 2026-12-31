// A single shared canvas and instanced quad batch. The renderer only runs on demand.
import * as T from './three.js';
const PAD=1.24;
function texture(source){
 const t=new T.CanvasTexture(source);
 t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t
}
function backMap(img,glow){
 const c=document.createElement('canvas');c.width=448;c.height=776;
 const ctx=c.getContext('2d');
 ctx.shadowColor=glow?'#ada1ed':'#060216';ctx.shadowOffsetY=glow?0:11;ctx.shadowBlur=glow?32:24;
 ctx.drawImage(img,44,75,360,626);
 ctx.shadowColor='transparent';
 ctx.globalCompositeOperation='source-atop';
 const foil=ctx.createLinearGradient(90,75,290,700);
 foil.addColorStop(0,'#fff0cc0e');foil.addColorStop(.6,'#efdef900');foil.addColorStop(1,'#7857bf15');
 ctx.fillStyle=foil;ctx.fillRect(0,0,c.width,c.height);
 const map=new T.CanvasTexture(c);return map
}
export async function createSurface(canvas,context,lost){
 const loadArt=src=>new Promise((resolve,reject)=>{
   const el=new Image();el.onload=()=>resolve(el);el.onerror=reject;el.src=src
 });
 const [img,gap]=await Promise.all([loadArt('back.svg'),loadArt('empty.svg')]);
 const gapCanvas=document.createElement('canvas');gapCanvas.width=360;gapCanvas.height=626;
 gapCanvas.getContext('2d').drawImage(gap,0,0,360,626);
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
 canvas.addEventListener('webglcontextlost',lost);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.1,2000);
 camera.position.z=900;
 const empty=texture(gapCanvas),back=backMap(img,false),lit=backMap(img,true);
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,
   uniforms:{vacant:{value:empty},back:{value:back},lit:{value:lit},faces:{value:back}},
   vertexShader:`
    varying vec2 tex;
    varying vec3 props;
    varying float turn;
    void main(){
      tex=uv; props=instanceColor;
      vec4 p=instanceMatrix*vec4(position,1.);
      vec3 center=instanceMatrix[3].xyz;
      float perspective=1.-(p.z-center.z)/880.;
      p.xy=center.xy+(p.xy-center.xy)/perspective;
      turn=instanceMatrix[0].z/length(instanceMatrix[0].xyz);
      gl_Position=projectionMatrix*modelViewMatrix*p;
      gl_Position*=perspective;
    }`,
   fragmentShader:`
    uniform sampler2D vacant,back,lit,faces;
    varying vec2 tex;
    varying vec3 props;
    varying float turn;
    void main(){
      vec4 col;
      if(props.b<-.5){
        vec2 local=(tex-.5)*1.24+.5;
        if(any(greaterThan(abs(local-.5),vec2(.5))))discard;
        col=texture2D(vacant,local);
      }else if(!gl_FrontFacing && props.b>.5){
        vec2 local=(tex-.5)*1.24;
        local.x=-local.x;
        vec2 edge=abs(local)-vec2(.46,.477);
        if(length(max(edge,0.)*vec2(1.,1.739))>.04)discard;
        float i=props.b-1.;
        vec2 at=vec2(mod(i,4.),1.-floor(i*.25));
        col=texture2D(faces,(at+local+.5)/vec2(4.,2.));
      }else{
        col=texture2D(back,tex);
        if(props.g>0.)col=mix(col,texture2D(lit,tex),props.g);
      }
      col.rgb*=1.-.23*abs(turn)+.07*props.g;
      col.a*=props.r;
      gl_FragColor=col;
    }`
 });
 mat.forceSinglePass=true;
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,36);
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.frustumCulled=false;scene.add(mesh);
 const dummy=new T.Object3D();
 let height=0,used=0,atlas,last='';
 function size(parent,w,h,offset){
   if(canvas.parentNode!==parent)parent.append(canvas);
   canvas.style.top=offset+'px';height=h;
   const dpr=Math.min(devicePixelRatio||1,w<740?1.7:1.5,Math.sqrt(1550000/(w*h)));
   const id=w+':'+h+':'+dpr;
   if(id===last)return;last=id;
   renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
   canvas.style.width=w+'px';canvas.style.height=h+'px';
   camera.right=w;camera.top=h;camera.updateProjectionMatrix()
 }
 function add(x,y,w,h,angle=0,yaw=0,tilt=0,fade=1,glow=0,face=0){
   if(fade<=0||used>=36)return;
   dummy.position.set(x,height-y,0);
   dummy.scale.set(w*PAD,h*PAD,1);
   dummy.rotation.set(tilt,yaw,-angle,'ZXY');
   dummy.updateMatrix();
   mesh.setMatrixAt(used,dummy.matrix);
   mesh.setColorAt(used++,{toArray(a,i){a[i]=fade;a[i+1]=glow;a[i+2]=face}})
 }
 function paint(){
   mesh.count=used;mesh.instanceMatrix.needsUpdate=true;
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   renderer.render(scene,camera);used=0
 }
 function clearFaces(){if(atlas){atlas.dispose();atlas=null;mat.uniforms.faces.value=back}}
 function setFaces(images){
   clearFaces();
   const c=document.createElement('canvas');c.width=1000;c.height=864;
   const ctx=c.getContext('2d');
   images.forEach((im,i)=>{
     ctx.save();ctx.translate((i%4+.5)*250,(Math.floor(i/4)+.5)*432);
     if(im.classList.contains('down'))ctx.rotate(Math.PI);
     ctx.drawImage(im,-125,-216,250,432);ctx.restore()
   });
   atlas=texture(c);mat.uniforms.faces.value=atlas
 }
 return {canvas,size,add,paint,clearFaces,setFaces,valid:()=>!context.isContextLost()&&renderer.info.programs.every(p=>p.diagnostics?.runnable!==false)}
}

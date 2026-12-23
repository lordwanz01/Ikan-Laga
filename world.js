function start3D(){
const M=THREE,canvas=document.createElement('canvas'),r=new M.WebGLRenderer({canvas,antialias:true}),scene=new M.Scene,cam=new M.PerspectiveCamera(61,1,.025,90),hud=new M.Scene,loader=new M.TextureLoader,pi=Math.PI
let group=parent=>{let o=new M.Group;parent.add(o);return o},mat=(color,opts)=>new M.MeshStandardMaterial({color,...opts}),mesh=(parent,geo,m,x=0,y=0,z=0)=>{let o=new M.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
const ball=new M.SphereGeometry(1,22,14),cube=new M.BoxGeometry,plane=new M.PlaneGeometry,box=(o,m,x,y,z,a,b,c)=>{let v=mesh(o,cube,m,x,y,z);v.scale.set(a,b,c);return v},oval=(o,m,x,y,z,a,b,c)=>{let v=mesh(o,ball,m,x,y,z);v.scale.set(a,b,c);return v}
function tex(url,n=1){let m=loader.load(url);m.colorSpace=M.SRGBColorSpace;m.wrapS=m.wrapT=M.RepeatWrapping;m.repeat.set(n,n);return m}
let banks3=sites.map((_,i)=>tex('bank'+i+'.webp')),sun=new M.DirectionalLight(0xffefc7,2),ambient=new M.HemisphereLight(0xfff9df,0x617578,1.45)
scene.add(sun,ambient);scene.fog=new M.FogExp2(0xb6c6a8,.036)
const wild=group(scene),house=group(scene),bucket=group(scene),waterGroup=group(wild),shoal=group(wild),plants=[],pads=[],rings=[],rack=[],stock=[],animals=[],black=mat(0x050811),white=mat(0xffffff),steel=mat(0xcab896,{metalness:.45}),wood=mat(0x805333,{map:tex('mud.webp',2)}),glass=mat(0x72ddeb,{transparent:true,opacity:.115,depthWrite:false})
let sky=mesh(wild,new M.CylinderGeometry(26,26,22,96,1,true),new M.MeshBasicMaterial({map:banks3[0],side:M.DoubleSide,fog:false}),0,0,0)
sky.material.map.repeat.x=5
let soil=mat(0x94876e,{map:tex('mud.webp',6)});mesh(wild,plane,soil,0,-.57,0).scale.set(54,54,1);wild.children.at(-1).rotation.x=-pi/2
let stone=mat(0x817b62,{map:tex('rock.webp',2)}),bark=mat(0x604c34,{map:tex('mud.webp')}),canopy=mat(0x30562c)
let fern=mat(0xcfe1b9,{map:tex('fern.webp'),side:M.DoubleSide,alphaTest:.42}),reed=fern.clone();reed.map=tex('reed.webp')
let lily=mat(0xe3eac0,{map:tex('lily.webp'),side:M.DoubleSide,alphaTest:.32})
let log=mat(0x89643d,{map:tex('mud.webp')})
let bank=box(wild,bark,0,-.21,10.75,40,.65,18.7)
for(let j=0;j<80;j++){
 let a=j*2.4,x=j<53?12*S(a):R()*23-11.5,z=j<53?12*C(a):1.85+R()*.6,s=.6+R()
 oval(wild,stone,x,-.16,z,s,s*.52,s*.95)
 let v=mesh(wild,plane,j%3?fern:reed,x,s*.46,z);v.scale.set(s*1.6,s*1.25,1);plants.push(v)
 if(j%3===0){let tree=mesh(wild,new M.CylinderGeometry(.12,.42,9,8),bark,x,4,z+1);tree.rotation.z=.14*S(a);oval(wild,canopy,x,6,z,2.8,1.8,2.5)}
}
const uniform={u:{value:0},lake:{value:banks3[0]},shade:{value:new M.Color},day:{value:1},lightDir:{value:new M.Vector3},wave:{value:.04}}
let water=mesh(waterGroup,new M.PlaneGeometry(52,52,80,80),new M.ShaderMaterial({uniforms:uniform,transparent:true,depthWrite:false,side:M.DoubleSide,
vertexShader:`uniform float u; varying vec3 wp;void main(){vec3 v=position;v.z=.011*sin(v.x*3.+u)*cos(v.y*4.-u);wp=(modelMatrix*vec4(v,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
fragmentShader:`uniform sampler2D lake;uniform float day,u,wave;uniform vec3 shade,lightDir;varying vec3 wp;
void main(){vec2 p=wp.xz;vec3 eye=normalize(cameraPosition-wp);float a=sin(p.x*5.+sin(p.y*9.+u)+u)+cos(p.y*9.-u*1.6+p.x*4.);float b=sin(p.y*12.+a+u)+cos(8.*p.x-u);vec3 n=normalize(vec3(a*wave,1.,b*wave));vec3 ray=reflect(-eye,n);vec2 uv=vec2(atan(ray.x,ray.z)*.796,.51+ray.y*.49);vec3 refl=texture2D(lake,uv).rgb*day;float f=pow(1.-max(0.,dot(n,eye)),3.);float sparkle=pow(max(0.,dot(ray,lightDir)),260.);gl_FragColor=vec4(mix(shade*day,refl,.085+.79*f)+vec3(1.,.86,.58)*sparkle*day,.29+.65*f);
#include <colorspace_fragment>
}`}))
water.rotation.x=-pi/2;water.renderOrder=2
const rainGeo=new M.BufferGeometry,points=new Float32Array(2400)
for(let i=0;i<points.length;i++)points[i]=R()*16-8
rainGeo.setAttribute('position',new M.BufferAttribute(points,3))
let rain=new M.Points(rainGeo,new M.PointsMaterial({size:.032,color:0xeaffff,transparent:true,opacity:.55}));wild.add(rain)
let ringGeo=new M.RingGeometry(.988,1,56,1,.3,4.4)
for(let i=0;i<36;i++){let v=mesh(wild,ringGeo,new M.MeshBasicMaterial({color:0xc3eddf,transparent:true,depthWrite:false}));v.rotation.x=-pi/2;v.renderOrder=4;rings.push(v)}
const palette=['#ff973d','#f5572c','#ffffed','#345bfa','#fb2724','#fffceb','#ffb435','#40516b','#ef2232','#197dff','#42f59d','#ec9473','#ff5a99','#6157cf','#9daa43','#28ddcf','#1459ff']
const skins=[]
function betta(parent,id,female=false){
 let o=group(parent),kind=types[id],color=palette[id],flip=kind===2||kind===4
 // nose, caudal joint, centre line and body thickness sampled from each master
 let [nose,root,ny,ry,height]=[[237,68,84,91,28],[236,96,85,87,17],[226,90,101,86,17],[206,87,49,86,21],[226,63,76,80,26]][kind]
 let bodyMat=mat(color,{roughness:.42,side:M.DoubleSide}),membrane=mat(color,{roughness:.58,alphaTest:.26,side:M.DoubleSide})
 let pos=[],uv=[],idx=[]
 for(let j=0;j<=28;j++){
 let f=j/28,x=root+(nose-root)*f,mid=ry+(ny-ry)*f-3*S(f*pi),rad=height*(.46+.56*S(f*pi*.93))*Math.sqrt(Math.min(1,(1-f)*5))
 for(let k=0;k<=16;k++){
 let a=k*pi/8,y=mid+rad*C(a),u=(flip?240-x:x)/240
 pos.push(x/240-.5,(90-y)/240,rad*S(a)*.63/240);uv.push(u,1-y/180)
 let n=17*j+k;if(j&&k)idx.push(n-18,n-1,n,n-18,n,n-17)
 }}
 let geo=new M.BufferGeometry;geo.setAttribute('position',new M.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new M.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 let body=mesh(o,geo,bodyMat)
 let fins=mesh(o,new M.PlaneGeometry(1,.75,44,20),membrane)
 if(flip){let u=fins.geometry.attributes.uv;for(let j=0;j<u.count;j++)u.setX(j,1-u.getX(j))}
 let pulse={value:0},bend={value:1}
 for(let m of [bodyMat,membrane]){
 m.onBeforeCompile=shader=>{
 shader.uniforms.phase=pulse;shader.uniforms.flex=bend
 shader.vertexShader='uniform float phase,flex;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float rear=1.-smoothstep(-.52,.28,position.x);
 float spread=smoothstep(.07,.35,abs(position.y));
 transformed.z+=sin(phase+position.x*7.)*rear*rear*.135*flex;
 transformed.z+=spread*.034*sin(phase*1.38+position.x*12.+position.y*9.);
 transformed.y+=rear*.014*sin(phase*.55+position.x*5.);
 transformed.x+=spread*.012*cos(phase+position.y*8.);`)
 }
 }
 let ear=[]
 for(let sign of [-1,1]){
 let v=oval(o,mat(kind===4?0xeef6ff:color,{transparent:true,opacity:kind===4?.86:.33,depthWrite:false}),.145,-.02,sign*.069,kind===4?.104:.068,kind===4?.158:.037,.008)
 ear.push(v)}
 if(female){o.scale.y=.92;body.scale.z=1.16}
 o.userData={pulse,bend,id,ear,bodyMat,membrane,female,kind};return o
}
function animateFish(o,u,speed=1){
 let a=o.userData
 if(!a.bodyMat.map&&sprites[a.id]){
 let skin=skins[a.id]??=new M.CanvasTexture(sprites[a.id]);skin.colorSpace=M.SRGBColorSpace;skin.anisotropy=4
 for(let m of [a.bodyMat,a.membrane]){m.map=skin;m.color.setScalar(1.13);m.needsUpdate=true}
 }
 a.pulse.value=u*6.4*speed;a.bend.value=Math.min(speed,1.5)
 a.ear.forEach((v,i)=>v.rotation.y=(i?1:-1)*(.58+.35*S(u*12)))
 o.rotation.x=.11*S(u*2.5)+(o.parent===shoal?.27:0)
}
function clean(o){o.traverse(v=>{if(v.geometry&&v.geometry!==ball&&v.geometry!==plane&&v.geometry!==cube)v.geometry.dispose();if(v.material&&! [black,white,lily,log,steel].includes(v.material))v.material.dispose()});o.removeFromParent()}
let habitat3=group(wild),prevFish
function reset(){
 prevFish=fish;animals.splice(0).forEach(clean);pads.length=0;habitat3.traverse(v=>{if(v.geometry?.type==='CylinderGeometry')v.geometry.dispose()});habitat3.clear()
 let bg=banks3[loc];bg.repeat.x=5;sky.material.map=uniform.lake.value=bg;sky.rotation.y=loc*.75
 uniform.shade.value.set([0x125349,0x186375,0x24645a,0x102d32][loc])
 for(let [x,z,s,k] of world)if(k===3){let v=mesh(habitat3,plane,leaves,x,.019,-z);v.rotation.x=-pi/2;v.rotation.z=x*3;v.scale.setScalar(s);pads.push(v)}
 else if(k===0||k===4){
 if(k===4){let branch=mesh(habitat3,new M.CylinderGeometry(.044,.068,s,9),log,x,.013,-z);branch.rotation.z=pi/2;branch.rotation.y=x}
 else{let v=mesh(habitat3,plane,lily,x,.024,-z);v.rotation.x=-pi/2;v.rotation.z=x*9;v.scale.setScalar(s);pads.push(v)}
 }
 fish.forEach(f=>{let o=betta(shoal,f.id);o.scale.setScalar(.46);animals.push(o)
 for(let j=0;j<8;j++)oval(habitat3,glass,f.hx+.24+.046*S(j*6.8),.017,-f.hz+.04*C(j*8),.019,.014,.019)})
}
const roomMat=mat(0x215253),oak=mat(0xa56c40),back=mat(0xffffff,{map:tex('tank.webp'),emissive:0x0b373e})
box(house,oak,0,-.1,0,10,.2,10)
for(let i=0;i<4;i++){let wall=group(house);wall.rotation.y=i*pi/2;box(wall,roomMat,0,2,-4.9,10,5,.15)
for(let j=-2;j<=2;j++)box(wall,oak,j*2,2,-4.78,.07,4,.12)
for(let j=0;j<2;j++){let y=.63+j*.99;box(wall,wood,0,y,-4,7,.12,1.45)
for(let k=-1;k<=1;k++){let x=k*2.25,o=group(wall);o.position.set(x,y+.49,-4)
box(o,back,0,0,-.48,1.93,.86,.04);box(o,glass,0,0,0,1.94,.84,.96);box(o,steel,0,.43,0,1.97,.045,1)
rack.push(o)}}}
let tub=mesh(bucket,new M.CylinderGeometry(1.5,1.25,1.7,64,1,true),mat(0x417580,{side:M.DoubleSide}),0,.85,0)
mesh(bucket,new M.CircleGeometry(1.26,64),roomMat).rotation.x=-pi/2
mesh(bucket,new M.TorusGeometry(1.5,.065,12,64),steel,0,1.7,0).rotation.x=pi/2
let leaves=mat(0xc4a77a,{map:tex('leaf.webp'),side:M.DoubleSide,alphaTest:.4})
let roots=mat(0x88664c,{map:tex('mud.webp',3)})
for(let i=0;i<32;i++){
 let x=11.4*S(i*2.4),z=11.4*C(i*2.4)
 if(i%2){x=22*R()-11;z=2.45}
 for(let j=-1;j<=1;j++){
 let path=new M.CatmullRomCurve3([new M.Vector3(x,1.24,z),new M.Vector3(x+.23*j,.46,z-.28),new M.Vector3(x+.63*j,.18,z-.55),new M.Vector3(x+j,-.1,z-1.3)])
 mesh(wild,new M.TubeGeometry(path,9,.058+.02*R(),6,false),roots)
 }
 let v=mesh(wild,plane,fern,x,.75,z-.54);v.scale.setScalar(1.45);plants.push(v)
}
let pool=mesh(bucket,new M.CircleGeometry(1.445,72),water.material.clone(),0,1.42,0)
pool.rotation.x=-pi/2;pool.renderOrder=3
pool.material.uniforms.lake.value=banks3[0];pool.material.uniforms.shade.value.set(0x358c89);pool.material.uniforms.wave.value=.012
let poolShadows=[],glints=[]
for(let j=0;j<12;j++){
 poolShadows.push(oval(bucket,new M.MeshBasicMaterial({color:0x052329,transparent:true,opacity:.28}),0,.01,0,.28,.006,.056))
 let o=mesh(bucket,new M.TorusGeometry(.18,.002,5,45,2.3),new M.MeshBasicMaterial({color:0xdaffff,transparent:true,opacity:.18}),0,1.436,0);o.rotation.x=-pi/2;glints.push(o)
}
let showcase=group(scene),focus=0
let aquarium=mesh(showcase,new M.CylinderGeometry(4,4,5,60,1,true),new M.MeshBasicMaterial({map:tex('tank.webp',3),side:M.DoubleSide}))
aquarium.material.map.repeat.y=1;aquarium.rotation.y=pi/3
mesh(showcase,new M.CircleGeometry(4,40),soil,0,-.66,0).rotation.x=-pi/2
let motes=[]
for(let j=0;j<35;j++)motes.push(oval(showcase,glass,2*R()-1,R(),-.7+R()*.88,.006,.006,.006))
let net=group(hud),rim=mesh(net,new M.TorusGeometry(.39,.0035,8,70),new M.MeshBasicMaterial({color:0xffdf89}))
rim.rotation.x=pi/2
let portrait=group(hud),tool=mesh(portrait,new M.PlaneGeometry(1.36,1.36),new M.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:0}),.275,-.406,-.035)
tool.renderOrder=1
let sack=mesh(net,new M.SphereGeometry(.39,48,19,0,2*pi,pi/2,pi/2),new M.MeshBasicMaterial({wireframe:true,transparent:true,opacity:.053,color:0xc7e4dc,depthWrite:false,side:M.FrontSide}))
sack.scale.y=.91;sack.renderOrder=5
hud.add(new M.HemisphereLight(0xfff4e2,0x63868c,2.7))
const hc=new M.PerspectiveCamera(60,1,.01,10)
let shadowMat=new M.MeshBasicMaterial({color:0x061f1c,opacity:.25,transparent:true,depthWrite:false}),shadeFish=fish.map(()=>oval(wild,shadowMat,0,-.56,0,.17,.005,.053))
let held,mode=0,walk=0,phase=0,splash=[],stored,quality=1,weather=0,prevSize=''
for(let j=0;j<32;j++)splash.push(oval(hud,glass,0,0,0,.007,.016,.007))
function enter(k,start=0){
 if(casting)return
 d.close()
 if(!mode&&k)stored=[X,Z,yaw,pitch]
 if(!k&&mode)[X,Z,yaw,pitch]=stored
 focus=start;showcase.visible=k===3;mode=k;wild.visible=!k;house.visible=k===1;bucket.visible=k===2
 stock.splice(0).forEach(clean)
 if(k===3){
 yaw=0;pitch=.11;let f=save.home[start];let o=betta(showcase,f.i,f.sex==='Betina');stock.push(o)
 }else if(k){
 X=Z=yaw=0;pitch=.08
 let a=k===1?save.home:save.bucket
 a.slice(start,start+(k===1?24:12)).forEach((f,i)=>{let o=betta(k===1?rack[[4,1,3,5,0,2][i]??i]:bucket,f.i,f.sex==='Betina');o.scale.setScalar(f.gen>1?.34:k===1?.83:.59);stock.push(o)})
 }
 $('#map').style.display=$('#clock').style.display=k?'none':''
 $('#inside').hidden=!k;$('#net').innerHTML=k?(k===3?'Jaga':k===1?'Bekas':'Baldi'):netText
 $('#net').onclick=k===3?()=>inspect(1,focus):k?()=>base(k===1?1:0):castNet
 $('#stick').style.visibility=k>=2?'hidden':''
 $('#hint').textContent=k===3?'Seret untuk pusing kamera · Tekan Jaga untuk urus ikan':k===1?'Seret untuk menoleh · Tekan Bekas untuk jaga ikan':k?'Tekan Baldi untuk pindahkan ikan':'Cari buih di tepi daun'
}
window.refreshStock=()=>{if(mode){let open=d.open;enter(mode===3?1:mode);if(open)d.showModal()}}
let netText=$('#net').innerHTML
function display(now){
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(d.open){requestAnimationFrame(display);return}
 t+=dt;notice-=dt
 let size=[w,h,quality].join()
 if(size!==prevSize){prevSize=size;r.setPixelRatio(Math.min(devicePixelRatio,[.75,1,1.35,1.8][quality]));r.setSize(w,h,false);cam.aspect=hc.aspect=w/h;cam.updateProjectionMatrix();hc.updateProjectionMatrix()}
 let m=mx+(keys.KeyD||0)-(keys.KeyA||0),n=mz+(keys.KeyW||0)-(keys.KeyS||0)
 if(casting||mode>=2)m=n=0
 let moving=H(m,n);A=C(yaw);B=S(yaw);U=C(pitch);V=S(pitch)
 X+=dt*1.63*(A*m+B*n);Z+=dt*1.63*(A*n-B*m)
 if(mode===1){X=cl(X,-2.9,2.9);Z=cl(Z,-2.9,2.9)}
 else{let l=Math.max(1,H(X,Z)/9.6);X/=l;Z/=l}
 walk+=dt*moving*7
 cam.position.set(X,(mode?1.5:land()?1.57:1.22)+.021*S(walk),-Z);cam.rotation.set(-pitch,-yaw,.006*S(walk),'YXZ')
 if(mode){
 scene.background=new M.Color(0x0a232a);scene.fog.density=.017;sun.position.set(2,6,3);ambient.intensity=2;sun.intensity=1.6
 if(mode===3){
 let dist=Math.max(1.31,1.29/cam.aspect),angle=pitch-.21
 cam.position.set(dist*S(yaw)*C(angle),dist*S(angle),dist*C(yaw)*C(angle));cam.lookAt(0,0,0)
 motes.forEach((v,i)=>v.position.y=(t*.087+i*.325)%1.4-.65)
 }
 if(mode===2){
 let distance=Math.max(3.2,2.98/cam.aspect)
 cam.position.set(.62*S(yaw),1.18+distance*.91,distance*.43);cam.lookAt(0,1.17,0)
 pool.material.uniforms.u.value=t
 poolShadows.forEach((v,j)=>{v.visible=j<stock.length;glints[j].visible=v.visible})
 }
 stock.forEach((o,i)=>{let a=t*.93+i*2.4
 if(mode===3){o.position.set(.109*S(t),.046*S(t*1.8),.045*C(t));o.rotation.y=.21*S(t*.97)}else if(mode===1){o.position.set(.41*S(a),.102*C(a*2),.13*S(a*2));o.rotation.y=-Math.atan2(.26*C(a*2),.41*C(a))}
 else{let s=.44+i*.05;o.position.set(s*S(a),.88+.23*S(3*a),s*C(a));o.rotation.y=a;o.rotation.z=.1*S(a);let v=poolShadows[i];v.position.set(o.position.x-.09,.02,o.position.z);v.rotation.y=a
 let gl=glints[i];gl.position.set(o.position.x,1.438,o.position.z);gl.rotation.z=a;gl.scale.setScalar(1+.33*S(3*a))}
 animateFish(o,t+i);if(mode===2)o.rotation.x=.41*S(a)})
 }else{
 if(!casting)time=(time+dt*1.5)%1440
 if(Math.floor(time)!==Math.floor(time-dt*1.5))tick()
 if(prevFish!==fish)reset()
 let a=(time/60-6.4)*pi/12,day=.16+.84*cl((S(a)+.19)*2.7,0,1),wet=weather===1,mist=weather===2
 let light=day*(wet?.63:1)
 scene.background=new M.Color(0x92baba).multiplyScalar(light);scene.fog.color.copy(scene.background);scene.fog.density=mist?.115:wet?.061:.027
 ambient.intensity=1.75*light;sun.intensity=2.15*light;sun.position.set(C(a),Math.max(.14,S(a)),-.48);sun.color.set(S(a)<.26?0xffb265:0xfff5dd)
 sky.material.color.setScalar(light*(mist?.51:1));sky.position.set(X*.81,0,-Z*.81)
 uniform.u.value=t;uniform.day.value=light;uniform.wave.value=wet?.022:.006;uniform.lightDir.value.copy(sun.position).normalize()
 rain.visible=wet
 if(wet){rain.position.set(X,0,-Z);for(let i=1;i<points.length;i+=3)points[i]=(points[i]-dt*8+16)%8;rainGeo.attributes.position.needsUpdate=true}
 plants.forEach((o,j)=>{o.rotation.y=-yaw;o.rotation.z=.052*S(t*1.5+j)})
 pads.forEach((o,j)=>o.position.y=.025+.008*S(t*2+j))
 if(moving&&(steps+=dt)>.44){steps=0;wakes.push({x:X,z:Z,t})}
 wakes=wakes.filter(v=>t-v.t<1.3)
 let dist=cl(1.22/Math.tan(pitch+.1),.68,3.15),x=X+B*dist,z=Z+A*dist
 near=null;q.length=0
 fish.forEach((f,i)=>{swim(f,dt,moving>.5);let o=animals[i];o.visible=f.rest<=t&&!(casting&&aim===f&&casting<1.58)&&H(X-f.x,Z-f.z)<[4,5,7,10][quality]
 let sh=shadeFish[i];sh.visible=o.visible
 if(!o.visible)return
 sh.position.set(f.x-.11*C(a),-.556,-f.z+.04);sh.rotation.y=pi/2-f.a
 o.position.set(f.x,-f.deep,-f.z);o.rotation.y=pi/2-f.a;animateFish(o,t+i,f.panic>t?2:1)
 if(o.visible&&!f.hidden&&!near&&z>bankZ&&H(f.x-x,f.z-z)<.55)near=f})
 rings.forEach((o,j)=>{let b=wakes[j],v=b?(t-b.t)/1.3:(t*1.75+j*.617)%1;o.visible=!!b||wet;if(!o.visible)return;o.position.set(b?b.x:X+5*S(j*74),.02,b?-b.z:-Z+5*C(j*58));o.rotation.z=j*3.7+v*.17;o.scale.setScalar(.02+v*(b?.37:.11));o.material.opacity=(1-v)*.22})
 let e=casting?1.95-casting:0,dip=S(pi*cl(e/.68,0,1)),lift=cl((e-.42)/.61,0,1);lift=lift*lift*(3-2*lift)
 let length=Math.max(1.39,1.12/hc.aspect)
 net.position.set(.009*S(walk),length*(-Math.tan(Math.atan2(1.22,dist)-pitch)+.16*lift-.11*dip)+.012*S(t*2),-length+.32*lift)
 net.rotation.x=.36+.14*lift-.18*dip;net.rotation.z=.018*S(walk)
 portrait.position.copy(net.position);portrait.rotation.z=net.rotation.z
 if(!tool.material.map&&netpic.getContext){let skin=new M.CanvasTexture(netpic);skin.colorSpace=M.SRGBColorSpace;tool.material.map=skin;tool.material.opacity=1;tool.material.needsUpdate=true}
 rim.visible=!!near&&!casting||!tool.material.map
 net.rotation.x=.356+.04*lift-.03*dip
 if(aim&&e>.37&&!held){held=betta(net,aim.id);held.scale.setScalar(.365)}
 if(held){held.position.set(.04*S(t*13),-.19+.022*C(t*21),.01);held.rotation.z=.28*S(t*20);animateFish(held,t,3)}
 splash.forEach((o,j)=>{let u=(e-.14-.08*S(j))/.63
 if(e>.78){u=(e-.78-.022*j)/.52;o.visible=u>0&&u<1;if(o.visible)o.position.set(net.position.x+.135*C(j*12),net.position.y-.31-u*u*.82,net.position.z+.08*S(j));return}
 o.visible=u>0&&u<1;if(o.visible)o.position.set(net.position.x+C(j*7)*(.38+.29*u),net.position.y+u*(1-u)*(1.4+.7*S(j))-.16*u,net.position.z+.36*S(j*7))})
 if(casting===1.95)wakes.push({x,z,t})
 if(casting||notice<=0)$('#hint').textContent=casting?(lift>.42?(aim?'Dapat!':'Terlepas!'):'Mencedok…'):near?'Dalam jangkauan · Cedok!':land()?'Di tebing · Kembali ke air':'Dekati buih perlahan · Tunduk untuk membidik'
 if(casting&&(casting-=dt)<=0){casting=0;near=aim;aim=null;if(held){clean(held);held=null}catchIt();near=null}
 }
 r.clear();r.render(scene,cam);if(!mode){r.clearDepth();r.render(hud,hc)}
 requestAnimationFrame(display)
}
r.autoClear=false
window.enter=enter;window.config3=(k,i)=>{if(k)weather=i;else quality=i;options()}
window.options=()=>show('Grafik & cuaca','<small>GRAFIK</small><section>'+['Low','Medium','High','Ultra'].map((v,i)=>'<button onclick="config3(0,'+i+')">'+(i===quality?'✓ ':'')+v+'</button>').join('')+'</section><p>CUACA</p>'+['Cerah','Hujan','Kabus'].map((v,i)=>'<button onclick="config3(1,'+i+')">'+(i===weather?'✓ ':'')+v+'</button>').join('')+'<button onclick="menu(3)">Cara main</button>')
enter(0);c.before(canvas);canvas.style='position:absolute;inset:0;pointer-events:none';c.style.opacity=0
display(performance.now())
}

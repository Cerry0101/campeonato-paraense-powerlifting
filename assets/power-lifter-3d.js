import * as THREE from './vendor/three.module.js';

export function createPowerLifter(host){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setClearColor(0x060b15,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 renderer.domElement.setAttribute('aria-label','Atleta 3D. Arraste para girar; use as setas do teclado para mudar o ângulo.');renderer.domElement.setAttribute('role','img');renderer.domElement.tabIndex=0;host.replaceChildren(renderer.domElement);
 const camera=new THREE.PerspectiveCamera(37,1,.1,50);const world=new THREE.Group();scene.add(world);
 scene.add(new THREE.HemisphereLight(0xcce3ff,0x111426,2.5));
 for(const [color,intensity,pos]of [[0xffffff,5,[3,5,4]],[0x236cff,9,[-3,2,-2]],[0xff1635,8,[3,3,-2]]]){const light=new THREE.DirectionalLight(color,intensity);light.position.set(...pos);scene.add(light);}
 const material=(color,metalness=.15,roughness=.4)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const skin=material(0xb6c9e0,.55,.32),suit=material(0xe31637,.3,.35),shorts=material(0x12233f,.25,.5),rubber=material(0x111827,.1,.8),steel=material(0xa9b9cf,.85,.2),blue=material(0x1677ff,.35,.3),red=material(0xd90c2e,.3,.35);
 const sphereGeo=new THREE.SphereGeometry(1,24,18),cylinderGeo=new THREE.CylinderGeometry(1,1,1,20),up=new THREE.Vector3(0,1,0);
 function mesh(geometry,mat,parent=world){const m=new THREE.Mesh(geometry,mat);parent.add(m);return m;}
 function ball(radius,mat){const m=mesh(sphereGeo,mat);m.scale.setScalar(radius);return m;}
 function segment(radius,mat){const m=mesh(cylinderGeo,mat);m.userData.radius=radius;return m;}
 const vector=p=>new THREE.Vector3(...p);
 function between(m,a,b,r=m.userData.radius){const start=vector(a),end=vector(b),delta=end.sub(start),length=delta.length();m.position.copy(start.addScaledVector(delta,.5));m.quaternion.setFromUnitVectors(up,delta.normalize());m.scale.set(r,length,r);}
 const torso=mesh(new THREE.CylinderGeometry(.31,.23,1,24),suit);const hips=ball(1,shorts);const belt=mesh(new THREE.CylinderGeometry(.255,.255,.11,24),rubber);
 const neck=segment(.09,skin);const head=new THREE.Group();world.add(head);const skull=mesh(sphereGeo,skin,head);skull.scale.set(.155,.195,.15);const visor=mesh(new THREE.SphereGeometry(1,24,16),rubber,head);visor.scale.set(.12,.065,.035);visor.position.set(0,.015,.135);const eye=mesh(new THREE.BoxGeometry(.15,.015,.012),new THREE.MeshStandardMaterial({color:0x61c3ff,emissive:0x257bff,emissiveIntensity:2}),head);eye.position.set(0,.02,.17);
 const limbs=Array.from({length:2},()=>({thigh:segment(.145,shorts),shin:segment(.10,skin),upper:segment(.10,skin),fore:segment(.085,skin),shoulder:ball(.13,suit),knee:ball(.11,rubber),elbow:ball(.088,skin),hand:ball(.085,skin),shoe:mesh(new THREE.BoxGeometry(.23,.13,.36),rubber)}));
 const bar=new THREE.Group();world.add(bar);const shaft=mesh(new THREE.CylinderGeometry(.025,.025,3.55,24),steel,bar);shaft.rotation.z=Math.PI/2;
 const plateGeo=new THREE.CylinderGeometry(.32,.32,.095,48),innerPlateGeo=new THREE.CylinderGeometry(.26,.26,.065,40);
 for(const side of [-1,1]){for(let i=0;i<2;i++){const plate=mesh(plateGeo,red,bar);plate.rotation.z=Math.PI/2;plate.position.x=side*(1.16+i*.11);const ring=mesh(new THREE.TorusGeometry(.26,.012,8,48),steel,bar);ring.rotation.y=Math.PI/2;ring.position.x=side*(1.16+i*.11+.05);}const plate=mesh(innerPlateGeo,blue,bar);plate.rotation.z=Math.PI/2;plate.position.x=side*1.06;const collar=mesh(new THREE.CylinderGeometry(.065,.065,.09,16),steel,bar);collar.rotation.z=Math.PI/2;collar.position.x=side*1.43;}
 const stage=mesh(new THREE.CylinderGeometry(1.95,2.05,.12,64),material(0x111d32,.35,.5));stage.position.y=-.04;
 const ring=mesh(new THREE.TorusGeometry(1.88,.012,8,96),new THREE.MeshStandardMaterial({color:0x2b73ff,emissive:0x1f55e8,emissiveIntensity:2}));ring.rotation.x=Math.PI/2;ring.position.y=.028;
 const bench=new THREE.Group();world.add(bench);const pad=mesh(new THREE.BoxGeometry(.44,.14,1.65),rubber,bench);pad.position.set(0,.57,-.17);for(const z of [-.75,.40]){const leg=mesh(new THREE.BoxGeometry(.10,.5,.10),steel,bench);leg.position.set(0,.25,z);const foot=mesh(new THREE.BoxGeometry(.7,.07,.17),steel,bench);foot.position.set(0,.04,z);}
 let mode=0,phase=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,yaw=.55,pitch=.23,last=0,drag=null,disposed=false;
 function pose(){const bend=.5-.5*Math.cos(phase*Math.PI*2);let hip,shoulder,headPos,barPos;
 if(mode===0){hip=[0,1.06-.60*bend,-.12-.20*bend];shoulder=[0,1.82-.60*bend,.03+.20*bend];headPos=[0,shoulder[1]+.25,shoulder[2]+.02];barPos=[0,shoulder[1]+.04,shoulder[2]-.13];}
 else if(mode===1){hip=[0,.70,.35];shoulder=[0,.78,-.40];headPos=[0,.84,-.68];barPos=[0,1.48-.44*bend,-.40];}
 else{hip=[0,1.06-.23*(1-bend),-.05-.26*(1-bend)];shoulder=[0,1.82-.76*(1-bend),.04+.34*(1-bend)];headPos=[0,shoulder[1]+.25,shoulder[2]+.02];barPos=[0,.40+.66*bend,.32];}
 between(torso,hip,shoulder,1);torso.scale.x=1;torso.scale.z=.73;hips.position.set(...hip);hips.scale.set(.29,.22,.20);belt.position.set(...hip);belt.position.y+=.12;belt.quaternion.copy(torso.quaternion);head.position.set(...headPos);head.rotation.x=mode===1?-Math.PI/2:0;between(neck,shoulder,[headPos[0],headPos[1]-.13,headPos[2]]);bar.position.set(...barPos);bench.visible=mode===1;
 limbs.forEach((part,index)=>{const side=index===0?-1:1;let hipSide=[side*.19,hip[1],hip[2]],knee,ankle,shoulderSide=[side*.31,shoulder[1]-.02,shoulder[2]],elbow,hand;
 if(mode===0){knee=[side*.30,.58-.07*bend,.17+.23*bend];ankle=[side*.30,.12,.13];hand=[side*.63,barPos[1],barPos[2]];elbow=[side*.49,shoulder[1]-.30,shoulder[2]-.25];}
 else if(mode===1){knee=[side*.28,.44,.64];ankle=[side*.34,.12,.81];hand=[side*.59,barPos[1],barPos[2]];elbow=[side*(.42+.21*bend),1.10-.25*bend,-.38];}
 else{knee=[side*.25,.56,.21];ankle=[side*.25,.12,.16];hand=[side*.43,barPos[1],barPos[2]];elbow=[side*.37,(shoulder[1]+barPos[1])*.5,barPos[2]-.03];}
 between(part.thigh,hipSide,knee);between(part.shin,knee,ankle);between(part.upper,shoulderSide,elbow);between(part.fore,elbow,hand);part.shoulder.position.set(...shoulderSide);part.knee.position.set(...knee);part.elbow.position.set(...elbow);part.hand.position.set(...hand);part.shoe.position.set(ankle[0],.10,ankle[2]+.07);});
 }
 function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(host);
 function cameraPose(){const radius=5.0;camera.position.set(Math.sin(yaw)*radius,1.2+Math.sin(pitch)*radius,Math.cos(yaw)*radius);camera.lookAt(0,1.05,0);}
 const canvas=renderer.domElement;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;yaw-=dx*.009;pitch=THREE.MathUtils.clamp(pitch+dy*.004,-.05,.65);drag={x:e.clientX,y:e.clientY};});for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,()=>{drag=null;});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){yaw=.55;pitch=.23;}else if(e.key==='ArrowLeft')yaw-=.18;else if(e.key==='ArrowRight')yaw+=.18;else pitch=THREE.MathUtils.clamp(pitch+(e.key==='ArrowUp'?.08:-.08),-.05,.65);});
 let raf;function animate(t){if(disposed)return;raf=requestAnimationFrame(animate);const visible=!document.getElementById('partnershipsPanel').hidden&&(matchMedia('(max-width:700px)').matches?(host.getBoundingClientRect().bottom>0&&host.getBoundingClientRect().top<innerHeight):host.closest('.power-scene').classList.contains('active'));const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!visible)return;if(playing)phase=(phase+dt/4)%1;pose();cameraPose();renderer.render(scene,camera);host.dataset.mode=String(mode);host.dataset.phase=phase.toFixed(3);}
 resize();pose();cameraPose();renderer.render(scene,camera);raf=requestAnimationFrame(animate);
 return {setMode(value){mode=value;phase=0;pose();},setPlaying(value){playing=value;},setPhase(value){phase=value;playing=false;pose();},resetView(){yaw=.55;pitch=.23;},dispose(){disposed=true;cancelAnimationFrame(raf);renderer.dispose();}};
}

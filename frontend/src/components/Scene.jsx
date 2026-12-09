import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
export default function Scene(){
 const host=useRef(null);const [failed,setFailed]=useState(false)
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})}catch{setFailed(true);return}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;el.appendChild(renderer.domElement)
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(5,4.5,8);camera.lookAt(0,.5,0)
  scene.add(new THREE.HemisphereLight(0xfff1d9,0x694431,2.8));const light=new THREE.DirectionalLight(0xffe1b8,3.6);light.position.set(4,7,5);scene.add(light);const rim=new THREE.DirectionalLight(0xffdfb0,1.4);rim.position.set(-4,2,-3);scene.add(rim)
  const cup=new THREE.Group();scene.add(cup);const mat=(color,roughness=.35)=>new THREE.MeshStandardMaterial({color,roughness});const ceramic=mat(0xe7cbb0,.22),coffee=mat(0x6a371e,.38),cream=mat(0xf5d2a1,.55),beanMat=mat(0x55301e,.55)
  function mesh(geometry,material,position=[0,0,0],parent=cup){const m=new THREE.Mesh(geometry,material);m.position.set(...position);parent.add(m);return m}
  const points=[[0,0],[.61,0],[.76,.06],[.91,.3],[1.04,.75],[1.08,1.27],[1.05,1.31],[.98,1.28],[.94,.78],[.8,.35],[.65,.15],[0,.15]].map(([x,y])=>new THREE.Vector2(x,y));mesh(new THREE.LatheGeometry(points,80),ceramic)
  const handle=mesh(new THREE.TorusGeometry(.52,.105,20,48),ceramic,[1.12,.76,0]);handle.scale.y=1.14
  mesh(new THREE.CylinderGeometry(.96,.96,.035,80),coffee,[0,1.23,0]);const saucer=mesh(new THREE.CylinderGeometry(1.55,1.36,.12,80),ceramic,[0,-.1,0]);mesh(new THREE.TorusGeometry(1.37,.055,16,80),ceramic,[0,-.025,0]).rotation.x=Math.PI/2
  for(let i=0;i<6;i++){const leaf=mesh(new THREE.SphereGeometry(1,24,16),cream,[(i%2?1:-1)*(.12+i*.025),1.257,.43-i*.14]);leaf.scale.set(.26,.012,.125);leaf.rotation.y=(i%2?1:-1)*.6}
  mesh(new THREE.CylinderGeometry(.026,.026,.92,12),cream,[0,1.26,0]).rotation.x=Math.PI/2
  const beans=[];for(let i=0;i<10;i++){const group=new THREE.Group();const a=i*2.399;group.position.set(Math.cos(a)*(2.1+i%3*.13),-.3+(i%4)*.47,Math.sin(a)*1.5);scene.add(group);const b=mesh(new THREE.SphereGeometry(.18,20,16),beanMat,[0,0,0],group);b.scale.set(.7,1.2,.52);const groove=mesh(new THREE.SphereGeometry(.18,16,12),mat(0x2c170f),[0,0,.084],group);groove.scale.set(.09,.84,.15);group.rotation.set(i*.2,a,a);beans.push({group,a,y:group.position.y})}
  let mx=0,my=0,frame=0,visible=true;const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const pointer=e=>{const r=el.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5};const leave=()=>{mx=0;my=0};el.addEventListener('pointermove',pointer);el.addEventListener('pointerleave',leave)
  const resize=()=>{if(!el.clientWidth||!el.clientHeight)return;renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.render(scene,camera)};const ro=new ResizeObserver(resize);ro.observe(el);resize();const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});observer.observe(el)
  const tick=(ms)=>{frame=requestAnimationFrame(tick);if(!visible||document.hidden)return;const t=ms*.001;cup.rotation.y=Math.sin(t*.42)*.32+mx*.45;cup.rotation.z=my*.13;cup.position.y=Math.sin(t*.9)*.1;beans.forEach(({group,a,y})=>{group.position.y=y+Math.sin(t*1.2+a)*.28;group.rotation.y=a+t*.35});renderer.render(scene,camera)};if(!reduce)frame=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(frame);ro.disconnect();observer.disconnect();el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerleave',leave);scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});renderer.dispose();renderer.domElement.remove()}
 },[])
 return <div className="scene" ref={host} role="img" aria-label="Animated 3D ceramic coffee cup with floating roasted beans">{failed&&<img src="/coffee.svg" alt="Illustrated coffee cup"/>}</div>
}

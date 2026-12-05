// Geometry and part choreography from the approved Ponto Turbo prototype.
export function pontoTurboDrive(phase) {
  const smooth = (start, end) => {
    const t = Math.min(1, Math.max(0, (phase - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  return 0.96 * (smooth(0, 0.52) - smooth(0.75, 1.48));
}

export function createPontoTurbo(T, original) {
 const rig = original;
 const car=new T.Group();
rig.add(car);
const material=(color,roughness=.45,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness});
const orange=material('#e65923',.36);
const dark=material('#292623');
const glass=material('#28333a',.24,.28);
const trim=material('#171820');
const rubber=material('#252527',.82);
const cream=material('#ffe5b3',.32);
const red=material('#c62918',.37);

function profile(start, curves, depth, bevel, mat, z=0){
  const shape=new T.Shape();shape.moveTo(...start);
  for(const curve of curves) shape.bezierCurveTo(...curve);
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:5,curveSegments:18});
  geo.translate(0,0,-depth/2);
  const mesh=new T.Mesh(geo,mat);
  mesh.position.z=z;car.add(mesh);return mesh;
}
const shell=profile([-1.82,.56],[
 [-2.02,.57,-2.08,.77,-1.99,.97],[-1.92,1.2,-1.58,1.25,-1.22,1.28],
 [-.86,1.29,.45,1.30,.96,1.25],[1.5,1.23,1.92,1.14,2.02,.92],
 [2.11,.67,1.9,.55,1.66,.55],[.9,.51,-1.21,.51,-1.82,.56]
],1.33,.11,orange);
const sill=profile([-1.8,.56],[
 [-1.8,.48,-1.65,.40,-1.43,.40],[-.5,.38,.7,.38,1.50,.41],
 [1.78,.43,1.83,.51,1.83,.55],[.8,.60,-.85,.60,-1.8,.56]
],1.63,.055,dark);
const cabin=profile([-1.2,1.19],[
 [-1.07,1.40,-.80,1.84,-.49,1.96],[-.24,2.07,.33,2.07,.57,1.9],
 [.76,1.76,.97,1.45,1.14,1.20],[.55,1.19,-.55,1.19,-1.2,1.19]
],1.12,.09,orange);
const windows=[];
for(const side of [-1,1]){
 windows.push(profile([-1.02,1.27],[
  [-.89,1.47,-.69,1.78,-.43,1.85],[-.23,1.90,.28,1.90,.46,1.80],
  [.63,1.67,.81,1.43,.94,1.27],[.35,1.26,-.42,1.26,-1.02,1.27]
 ],.015,.023,glass,side*.643));
}
function makeWindshield(){
 const curve=new T.CubicBezierCurve(
  new T.Vector2(.57,1.90),new T.Vector2(.76,1.76),
  new T.Vector2(.97,1.45),new T.Vector2(1.14,1.20)
 );
 const positions=[],indices=[];
 const rows=24,cols=16;
 for(let row=0;row<=rows;row++){
  const u=row/rows;
  const point=curve.getPoint(lerpWindshield(.025,.89,u));
  const edge=Math.pow(Math.abs(2*u-1),8);
  for(let col=0;col<=cols;col++){
   const side=col/cols*2-1;
   const halfWidth=.516-.060*edge;
   positions.push(point.x+.161+.014*(1-side*side),point.y+.016,side*halfWidth);
   if(row>0&&col>0){
    const i=row*(cols+1)+col;
    indices.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setIndex(indices);
 geo.computeVertexNormals();
 const windshieldMat=glass.clone();
 windshieldMat.side=T.DoubleSide; windshieldMat.roughness=.48; windshieldMat.metalness=.10;
 const part=new T.Mesh(geo,windshieldMat);
 car.add(part);
 return part;
}
function lerpWindshield(a,b,t){return a+(b-a)*t}
const windshield=makeWindshield();
const details=[];
for(const side of [-1,1]){
  for(const [x,y,r,w,h,mat] of [[1.94,.99,.18,1,.35,cream],[-1.91,.95,.14,1,.42,red]]){
    const lamp=new T.Mesh(new T.SphereGeometry(r,20,12),mat);
    lamp.position.set(x,y,side*.61);lamp.scale.set(w,h,.6);car.add(lamp);details.push({mesh:lamp,x,y,side,w,h});
  }
}
const wheelLocations=[[-1.21,.43,.77],[1.21,.43,.77],[-1.21,.43,-.77],[1.21,.43,-.77]];
const wheels=wheelLocations.map(([x,y,z])=>{
 const wheel=new T.Group();wheel.position.set(x,y,z);car.add(wheel);
 const tire=new T.Mesh(new T.CylinderGeometry(.43,.43,.27,44),rubber);
 tire.rotation.x=Math.PI/2;wheel.add(tire);
 const shoulder=new T.Mesh(new T.TorusGeometry(.354,.055,12,44),trim);
 shoulder.position.z=Math.sign(z)*.145;wheel.add(shoulder);
 for(let i=0;i<5;i++){
  const angle=i*Math.PI*2/5;
  const bolt=new T.Mesh(new T.SphereGeometry(.031,12,8),cream);
  bolt.position.set(.29*Math.cos(angle),.29*Math.sin(angle),Math.sign(z)*.163);wheel.add(bolt);
 }
 return wheel;
});

 const torso=original.getObjectByName('Corpo_|_volume_principal');
const tracked=['Pe_esquerdo','Mao_|_superficie_continua','Pe_direito','Ponto','Sphere','Sphere001'];
const parts=tracked.map(name=>{
 const source=original.getObjectByName(name);
 const proxy=source.clone();proxy.visible=false;rig.add(proxy);
 const size=new T.Vector3();new T.Box3().setFromObject(source).getSize(size);
 return {source,proxy,localSize:size};
});
const rearHubs=[parts[0],parts[2]];
const frontHubs=rearHubs.map(({proxy})=>{
 const hub=proxy.clone();
 hub.visible=false;
 rig.add(hub);
 return hub;
});
const rearHubScales=[new T.Vector3(),new T.Vector3()];
const ease=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
const lerp=T.MathUtils.lerp;
const inverse=new T.Matrix4(), matrix=new T.Matrix4(); const faceForward=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2);
const sourcePos=new T.Vector3(),sourceScale=new T.Vector3(),sourceRot=new T.Quaternion();
const target=new T.Vector3(),identity=new T.Quaternion();
const baseTorso=torso.scale.clone();

 const baseTorsoY=torso.position.y;
 let active=false;
 car.visible=false;

 return function updateTurbo(journey, departure, drive) {
  const morph=ease(2.75,3.98,journey)*(1-ease(.09,.90,departure));
  if(morph<=.001&&!active)return;
  active=morph>.001;
  const roll=ease(2.85,4.1,journey)*.64+departure*1.7;
  torso.scale.copy(baseTorso);
  torso.position.y=baseTorsoY;
  rig.updateMatrixWorld(true);
 inverse.copy(rig.matrixWorld).invert();
 parts.forEach(({source,proxy,localSize},i)=>{
  matrix.multiplyMatrices(inverse,source.matrixWorld).decompose(sourcePos,sourceRot,sourceScale);
  const travel=ease(.015+i*.013,.76+i*.018,morph);
  proxy.visible=morph>.001; source.visible=morph<=.001;
  if(i<4){
   const [x,y,z]=wheelLocations[i];
   target.set(x,y,z+Math.sign(z)*.159);
   proxy.position.copy(sourcePos).lerp(target,travel);
   proxy.position.y+=Math.sin(travel*Math.PI)*(.22+(i%2)*.18);
   const radius=.55;
   proxy.scale.set(
    lerp(sourceScale.x,sourceScale.x*radius/localSize.x,travel),
    lerp(sourceScale.y,sourceScale.y*radius/localSize.y,travel),
    lerp(sourceScale.z,sourceScale.z*.115/localSize.z,travel));
   proxy.quaternion.copy(sourceRot).slerp(identity,travel);
   if(i%2===0){
    rearHubScales[i/2].set(sourceScale.x*radius/localSize.x,sourceScale.y*radius/localSize.y,sourceScale.z*.115/localSize.z);
   }else{
    const match=ease(.67,.97,travel);
    const hub=frontHubs[(i-1)/2];
    hub.visible=match>.001;
    hub.position.copy(proxy.position);
    hub.quaternion.copy(proxy.quaternion);
    hub.scale.copy(rearHubScales[(i-1)/2]).multiplyScalar(match);
    proxy.visible=proxy.visible&&match<.999;
    proxy.scale.multiplyScalar(1-match);
   }
  }else{
   const roofHeight=ease(.26,.9,morph);
   target.set(1.118*lerp(.44,1,roofHeight),1.20+.442*roofHeight,(i===4?.226:-.226)*lerp(.55,1,roofHeight));
   proxy.position.copy(sourcePos).lerp(target,travel);
   proxy.scale.copy(sourceScale).multiplyScalar(lerp(1,1.62,travel));
   proxy.quaternion.copy(sourceRot).slerp(faceForward,travel);
  }
 });
 const body=ease(.07,.62,morph);
 torso.scale.set(lerp(1,.90,body),lerp(1,.055,body),lerp(1,.39,body));
 torso.position.y=-.81*body;
 torso.visible=morph<.68;
 car.visible=morph>.075;
 for(const mesh of [shell,sill]){
  const grow=Math.max(.001,ease(.07,.84,morph));
  mesh.scale.set(lerp(.35,1,grow),grow,lerp(.45,1,grow));
  mesh.position.y=.54*(1-grow);
 }
 const roof=Math.max(.001,ease(.26,.9,morph));
 for(const mesh of [cabin,...windows,windshield]){
  mesh.scale.set(lerp(.44,1,roof),roof,lerp(.55,1,roof));
  mesh.position.y=1.20*(1-roof);
 }
 details.forEach(({mesh,x,y,side,w,h})=>{
   const appear=ease(.70,.98,morph);
   mesh.visible=appear>.01;
   mesh.position.set(x,y,side*.61);
   mesh.scale.set(w*appear,h*appear,.6*appear);
 });
 wheels.forEach((wheel,i)=>{
  const grow=ease(.28+i*.018,.89,morph);
  wheel.visible=grow>.035;
  wheel.scale.setScalar(grow);
  wheel.rotation.z=-roll*6.2-drive/.43;
 });

  torso.position.y+=baseTorsoY;
 };
}

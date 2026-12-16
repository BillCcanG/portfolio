'use strict';
// The capture provides joint positions, not a skin, facial solve or finger rotations.
// Local cross sections (millimetres) are baked into one indexed mesh per moving part.
function makeMotionFigure(T, parent) {
  const V=T.Vector3, group=new T.Group();
  group.name='Study figure';
  parent.add(group);
  const ivory=0xe1e7ed, bone=0xbcc8d3, cuff=0x9d8266, suit=0x383e4b, joint=0x505968;
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.12,envMapIntensity:0});
  const key=new T.DirectionalLight(0xd7e8ff,1.48);
  key.position.set(-3,5,4);
  group.add(key,new T.HemisphereLight(0xd4e0ff,0xd1a883,.58));
  const sphere=new T.SphereGeometry(1,20,14);

  function sculpt(name,build){
    const vertices=[],colors=[],indices=[];
    function paint(n,color){
      const c=new T.Color(color);
      for(let i=0;i<n;i++)colors.push(c.r,c.g,c.b);
    }
    function oval(color,x,y,z,w,h,d,rz=0,rx=0){
      const base=vertices.length/3,p=sphere.attributes.position;
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz));
      const v=new V();
      for(let n=0;n<p.count;n++){
        v.set(w*p.getX(n),h*p.getY(n),d*p.getZ(n)).applyMatrix4(m);
        vertices.push(x+v.x,y+v.y,z+v.z);
      }
      paint(p.count,color);
      for(const i of sphere.index.array)indices.push(i+base);
    }
    // y, half width, half depth, front offset, lateral offset. The seam shares normals.
    function loft(color,rows,detail,segments=32,steps=3) {
      const base=vertices.length/3,N=rows.length-1;
      const at=(i,k)=>rows[Math.max(0,Math.min(i,N))][k]||0;
      for(let j=0;j<=N*steps;j++){
        const r=Math.floor(j/steps),t=j/steps-r;
        const [y,w,d,z,x]=[0,1,2,3,4].map(k=>{
          const a=at(r-1,k),b=at(r,k),c=at(r+1,k),e=at(r+2,k);
          return b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)));
        });
        for(let i=0;i<segments;i++){
          const angle=i*2*Math.PI/segments, u=Math.sin(angle),v=Math.cos(angle);
          const p=new V(x+u*Math.max(.25,w),y,z+v*Math.max(.25,d));
          if(detail)detail(p,u,v,t+r);
          vertices.push(p.x,p.y,p.z);
          if(j){
            const a=base+(j-1)*segments+i,b=base+(j-1)*segments+(i+1)%segments;
            indices.push(a,b,a+segments,b,b+segments,a+segments);
          }
        }
      }
      const last=base+N*steps*segments;
      for(let i=1;i<segments-1;i++)indices.push(base,base+i+1,base+i,last,last+i,last+i+1);
      paint((N*steps+1)*segments,color);
    }
    build(loft,oval);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();geo.scale(.001,.001,.001);
    const part=new T.Mesh(geo,material);
    part.name=name;group.add(part);
    return part;
  }
  const bell=(x,w)=>Math.exp(-x*x/(w*w));
  const head=sculpt('Head',(loft,oval)=>{
    // An unpainted artist's maquette. Keep the brow, cheek, nose and jaw readable in profile.
    loft(ivory,[[-126,13,27,65],[-120,36,44,51],[-104,55,64,31],[-78,68,79,18],
      [-46,76,93,10],[-20,84,102,2],[8,88,108,-2],[42,87,108,-6],
      [78,77,95,-10],[109,53,66,-11],[124,29,38,-10],[129,1,1,-9]],(p,u,v)=>{
      if(v<0)return;
      const x=Math.abs(p.x),y=p.y;
      p.z+=v*(16*bell(x,12)*bell(y+47,16)+8*bell(x,9)*bell(y+24,27)
        -9*bell(x-31,21)*bell(y+13,16)+5*bell(x-33,25)*bell(y-6,11)
        +4*bell(x-42,20)*bell(y+36,11)+3*bell(x,29)*bell(y+74,6)
        -3*bell(x,24)*bell(y+91,8)+4*bell(x,22)*bell(y+108,11));
    },72,6);
    for(const side of [-1,1]){
      oval(bone,84*side,-27,-5,10,30,18,0,-.18);
      oval(cuff,93*side,-25,-5,2,14,8,0,-.18);
    }
  });
  const neck=sculpt('Neck',(loft)=>{
    loft(suit,[[-65,52,49,-6],[-44,50,49,-8],[5,49,50,-9],[53,56,54,-11],[105,59,60,-8]]);
    loft(cuff,[[10,54,54,-11],[12,55,55,-11],[16,55,55,-11],[17,54,54,-11]]);
  });
  const chest=sculpt('Ribcage',(loft)=>{
    loft(suit,[[-17,109,85],[8,127,94],[76,122,92],[176,150,100],[264,156,90],[315,66,52]]);
    loft(ivory,[[6,115,90],[12,140,104],[73,155,111],[127,174,119],[176,187,124],
      [218,205,127],[253,207,114],[275,190,101],[291,164,86],[315,95,74],[328,71,70]],
      (p,u,v)=>{
        const x=Math.abs(p.x),y=p.y;
        p.y-=bell(y-35,50)*Math.abs(u)*23;
        if(v>0){
          p.z+=v*(16*bell(x-87,64)*bell(y-202,48)-7*bell(x,12)*bell(y-200,78)
           -5*bell(y-157-.075*x,9)*bell(x-77,77)+6*bell(y-272+.1*x,10)*bell(x-79,66));
        }else p.z+=v*(10*bell(x-101,55)*bell(y-205,64)-9*bell(x,15));
      },56,5);
    loft(cuff,[[316,92,73],[321,82,72],[328,74,70],[330,71,69]]);
  });
  const core=sculpt('Abdomen',(loft)=>{
    loft(suit,[[-70,115,91,-6],[-12,133,98,-4],[48,109,86],[99,109,81],[155,124,93],[206,119,87]]);
    loft(bone,[[21,128,103,2],[32,135,110,2],[65,131,103,3],[119,135,106,3],[154,132,103,4],[166,119,97,4]],
      (p,u,v)=>{p.y+=Math.abs(u)*15;if(v>0)p.z+=v*(4*bell(Math.abs(p.x)-40,31)-4*bell(p.x,8)-3*bell(p.y-77,5));});
  });
  const hip=sculpt('Pelvis',(loft)=>{
    loft(suit,[[-78,36,48,-9],[-53,98,77,-14],[-26,146,99,-10],[21,145,102,-4],[93,144,103,-3],[150,127,98]]);
    loft(ivory,[[-84,41,75,-4],[-57,98,105],[-6,160,127,-9],[38,171,129,-7],[101,160,126,-3],[131,144,114]],
      (p,u,v,r)=>{p.y+=Math.abs(u)*(r<3?48-r*12:7);if(v<0)p.z+=v*(11*bell(Math.abs(p.x)-74,40)-9*bell(p.x,14));},44);
    loft(cuff,[[130,145,116],[136,144,114],[140,141,112]]);
  });
  function limbs(side){
    const accent=side===1?0x43c9c7:0xf29a43;
    const segment=(name,fn)=>sculpt((side===1?'L ':'R ')+name,fn);
    const arm=segment('Upper arm',(loft,oval)=>{
      loft(joint,[[-29,23,28],[-2,45,45],[100,47,51],[272,50,53],[331,49,48]]);
      loft(ivory,[[28,41,45],[43,51,56],[102,60,69,4],[165,65,77],[224,65,71,-5],[284,61,65,-2],[317,53,55]],
        (p,u,v)=>{p.y+=v*bell(p.y-40,34)*14;p.x+=side*bell(p.y-133,70)*5;});
      loft(suit,[[212,66,72,-3],[232,69,74],[275,66,69],[333,57,61]]);
      loft(accent,[[224,69,73],[230,71,74],[240,73,75]],(p,u)=>{p.y+=u*side*8;});
      loft(ivory,[[238,68,70],[252,78,80],[312,91,93],[354,83,83],[390,55,58],[406,15,20]],
        (p,u,v)=>{p.y-=u*side*bell(p.y-245,57)*36;p.x+=side*bell(p.y-300,65)*5;});
      oval(suit,0,0,0,52,52,52);
    });
    const forearm=segment('Forearm',(loft,oval)=>{
      loft(suit,[[-18,31,29],[13,36,32],[121,38,36],[218,47,44],[251,42,41]]);
      loft(ivory,[[27,37,34],[45,40,36],[102,44,43],[169,56,56,-3],[212,60,61,-5],[237,50,51,-5]],
       (p,u,v)=>{p.y-=v*20*bell(p.y-237,42);p.x+=side*6*bell(p.y-190,59);});
      loft(accent,[[12,37,33],[18,39,34],[22,38,34]]);
      oval(bone,0,241,-30,44,45,31);
    });
    const hand=segment('Hand',(loft,oval)=>{
      loft(bone,[[-94,14,34,2],[-77,23,44,1],[-48,26,43],[-17,28,36],[4,26,29]]);
      for(let i=0;i<4;i++){
        const z=30-20*i,l=[35,39,36,28][i],y=-76+(i===3?6:0);
        oval(ivory,-side*6,y-l*.59,z,11,l*.85,10,.31*-side);
        oval(bone,-side*26,y-l*1.24,z,23,10,9,.28*side);
        oval(ivory,-side*43,y-l*1.01,z,10,15,9,-side*.27);
      }
      oval(ivory,-side*23,-48,38,14,34,16,-side*.57);
      oval(bone,-side*42,-73,30,12,25,12,-side*.24,.55);
    });
    const thigh=segment('Thigh',(loft,oval)=>{
      loft(suit,[[-47,34,37],[8,60,57],[105,51,54],[318,68,72],[473,69,69],[515,61,64]]);
      loft(ivory,[[53,55,65,4],[71,70,77,6],[139,80,93,6],[235,90,110,5],
        [325,96,116,1],[406,98,112,-1],[469,92,100,-3],[517,64,76,-3],[534,25,37,-6]],
        (p,u,v)=>{
          p.y-=v*19*bell(p.y-65,38);
          p.z+=bell(p.y-201,144)*(6*bell(u+.25*side,.27)*v-4*bell(u-.45*side,.11)*v);
          p.x+=side*(8*bell(p.y-288,100)-7*bell(p.y-105,58));
        },40,4);
      oval(joint,0,0,0,67,70,65);
    });
    const calf=segment('Shin',(loft,oval)=>{
      loft(suit,[[-18,39,41],[54,40,46],[161,32,44,-6],[345,42,61,-16],[496,52,51,-6]]);
      loft(ivory,[[68,40,49,-3],[120,44,53,-3],[197,48,61,-9],[295,62,78,-19],
         [359,73,87,-21],[403,72,79,-19],[453,64,66,-10],[485,56,54,-4]],
       (p,u,v)=>{p.z+=6*bell(u,.19)*Math.max(v,0);p.x-=side*5*bell(p.y-341,68);p.y+=v*18*bell(p.y-482,41);});
      loft(accent,[[52,42,48],[58,43,49],[63,42,49]]);
      oval(bone,0,516,48,55,75,30);
    });
    // Foot axis runs from the heel towards the toe. Sole thickness is independent of ankle pitch.
    const foot=segment('Foot',(loft)=>{
      const shape=(p,u,v)=>{const y=p.y;p.y=p.z;p.z=y;p.x=-p.x;};
      loft(suit,[[-71,12,6,-76],[-60,42,10,-77],[-8,49,11,-77],[82,47,11,-77],[150,61,12,-76],[203,55,10,-73],[235,24,7,-62],[240,3,2,-57]],shape);
      loft(bone,[[-69,11,12,-26],[-53,42,46,-23],[-8,49,57,-13],[23,49,52,-15],[88,49,36,-32],[142,60,31,-40],[192,57,26,-45],[228,34,18,-48],[236,8,5,-51]],shape);
    });
    return {arm,forearm,hand,thigh,calf,foot};
  }
  const left=limbs(1),right=limbs(-1);
  sphere.dispose();

  // Soft contact on the reference plane, with falloff as a foot lifts.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48);
  fade.addColorStop(0,'rgba(255,255,255,1)');fade.addColorStop(.45,'rgba(255,255,255,.49)');fade.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=fade;ctx.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(canvas),plane=new T.PlaneGeometry(1,1);
  function shadow(){
    const o=new T.Mesh(plane,new T.MeshBasicMaterial({map,color:0x05060a,depthWrite:false,transparent:true}));
    o.rotation.order='YXZ';o.rotation.x=-Math.PI/2;o.renderOrder=1;group.add(o);return o;
  }
  left.shadow=shadow();right.shadow=shadow();
  const ambient=shadow(),basis=new T.Matrix4();
  const diff=(a,b)=>new V().subVectors(a,b);
  const mid=(a,b,t=.5)=>a.clone().lerp(b,t);
  function place(obj,p,up,across,length=1,width=1){
    const y=up.clone().normalize(),z=new V().crossVectors(across,y);
    if(z.lengthSq()<1e-9)z.crossVectors(Math.abs(y.z)>.9?new V(1,0,0):new V(0,0,1),y);
    z.normalize();
    const x=new V().crossVectors(y,z);
    obj.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
    obj.position.copy(p);obj.scale.set(width,length,width);
  }
  // Carry each limb's transverse axis through near-straight poses. Computing
  // in recorded order makes the roll identical when scrubbing backwards.
  const rollTracks=new WeakMap();
  function solveRoll(sequence) {
    const frames=[],last=new Map();
    function axis(key,direction,hint) {
      const up=direction.clone().normalize();
      const lateral=hint.clone().addScaledVector(up,-hint.dot(up));
      const weight=Math.min(1,lateral.length());
      const prev=last.get(key);
      if(prev){
        const guided=prev.lateral.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(prev.up,up));
        const correction=Math.atan2(new V().crossVectors(guided,lateral).dot(up),guided.dot(lateral));
        lateral.copy(guided).applyAxisAngle(up,T.MathUtils.clamp(correction*weight*.45,-.095,.095));
      }else if(weight<.01){
        lateral.crossVectors(up,Math.abs(up.z)>.9?new V(0,1,0):new V(0,0,1));
      }
      lateral.normalize();last.set(key,{up,lateral});return lateral;
    }
    const pitches=[0,0];
    for(let f=0;f<sequence.length/78;f++){
      const at=i=>new V().fromArray(sequence,78*f+3*i);
      const pelvis=at(1).sub(at(6)).normalize(),shoulders=at(18).sub(at(22)).normalize();
      frames.push([0,1].map(side=>{
        const i=1+5*side,j=18+4*side;
        const femur=at(i).sub(at(i+1)),shin=at(i+1).sub(at(i+2)).normalize();
        const reach=at(i+4).sub(at(i+2)).normalize();
        const measured=new V().crossVectors(shin,reach);
        const weight=T.MathUtils.clamp((measured.dot(pelvis)-.08)*1.4,0,1);
        const hint=mid(pelvis,measured.normalize(),weight*.83);
        const knee=axis(i,femur,mid(pelvis,hint,.45));
        const ankle=axis(i+1,shin,hint);
        const pitch=T.MathUtils.clamp(Math.asin(T.MathUtils.clamp(reach.dot(shin),-1,1))+.32,-1.15,.56);
        pitches[side]=f?T.MathUtils.clamp(pitch,pitches[side]-.13,pitches[side]+.13):pitch;
        const arm=at(j).sub(at(j+1)).normalize(),fore=at(j+1).sub(at(j+2)).normalize();
        const normal=new V().crossVectors(fore,arm);
        const armHint=shoulders.clone().addScaledVector(normal,normal.dot(shoulders)*1.5);
        const upper=axis(j,arm,armHint),lower=axis(j+1,fore,armHint);
        return {knee,ankle,upper,lower,pitch:pitches[side]};
      }));
    }
    rollTracks.set(sequence,frames);
    return frames;
  }
  function update(p,sequence,frame) {
    const roll=(rollTracks.get(sequence)||solveRoll(sequence))[frame];
    const hips=mid(p[1],p[6]),shoulders=mid(p[18],p[22]);
    const pelvic=diff(p[1],p[6]).normalize(),lateral=diff(p[18],p[22]).normalize();
    const spine=diff(p[15],p[0]),top=mid(p[15],shoulders,.35);
    const clavicle=diff(top,p[12]),torso=diff(p[12],hips);
    const width=Math.min(1.10,Math.max(.96,p[18].distanceTo(p[22])/.448));
    place(hip,hips,torso,pelvic,1,width);
    place(core,p[0],diff(p[13],p[0]),mid(pelvic,lateral),spine.length()/.41,width);
    place(chest,p[12],clavicle,lateral,clavicle.length()/.285,width);
    const headAxis=diff(p[17],p[16]);
    const neckAxis=diff(p[16],top);
    place(neck,top,neckAxis,lateral,neckAxis.length()/.117);
    place(head,mid(p[16],p[17],.56),headAxis,lateral,1.045,1.04);
    ambient.position.set(hips.x,-.006,hips.z);ambient.scale.set(1.6,.75,1);
    ambient.material.opacity=Math.max(.08,.46-Math.max(0,hips.y-1)*.75);
    for(const side of [1,-1]){
      const part=side===1?left:right,i=side===1?1:6,j=side===1?18:22;
      const ankle=p[i+2],toe=p[i+4],knee=p[i+1],wrist=p[j+2],elbow=p[j+1];
      const upper=diff(p[j],elbow),fore=diff(elbow,wrist);
      const femur=diff(p[i],knee),shin=diff(knee,ankle);
      const axes=roll[side===1?0:1];
      const length=toe.distanceTo(ankle),footX=axes.ankle;
      const footY=shin.clone().normalize().applyAxisAngle(footX,-axes.pitch);
      const footZ=new V().crossVectors(footX,footY);
      place(part.thigh,knee,femur,axes.knee,femur.length()/.50);
      place(part.calf,ankle,shin,footX,shin.length()/.516);
      const scale=T.MathUtils.clamp(length/.23,.84,1.08);
      place(part.foot,ankle,footY,footX);part.foot.scale.z=scale;
      const contact=mid(ankle,toe,.43);
      part.shadow.position.set(contact.x,-.005,contact.z);
      part.shadow.rotation.y=Math.atan2(footZ.x,footZ.z);
      part.shadow.scale.set(.32,.58*scale,1);
      part.shadow.material.opacity=.85*T.MathUtils.clamp(1-(Math.min(ankle.y-.088,toe.y-.023))/.27,0,1);
      place(part.arm,elbow,upper,axes.upper,upper.length()/.348);
      place(part.forearm,wrist,fore,axes.lower,fore.length()/.254);
      place(part.hand,wrist,fore,axes.lower);
    }
  }
  function setOverlay(on) {
    material.color.setHex(on?0x434e62:0xffffff);
    material.roughness=on?.54:.43;
  }
  return {group,update,setOverlay};
}


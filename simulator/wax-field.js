// Place interchangeable samples of the site's detailed wax relief at
// measured centres. The atlas was created on a narrower display frame.
// Scale its local coordinates once, never stretch the hexagons to fit a box.
import * as T from '../vendor/three-0.170.0.min.js';
import {combRelief} from '../hive-materials.js?v=health1';
import {broodSurface} from '../hive-brood.js?v=health1';
import {mm as sourceMM} from '../hive-pests.js?v=health1';
import {sceneWidth as W,frameMM} from './frame-surface.js?v=1-23-3';

const scale=frameMM/sourceMM,base=.06*(1-scale);
const varieties=5;
export function waxField(comb){
  const {spots}=comb,H=comb.height*frameMM;
  const shell=new T.Group(),ornament=new T.Group();
  // If a cached viewer still uses the original single-sheet signature,
  // use the calibrated canvas already behind the relief for that visit.
  if(combRelief.length>3||broodSurface.length>3)return {shell,ornament};
  const detail=broodSurface(spots,W/scale,H/scale);
  ornament.add(detail.group);ornament.scale.setScalar(scale);ornament.position.z=base;
  const sets=Array.from({length:6*varieties},()=>[]);
  for(let i=0;i<spots.length;i++){
    const s=spots[i];
    const index=s.what*varieties+(i+Math.floor(s.v*534)+Math.round(s.u*436))%varieties;
    sets[index].push(s);
  }
  const o=new T.Object3D();
  for(let i=0;i<sets.length;i++){
    const cells=sets[i];
    if(!cells.length)continue;
    const u=.13+((i*19)%31)*.024,v=.17+((i*13)%31)*.021;
    const model=combRelief([{u,v,what:Math.floor(i/varieties)}],W,1.5386);
    model.geometry.translate((.5-u)*W,(v-.5)*1.5386,0);
    const batch=new T.InstancedMesh(model.geometry,model.material,cells.length);
    o.scale.setScalar(scale);
    for(let j=0;j<cells.length;j++){
      const cell=cells[j];
      o.position.set((cell.u-.5)*W,(.5-cell.v)*H,base);
      o.rotation.z=((j+Math.floor(cell.u*744))%6)*Math.PI/3;
      o.updateMatrix();batch.setMatrixAt(j,o.matrix);
    }
    batch.computeBoundingSphere();shell.add(batch);
  }
  return {shell,ornament};
}

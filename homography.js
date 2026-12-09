/* DrawMaster Studio perspective engine.
 * Solves a planar 4-point homography and renders a reference image with a
 * subdivided triangle mesh. This is a 2D planar projection, not 3D tracking.
 */
(()=>{"use strict";
 const EPS=1e-10;
 function solveLinear(A,b){
  const n=b.length,m=A.map((row,i)=>[...row,b[i]]);
  for(let col=0;col<n;col++){
   let pivot=col;
   for(let row=col+1;row<n;row++)if(Math.abs(m[row][col])>Math.abs(m[pivot][col]))pivot=row;
   if(Math.abs(m[pivot][col])<EPS)throw new Error("The selected paper corners do not define a stable perspective transform.");
   [m[col],m[pivot]]=[m[pivot],m[col]];
   const div=m[col][col];for(let j=col;j<=n;j++)m[col][j]/=div;
   for(let row=0;row<n;row++){if(row===col)continue;const factor=m[row][col];for(let j=col;j<=n;j++)m[row][j]-=factor*m[col][j];}
  }
  return m.map(row=>row[n]);
 }
 function computeHomography(width,height,quad){
  if(!(width>0&&height>0)||!Array.isArray(quad)||quad.length!==4||quad.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw new TypeError("Provide an image size and four finite corner points.");
  const src=[[0,0],[width,0],[width,height],[0,height]],A=[],b=[];
  src.forEach(([x,y],i)=>{const {x:u,y:v}=quad[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)});
  const h=solveLinear(A,b);return [...h,1];
 }
 function project(H,x,y){
  const z=H[6]*x+H[7]*y+H[8];if(Math.abs(z)<EPS)throw new Error("Point projects to infinity.");
  return {x:(H[0]*x+H[1]*y+H[2])/z,y:(H[3]*x+H[4]*y+H[5])/z};
 }
 function affineFromTriangles(ctx,source,dest){
  const [s0,s1,s2]=source,[d0,d1,d2]=dest;
  const den=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);
  if(Math.abs(den)<EPS)return;
  const a=(d0.x*(s1.y-s2.y)+d1.x*(s2.y-s0.y)+d2.x*(s0.y-s1.y))/den;
  const c=(d0.x*(s2.x-s1.x)+d1.x*(s0.x-s2.x)+d2.x*(s1.x-s0.x))/den;
  const e=(d0.x*(s1.x*s2.y-s2.x*s1.y)+d1.x*(s2.x*s0.y-s0.x*s2.y)+d2.x*(s0.x*s1.y-s1.x*s0.y))/den;
  const b=(d0.y*(s1.y-s2.y)+d1.y*(s2.y-s0.y)+d2.y*(s0.y-s1.y))/den;
  const d=(d0.y*(s2.x-s1.x)+d1.y*(s0.x-s2.x)+d2.y*(s1.x-s0.x))/den;
  const f=(d0.y*(s1.x*s2.y-s2.x*s1.y)+d1.y*(s2.x*s0.y-s0.x*s2.y)+d2.y*(s0.x*s1.y-s1.x*s0.y))/den;
  ctx.save();ctx.beginPath();ctx.moveTo(d0.x,d0.y);ctx.lineTo(d1.x,d1.y);ctx.lineTo(d2.x,d2.y);ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,e,f);ctx.drawImage(arguments[2],0,0);ctx.restore();
 }
 function drawTriangle(ctx,img,src,dst){
  const [s0,s1,s2]=src,[d0,d1,d2]=dst,den=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);
  if(Math.abs(den)<EPS)return;
  const a=(d0.x*(s1.y-s2.y)+d1.x*(s2.y-s0.y)+d2.x*(s0.y-s1.y))/den;
  const c=(d0.x*(s2.x-s1.x)+d1.x*(s0.x-s2.x)+d2.x*(s1.x-s0.x))/den;
  const e=(d0.x*(s1.x*s2.y-s2.x*s1.y)+d1.x*(s2.x*s0.y-s0.x*s2.y)+d2.x*(s0.x*s1.y-s1.x*s0.y))/den;
  const b=(d0.y*(s1.y-s2.y)+d1.y*(s2.y-s0.y)+d2.y*(s0.y-s1.y))/den;
  const d=(d0.y*(s2.x-s1.x)+d1.y*(s0.x-s2.x)+d2.y*(s1.x-s0.x))/den;
  const f=(d0.y*(s1.x*s2.y-s2.x*s1.y)+d1.y*(s2.x*s0.y-s0.x*s2.y)+d2.y*(s0.x*s1.y-s1.x*s0.y))/den;
  ctx.save();ctx.beginPath();ctx.moveTo(d0.x,d0.y);ctx.lineTo(d1.x,d1.y);ctx.lineTo(d2.x,d2.y);ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,e,f);ctx.drawImage(img,0,0);ctx.restore();
 }
 function drawWarpedImage(ctx,img,quad,subdivisions=12){
  if(!ctx||!img||!img.width||!img.height)throw new TypeError("A loaded image and 2D canvas context are required.");
  const H=computeHomography(img.width,img.height,quad),n=Math.max(2,Math.min(32,Math.floor(subdivisions)));
  const point=(u,v)=>project(H,u*img.width,v*img.height);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u0=x/n,u1=(x+1)/n,v0=y/n,v1=(y+1)/n;
   const s00={x:u0*img.width,y:v0*img.height},s10={x:u1*img.width,y:v0*img.height},s11={x:u1*img.width,y:v1*img.height},s01={x:u0*img.width,y:v1*img.height};
   const d00=point(u0,v0),d10=point(u1,v0),d11=point(u1,v1),d01=point(u0,v1);
   drawTriangle(ctx,img,[s00,s10,s11],[d00,d10,d11]);drawTriangle(ctx,img,[s00,s11,s01],[d00,d11,d01]);
  }
  return H;
 }
 window.DrawMasterHomography=Object.freeze({computeHomography,project,drawWarpedImage});
})();
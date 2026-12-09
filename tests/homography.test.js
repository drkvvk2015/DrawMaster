const test=require("node:test");
const assert=require("node:assert/strict");
global.window=global;
require("../homography.js");
const H=global.DrawMasterHomography;
test("identity rectangle maps all source corners to destination corners",()=>{
 const q=[{x:0,y:0},{x:100,y:0},{x:100,y:50},{x:0,y:50}];
 const m=H.computeHomography(100,50,q);
 [[0,0],[100,0],[100,50],[0,50]].forEach(([x,y],i)=>{
  const p=H.project(m,x,y);assert.ok(Math.abs(p.x-q[i].x)<1e-7);assert.ok(Math.abs(p.y-q[i].y)<1e-7);
 });
});
test("perspective quadrilateral maps all four image corners",()=>{
 const q=[{x:40,y:30},{x:280,y:55},{x:245,y:210},{x:65,y:190}];
 const m=H.computeHomography(360,240,q);
 [[0,0],[360,0],[360,240],[0,240]].forEach(([x,y],i)=>{
  const p=H.project(m,x,y);assert.ok(Math.abs(p.x-q[i].x)<1e-6);assert.ok(Math.abs(p.y-q[i].y)<1e-6);
 });
});
test("rejects degenerate quadrilaterals",()=>{
 const q=[{x:0,y:0},{x:1,y:1},{x:2,y:2},{x:3,y:3}];
 assert.throws(()=>H.computeHomography(100,100,q),/convex quadrilateral|stable perspective transform/);
});
test("rejects invalid input",()=>{
 assert.throws(()=>H.computeHomography(0,100,[]),/four finite corner points/);
});

test("rejects crossed paper corners",()=>{
 const crossed=[{x:0,y:0},{x:100,y:100},{x:100,y:0},{x:0,y:100}];
 assert.throws(()=>H.computeHomography(100,100,crossed),/convex quadrilateral/);
});

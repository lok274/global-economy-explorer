// Measure spacing in display pixels so the same world view stays usable on phones.
export function mapMarkerGroups(codes,markers,pixelsPerUnit,spacing){
 const distance=(spacing/pixelsPerUnit)**2;
 const ordered=[...codes].sort();
 const neighbors=new Map(ordered.map(code=>{
  const [x,y]=markers.get(code).point;
  return [code,ordered.filter(other=>{
   const [ox,oy]=markers.get(other).point;
   return (x-ox)**2+(y-oy)**2<distance;
  })];
 }));
 const remaining=new Set(ordered),groups=[];
 while(remaining.size){
  let anchor,members=[];
  for(const code of remaining){
   const nearby=neighbors.get(code).filter(other=>remaining.has(other));
   if(nearby.length>members.length){anchor=code;members=nearby}
  }
  groups.push({anchor,members});
  for(const code of members)remaining.delete(code);
 }
 return groups;
}

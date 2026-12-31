// Usage: node scripts/prepare-digital-card.mjs <front.png> <inside-right.png> <back.png> <private-output-folder>
// Use only approved print panels. Upload outputs to private storage, never public/ or GitHub.
import fs from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument, rgb, pushGraphicsState, popGraphicsState, rectangle, clip, endPath } from 'pdf-lib';

const [frontPath,insidePath,backPath,output]=process.argv.slice(2);
if(!frontPath||!insidePath||!backPath||!output) throw new Error('Expected front, inside, back and private output directory');
const pdf=await PDFDocument.create();
pdf.setTitle('Our Valenversary — Print-at-home card');
const [front,inside,back]=await Promise.all([frontPath,insidePath,backPath].map(async p=>pdf.embedPng(await fs.readFile(p))));
const W=792,H=612,panelW=288,panelH=432,x=108,y=90;
function panel(page,image,left) {
  const scale=Math.max(panelW/image.width,panelH/image.height,72/300);
  const w=image.width*scale,h=image.height*scale;
  page.pushOperators(pushGraphicsState(),rectangle(left,y,panelW,panelH),clip(),endPath());
  page.drawImage(image,{x:left+(panelW-w)/2,y:y+(panelH-h)/2,width:w,height:h});
  page.pushOperators(popGraphicsState());
}
function marks(page) {
  const line=(x1,y1,x2,y2)=>page.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness:.5,color:rgb(.3,.3,.3)});
  for(const xx of [x,x+panelW*2]) { line(xx-12,y,xx-3,y);line(xx-12,y+panelH,xx-3,y+panelH);line(xx+3,y-12,xx+12,y-12);line(xx,y-12,xx,y-3);line(xx,y+panelH+3,xx,y+panelH+12); }
  line(x+panelW,y-12,x+panelW,y-3);line(x+panelW,y+panelH+3,x+panelW,y+panelH+12);
}
const outside=pdf.addPage([W,H]);panel(outside,back,x);panel(outside,front,x+panelW);marks(outside);
const interior=pdf.addPage([W,H]);panel(interior,inside,x+panelW);marks(interior);
await fs.mkdir(output,{recursive:true});
await fs.writeFile(path.join(output,'printable.pdf'),await pdf.save());
await fs.copyFile(frontPath,path.join(output,'front.png'));
await fs.copyFile(insidePath,path.join(output,'inside.png'));
console.log('Private assets created. Print US Letter landscape at actual size, duplex short-edge, cut and fold; proof before sale.');

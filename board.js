function cropPixels(src,rect,factor=3,threshold=165){
const x0=Math.round(rect[0]*src.width/707),y0=Math.round(rect[1]*src.height/1536),w=Math.round(rect[2]*src.width/707),h=Math.round(rect[3]*src.height/1536)
const width=w*factor+30,height=h*factor+30,data=new Uint8ClampedArray(width*height*4).fill(255)
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
let p=((y+y0)*src.width+x+x0)*4
if((src.data[p]+src.data[p+1]+src.data[p+2])/3<threshold)continue
for(let j=0;j<factor;j++)for(let i=0;i<factor;i++){
let k=((15+y*factor+j)*width+15+x*factor+i)*4;data[k]=data[k+1]=data[k+2]=0}}
return {width,height,data}}
function scanBoard(src){
let W=src.width,H=src.height
if(Math.abs(W/H-707/1536)>.017)return null
function pixel(x,y){let j=(Math.floor(y*H/1536)*W+Math.floor(x*W/707))*4;return [src.data[j],src.data[j+1],src.data[j+2]]}
function dark(x,y){let [r,g,b]=pixel(x,y);return r<46&&g<41&&b<68}
let best=null
for(let [x0,y0,dx,dy,w,h] of [[53,181,153,201,143,185],[99,343,121,158.7,112,146]]){
let panels=[],found=0
for(let i=0;i<24;i++){
let x=x0+i%4*dx,y=Math.round(y0+Math.floor(i/4)*dy),red=0,navy=0,edges=0
for(let f=0.12;f<.9;f+=.05)for(let edge of [x,x+w])if([-3,-2,-1,0,1,2,3].some(xd=>dark(edge+xd,y+h*f)))edges++
if(edges>18)found++
for(let r=0;r<20;r++)for(let c=0;c<20;c++){
let [R,G,B]=pixel(x+w*(.06+c*.046),y+h*(.56+r*.015))
if(R>38&&R<100&&G<28&&B<30&&R>G+30)red++
if(R<54&&G<56&&B<104&&B>R+7)navy++}
if(navy>205||red>230)panels.push({red:red>230,i:i+1,rect:w>120?[x+4,y+94,136,70]:[x+3,y+76,105,50]})}
if(!best||found>best.found)best={found,panels}}
return best}
function cleanReading(s){
if(/^.{1,5}和.{1,5}的共同.居都是好人$/.test(s))return '兩人的共同鄰居都是好人'
if(/^此.列有[0-9]+匹.,但不是.+$/.test(s))return s.replace(/^此.列/,'此豎列').replace(/匹.,/,'匹狼,')
return s.replace(/好和人/g,'好人').replace(/([A-D])\1或/g,'$1或').replace(/狠人/g,'狼人').replace(/不是狠$/,'不是狼').replace(/狼价裝/g,'狼偽裝').replace(/狼人的[路帛]跡/g,'狼人的蹤跡').replace(/同陣[意嘗算]/g,'同陣營')}

// Match repeated card edges. Leave the header in place for the independent progress check.
function alignCards(src,canvas){
const cols=new Uint16Array(707),rows=new Uint16Array(1536)
for(let y=205;y<1350;y++)for(let x=0;x<707;x++){
let p=4*(707*y+x)
if(src.data[p]<52&&src.data[p+1]<48&&src.data[p+2]<75){cols[x]++;rows[y]++}}
function fit(data,n,span,ratio,min,max,required){
let best=null
for(let d=min;d<=max;d+=.5){
let len=(n-1+ratio)*d
for(let start=span[0];start+len<span[1];start++){
if(data[start]<required)continue
let sum=0,count=0
for(let i=0;i<n;i++)for(let edge of [0,ratio]){
let pos=Math.round(start+(i+edge)*d)
let score=Math.max(data[pos],data[pos-1]*.97,data[pos+1]*.97)
sum+=score;if(score>=required)count++}
if(count>=n*2-1&&(!best||sum>best.sum))best={sum,d,start}
}}
return best}
for(let [nx,ny,x0,y0,dx,dy] of [[6,7,7.4,246,116.6,153],[4,6,99,343,121,158.7]]){
let fx=fit(cols,nx,[1,706],.926,74,Math.min(160,707/nx+1),375)
if(!fx)continue
let fy=fit(rows,ny,[175,1375],.92,Math.round(fx.d*1.27),Math.ceil(fx.d*1.36),fx.d*nx*.47)
if(!fy)continue
let tmp=document.createElement('canvas');tmp.width=707;tmp.height=1536
let c=tmp.getContext('2d');c.drawImage(canvas,0,0)
if(Math.abs(fx.d-dx)<.6&&Math.abs(fy.d-dy)<.6){
let shiftX=fx.start-(nx===6?8:99),shiftY=fy.start-(y0+1)
c.drawImage(canvas,0,y0+shiftY,707,Math.ceil(dy*ny),-shiftX,y0,707,Math.ceil(dy*ny))
}else
c.drawImage(canvas,fx.start,fy.start,fx.d*(nx-.07),fy.d*(ny-.08),x0,y0,dx*(nx-.07),dy*(ny-.08))
return c.getImageData(0,0,707,1536)}
}
function regularAligned(src,b){
if(b?.found!==24)return false
if(b.panels[0]?.rect[2]!==105)return true
let valid=0
for(let r=0;r<6;r++){
let y=Math.round(343+r*158.7)
for(let dy=-2;dy<=2;dy++){
let n=0
for(let x=100;x<573;x++)if(src.data[4*((y+dy)*707+x)+1]<45)n++
if(n>250){valid++;break}}}
return valid>=5}
function ink(src,x,y){
let i=(Math.floor(y*src.height/1536)*src.width+Math.floor(x*src.width/707))*4
return Math.min(src.data[i],src.data[i+1],src.data[i+2])
}
function feature(src,x,y,w,h,cols,rows,cut=90){
let out=Array(cols*rows).fill(0)
for(let j=0;j<h;j++)for(let i=0;i<w;i++)out[Math.floor(j*rows/h)*cols+Math.floor(i*cols/w)]+=Math.max(0,ink(src,x+i,y+j)-cut)
let norm=Math.hypot(...out)||1
return out.map(a=>a/norm)}
function getRole(src,i){
let x=154+(i%4)*121,y=Math.round(343+Math.floor(i/4)*158.7)+132
return feature(src,x-13,y-4,27,10,14,5,90)}
function badge(src,i){
let x=155+i%4*121,y=Math.round(343+Math.floor(i/4)*158.7)
return feature(src,x-9,y+63,19,10,12,6,108)}
function underlines(src,rect){
let [x,y,w,h]=rect,marks=[]
for(let j=y+10;j<y+h;j++){
let start=0
for(let i=x;i<x+w;i++){
if(ink(src,i,j)>140){if(!start)start=i}
else {if(start&&i-start>=25&&i-start<32&&!marks.some(m=>Math.abs(m.y-j)<3&&Math.abs(m.x-start)<3))marks.push({x:start,y:j});start=0}
}}
return marks.map(m=>feature(src,m.x,m.y-14,28,13,10,5,90))}

const jobWeights=[[0.04,0.035,0.041,0.056,0.035,0.075,0.006,0.075,0.007,0.002,0.047,0.072,0.063,0.037,0.138,-0.051,-0.152,0.152,0.297,-0.049,0.094,0.44,0.566,0.103,0.443,-0.113,0.017,0.03,0.04,-0.371,-0.523,0.782,0.11,0.139,0.366,0.41,0.471,-0.116,0.187,-0.347,-0.152,0.013,0.047,-0.192,-0.421,0.379,0.987,-0.684,-0.232,-0.087,0.211,1.085,-0.679,0.077,-0.038,0.031,0.034,-0.069,-0.104,0.248,-0.357,-0.755,0.371,0.096,-0.41,-0.32,-0.534,0.165,0.01,0.039],[-0.017,-0.015,-0.018,-0.025,-0.016,-0.033,-0.003,-0.033,-0.003,-0.001,-0.021,-0.031,-0.027,-0.016,-0.079,-0.052,-0.087,-0.255,-0.209,-0.197,-0.182,-0.193,-0.521,-0.388,-0.199,-0.091,-0.081,-0.046,-0.049,-0.048,-0.051,-0.204,-0.117,-0.206,-0.49,0.047,0.325,0.127,0.135,-0.109,-0.11,-0.036,-0.042,-0.057,-0.053,0.075,-0.355,0.084,0.379,0.014,-0.369,0.13,1.128,-0.176,-0.093,-0.023,-0.043,-0.049,-0.076,0.137,0.382,-0.178,0.0,0.09,0.587,-0.381,1.071,-0.153,-0.049,-0.018],[-0.014,-0.012,-0.014,-0.019,-0.012,-0.025,-0.002,-0.025,-0.003,-0.001,-0.016,-0.024,-0.021,-0.012,0.015,-0.026,0.064,0.039,0.021,0.206,0.061,-0.261,0.132,0.307,-0.213,0.12,0.078,0.049,0.047,0.073,0.11,-0.344,0.517,0.314,0.341,-0.245,-0.727,0.22,-0.189,0.225,0.193,0.035,0.017,0.111,-0.011,-0.073,-0.195,0.77,-0.232,0.285,0.367,-0.77,-0.463,0.106,0.098,0.003,0.006,0.023,-0.076,-0.58,0.003,1.167,-0.177,0.101,0.149,1.007,-0.372,0.003,-0.006,-0.009],[-0.016,-0.014,-0.017,-0.023,-0.014,-0.031,-0.003,-0.032,-0.003,-0.001,-0.02,-0.03,-0.027,-0.016,-0.129,0.141,0.243,0.074,0.021,0.029,0.009,0.008,-0.102,0.069,0.038,0.094,0.006,-0.052,-0.058,0.424,0.66,0.191,-0.338,-0.042,0.06,0.069,-0.042,-0.057,0.073,0.356,0.178,-0.024,-0.041,0.184,0.702,0.025,-0.228,0.165,0.177,0.027,-0.07,-0.107,0.161,0.037,0.119,-0.025,-0.007,0.13,0.368,0.346,0.344,-0.096,-0.108,-0.184,-0.02,-0.099,0.024,-0.018,0.092,-0.026]]

const badgeWeights=[[0.098,0.329,-0.01,0.041,0.239,0.136,-0.155,0.357,-0.202,-0.534,-0.135,0.181,0.088,-0.203,0.052,-0.151,0.509,0.268,0.297,0.774,0.953,0.523,0.489,0.207,0.19,-0.175,-0.246,0.124,0.352,0.136,0.149,-0.078,-0.207,-0.167,-0.054,0.087,0.346,-0.198,-0.709,0.107,0.2,0.337,0.492,0.007,0.824,0.385,0.384,0.169,-0.3,-0.153,-0.004,-0.362,-0.274,0.201,0.275,-0.236,-0.305,0.247,0.26,0.044,0.019,0.029,0.005,0.009,0.009,0.022,0.03,0.013,0.069,0.024,0.062,0.015],[0.116,-0.199,-0.008,-0.123,-0.046,-0.024,0.348,0.06,0.263,0.247,0.003,0.01,0.329,0.204,-0.011,0.356,-0.141,-0.007,-0.432,-0.301,0.287,-0.158,-0.031,0.033,0.0,-0.016,0.024,-0.112,-0.073,-0.031,-0.084,0.191,0.14,0.002,-0.048,-0.011,0.081,-0.066,0.171,-0.324,-0.138,-0.053,-0.228,0.075,0.046,-0.191,-0.056,-0.001,0.334,0.085,0.326,0.572,0.173,-0.005,-0.067,0.217,0.095,-0.044,-0.091,0.013,-0.005,-0.009,-0.002,-0.003,-0.003,-0.007,-0.009,-0.004,-0.022,-0.008,-0.022,-0.006],[-0.021,0.167,0.196,0.148,-0.182,-0.043,-0.024,0.039,0.351,-0.062,0.081,-0.11,-0.182,0.688,0.003,0.047,-0.149,-0.043,0.229,0.072,-0.496,-0.468,-0.037,-0.154,-0.067,0.475,0.264,-0.005,-0.106,-0.005,-0.187,-0.281,-0.048,-0.116,-0.211,-0.024,-0.02,0.41,0.209,-0.32,-0.215,0.013,0.188,-0.045,-0.554,0.275,-0.109,-0.075,0.174,0.347,-0.004,-0.249,0.334,-0.094,-0.132,0.16,-0.143,-0.013,0.332,-0.034,0.008,0.012,0.0,0.003,0.003,0.005,0.011,0.003,0.024,0.008,0.014,0.004],[-0.01,-0.131,-0.148,0.018,0.039,-0.024,-0.033,-0.348,-0.114,0.501,0.257,0.02,0.043,-0.337,0.032,0.145,-0.083,-0.058,0.142,-0.554,-0.435,0.178,-0.162,0.08,-0.022,-0.103,0.013,0.079,-0.056,-0.079,0.282,0.243,0.37,0.383,0.436,-0.033,-0.182,0.139,0.466,0.81,0.231,-0.174,-0.225,0.021,-0.039,-0.364,-0.127,-0.016,-0.032,-0.172,-0.226,0.259,-0.141,0.016,0.054,-0.067,0.409,-0.13,-0.399,0.037,-0.02,-0.028,-0.004,-0.006,-0.01,-0.022,-0.03,-0.013,-0.07,-0.025,-0.054,-0.014]]

const wordWeights=[[0.0,-0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,-0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[0.115,0.032,0.325,0.101,-0.042,0.029,0.083,0.034,0.07,0.0,0.323,0.215,0.462,0.125,0.089,-0.586,-0.196,0.49,-0.319,0.0,-0.298,-0.409,-0.32,-0.33,-0.033,0.004,0.415,0.312,0.225,-0.013,0.274,-0.087,-0.086,0.222,0.0,-0.471,-0.164,0.265,-0.146,-0.031,0.013,-0.004,-0.037,0.222,-0.039,-0.264,0.365,-0.193,-0.171,-0.036],[0.08,0.197,-0.182,0.093,-0.053,0.241,-0.014,0.01,0.01,0.0,0.131,0.436,-0.292,0.186,-0.029,0.293,0.762,0.215,0.387,0.0,0.236,0.273,0.136,0.038,-0.045,-0.411,-0.102,-0.188,0.021,0.011,0.014,-0.018,-0.311,-0.152,0.0,0.16,0.653,-0.235,0.507,0.108,0.211,0.075,-0.176,-0.019,-0.049,-0.097,0.301,-0.015,0.597,0.124],[-0.049,-0.013,0.073,-0.04,0.102,-0.182,0.082,0.148,0.136,0.0,-0.291,-0.35,0.082,-0.112,-0.048,0.439,-0.473,-0.506,0.057,0.0,0.178,0.27,0.314,0.406,0.084,0.573,-0.165,0.093,-0.07,0.029,-0.097,0.322,0.606,0.174,0.0,0.424,-0.414,0.099,-0.307,-0.066,-0.065,0.074,0.354,-0.034,0.095,0.417,-0.55,0.339,-0.361,-0.075]]
// Local classifiers for small role labels, revealed name badges and underlined references.
// No solutions or seat assignments are stored in these weights.
function classify(weights,vec,min){
let scores=weights.map(row=>row.reduce((sum,v,i)=>sum+v*vec[i],0))
let order=scores.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a])
let a=order[0],b=order[1]
return scores[a]>=min&&scores[a]-scores[b]>.36?a:-1
}
function indexLabels(src,b){
let jobs=[],names={},marks={}
if(b.panels[0]?.rect[2]===105){
for(let i=0;i<24;i++)jobs.push(['村民','巫師','僕從','魔術師'][classify(jobWeights,getRole(src,i),.64)]||'')
for(let p of b.panels){
let id=classify(badgeWeights,badge(src,p.i-1),.7)
if(id>0)names[id]=names[id]===undefined?p.i:0
marks[p.i]=underlines(src,p.rect).map(vec=>classify(wordWeights,vec,.72))
}}
return {jobs,names,marks}}
function useImage(src,b,lines,k,progress,red){
let index=indexLabels(src,b)
save();s={n:24,cols:4,k,ids:{},clues:[],scan:{progress,red,notes:[],skipped:[],used:0}}
discard();$('raw').value=$('roles').value=$('reading').textContent=$('error').textContent=''
$('rule').selectedIndex=0
for(let line of lines)s.ids[line.i]=line.red?1:-1
for(let line of lines){
if(line.red)continue
seat=line.i
let v=line.text.trim(),refs=[],note='',ok=true
if(v==='美得可以下飯了'){s.scan.notes.push(addr(seat)+'　無身分線索');continue}
let role=v.match(/巫師|魔術師|僕從|村民/)
if(role){
refs=index.jobs.flatMap((r,i)=>r===role[0]?[i+1]:[])
ok=refs.length>0&&index.jobs.every(Boolean)
}else if(/共同鄰居|但不是/.test(v)){
let isPair=v.includes('共同鄰居')
refs=(index.marks[seat]||[]).map(id=>index.names[id])
ok=refs.length===(isPair?2:1)&&refs.every(Boolean)&&!refs.includes(seat)
}
$('roles').value=ok?refs.join(','):''
let parsed=ok&&v?interpret(v):null
// The exact column count stands independently of an unreadable exception.
if(!parsed&&/^此[豎竪]列有\d+匹狼,但不是/.test(v)){
let c=Number(v.match(/\d+/)[0])
if(c<=s.n/s.cols){parsed=[{a:seat,r:0,t:group('整列'),o:0,c}];s.scan.skipped.push(addr(seat)+' 的排除人名')}
}
if(!parsed){s.scan.skipped.push(addr(seat));continue}
s.clues.push(...parsed)
s.scan.used++
s.scan.notes.push(addr(seat)+'　'+v+(refs.length&&ok?' → '+addresses(refs):''))
}
$('roles').value='';seat=1
$('status').textContent='已讀取 '+progress+'　·　剩 '+(k-red)+' 狼　·　總共 '+k+' 狼'
$('found').replaceChildren()
$('details77').open=false
$('tool77').hidden=false
render()
}
function updateTop(total,wolves,good,hits){
let panel=$('decision'),scan=s.scan,marked=Object.keys(s.ids).length
panel.replaceChildren()
let add=(tag,txt,cls='')=>{let el=document.createElement(tag);el.className=cls;el.textContent=txt;panel.append(el)}
if(!marked&&!s.clues.length){
add('p','選擇完整遊戲截圖後，自動標記翻牌並找出下一步。')
$('result').textContent='等待截圖或線索'
return}
if(!total){add('h2','線索互相矛盾，暫停推薦');add('p','請重新截取完整畫面。可展開下方明細找出辨識錯誤。');return}
let w=wolves.filter(i=>!s.ids[i]),g=good.filter(i=>!s.ids[i]),first=w[0]||g[0]
add('div',first?'下一步　先選「'+(w.length?'狼人':'好人')+'」':'推理結果','kicker')
add('h2',first?'點 '+addr(first)+'　'+(w.length?'狼人':'好人'):marked===s.n?'全部翻牌完成':'尚無可確定的新座位',first?(w.length?'wolfText':'safeText'):'')
if(first)add('p','第 '+(Math.floor((first-1)/s.cols)+1)+' 排，從左邊數第 '+((first-1)%s.cols+1)+' 張。'+total.toLocaleString('en-US')+' 種符合條件的組合都一致。')
else if(marked!==s.n)add('p','目前還有 '+total+' 種組合。取得新提示後再選下一張截圖。')
add('div','新找到的狼人　'+(addresses(w)||'無'),'wolfText')
add('div','新找到的好人　'+(addresses(g)||'無'),'safeText')
if(scan){
if(scan.notes.some(n=>/在好人的[上下左右]方/.test(n)))add('p','方位按緊鄰一格推算。若關卡的「下方」包含整列，結果可能不同。','warn77')
add('p','已套用 '+marked+' 張身分、'+s.clues.length+' 條條件。依已讀到的真話證詞推算。')
if(scan.skipped.length)add('p','未能可靠讀取，已略過 '+scan.skipped.join('、')+'。','warn77')
let notes=$('notes77');notes.replaceChildren()
for(let line of scan.notes){let p=document.createElement('p');p.textContent=line;notes.append(p)}
}
if(first){let b=$('grid').children[first-1];if(b)b.classList.add('focus77')}
}
function processing77(message){
if(/矛盾/.test(message))log34('CONFLICT')
else if(/無法確認|不一致|無法安全/.test(message))log34('COUNT')
else if(/未完成/.test(message))log34('OCR')
$('decision').replaceChildren();$('notes77').replaceChildren()
$('status').textContent=message;$('tool77').hidden=true
}
function addr(i){return s.cols===4?'ABCD'[(i-1)%4]+(1+Math.floor((i-1)/4)):String(i)}
function addressNumber(i){return s.cols===4&&/^[A-D][1-6]$/i.test(i)?4*(Number(i[1])-1)+1+'ABCD'.indexOf(i[0].toUpperCase()):Number(i)}
function addresses(numbers){return numbers.map(addr).join('、')}
function imagePart(src,rect,factor,t){
let p=cropPixels(src,rect,factor,t),canvas=document.createElement('canvas');canvas.width=p.width;canvas.height=p.height;canvas.getContext('2d').putImageData(new ImageData(p.data,p.width,p.height),0,0);return canvas}
const dailyRoles=[[0.0118, 0.0174, 0.0074, 0.0093, 0.0126, 0.0179, 0.0064, 0.0063, 0.0091, 0.0118, 0.0296, 0.0798, 0.0932, 0.1154, 0.1464, 0.0642, 0.0977, 0.2525, 0.0905, 0.0235, 0.0294, 0.1096, 0.061, 0.1701, 0.1536, 0.0939, 0.2386, 0.3768, 0.1698, 0.0209, 0.0291, 0.1113, 0.1813, 0.156, 0.2425, 0.1752, 0.1297, 0.3333, 0.1515, 0.0141, 0.0286, 0.1171, 0.1229, 0.1033, 0.2332, 0.0, 0.2369, 0.2602, 0.1612, 0.0158], [0.0484, 0.0465, 0.0456, 0.0404, 0.0408, 0.044, 0.0489, 0.0492, 0.0461, 0.0489, 0.066, 0.1005, 0.1813, 0.1716, 0.1545, 0.0541, 0.0525, 0.1096, 0.0707, 0.0705, 0.0699, 0.123, 0.1708, 0.3639, 0.2956, 0.0459, 0.0413, 0.2635, 0.0609, 0.0714, 0.074, 0.0972, 0.2132, 0.3148, 0.2226, 0.0452, 0.1474, 0.1556, 0.0765, 0.0747, 0.0723, 0.0639, 0.1715, 0.2716, 0.2299, 0.0738, 0.1276, 0.0291, 0.2014, 0.0502], [0.03, 0.025, 0.027, 0.032, 0.028, 0.029, 0.029, 0.027, 0.033, 0.031, 0.0, 0.081, 0.29, 0.204, 0.256, 0.001, 0.0, 0.137, 0.0, 0.0, 0.0, 0.103, 0.362, 0.164, 0.161, 0.089, 0.226, 0.385, 0.214, 0.025, 0.0, 0.102, 0.288, 0.239, 0.189, 0.003, 0.0, 0.175, 0.0, 0.0, 0.0, 0.07, 0.198, 0.095, 0.17, 0.005, 0.045, 0.158, 0.04, 0.0], [0.018, 0.02, 0.018, 0.014, 0.02, 0.02, 0.014, 0.014, 0.013, 0.018, 0.013, 0.006, 0.179, 0.181, 0.159, 0.007, 0.161, 0.221, 0.116, 0.02, 0.01, 0.019, 0.25, 0.09, 0.28, 0.029, 0.264, 0.351, 0.216, 0.038, 0.011, 0.03, 0.197, 0.049, 0.189, 0.012, 0.239, 0.39, 0.135, 0.011, 0.012, 0.013, 0.04, 0.079, 0.158, 0.004, 0.14, 0.154, 0.212, 0.019], [0.019, 0.018, 0.018, 0.019, 0.018, 0.018, 0.016, 0.016, 0.016, 0.018, 0.014, 0.037, 0.229, 0.072, 0.233, 0.044, 0.205, 0.141, 0.208, 0.01, 0.014, 0.052, 0.393, 0.114, 0.253, 0.059, 0.222, 0.237, 0.132, 0.008, 0.014, 0.089, 0.272, 0.064, 0.184, 0.051, 0.224, 0.259, 0.168, 0.021, 0.014, 0.008, 0.119, 0.038, 0.168, 0.033, 0.223, 0.059, 0.216, 0.035]]
function dailyRole(src,p){
let vec=[]
for(let y=125;y<135;y+=2)for(let x=44;x<64;x+=2){
let sum=0
for(let u=0;u<2;u++)for(let v=0;v<2;v++){
let i=4*((p.y+y+v)*707+p.x+x+u)
sum+=Math.max(0,(src.data[i]+src.data[i+1]+src.data[i+2])/3-90)}
vec.push(sum)}
let norm=Math.hypot(...vec)||1
let scores=dailyRoles.map(w=>w.reduce((a,b,i)=>a+b*vec[i],0)/norm)
let [top,second]=[...scores].sort((a,b)=>b-a)
return top>=.89&&top-second>.05?['囚徒','獵人','騎士','守衛','村民'][scores.indexOf(top)]:''
}
// Count compatible assignments without enumerating 2^37 boards.
// Exact linear constraints with a separate branch for each possible set of corner wolves.
function countDaily(free,bad,k,eq,knights,extra,corner,active){
const rows=[[k+bad.size,()=>1],...extra]
if(eq)rows.push([0,p=>p.i%6===eq[0]?1:eq.includes(p.i%6)?-1:0])
if(knights.size)rows.push([1,p=>+knights.has(p)])
let total=0,hits=new Map(free.map(p=>[p,0]))
function branch(rules){
let init=rules.map(([n,f])=>n-[...bad].reduce((s,p)=>s+f(p),0))
let order=free.map(p=>({p,w:rules.map(([,f])=>f(p))})).sort((a,b)=>b.w.filter(Boolean).length-a.w.filter(Boolean).length)
let n=order.length,lo=[],hi=[],layers=order.map(()=>new Map())
lo[n]=hi[n]=rules.map(()=>0)
for(let i=n-1;i>=0;i--){
lo[i]=order[i].w.map((v,t)=>lo[i+1][t]+Math.min(v,0))
hi[i]=order[i].w.map((v,t)=>hi[i+1][t]+Math.max(v,0))}
function solveAt(i,a){
if(a.some((v,t)=>v<lo[i][t]||v>hi[i][t]))return null
if(i===n)return {count:1,ways:0}
let key=a.join(','),memo=layers[i]
if(memo.has(key))return memo.get(key)
let w=solveAt(i+1,a.map((v,t)=>v-order[i].w[t])),g=solveAt(i+1,a)
let state={w,g,count:(w?.count||0)+(g?.count||0),ways:0}
memo.set(key,state);return state}
let root=solveAt(0,init)
if(!root?.count)return
total+=root.count;root.ways=1
layers.forEach((layer,i)=>{let p=order[i].p
for(let {w,g,ways} of layer.values()){
if(w){hits.set(p,hits.get(p)+ways*w.count);w.ways+=ways}
if(g)g.ways+=ways}})}
if(!corner)branch(rows)
else{
let corners=active.filter(p=>[0,5,36,41].includes(p.i))
for(let mask=0;mask<1<<corners.length;mask++){
let wolves=corners.filter((p,i)=>mask&(1<<i))
if(wolves.length!==corner[0])continue
let rs=rows.slice()
for(let c of corners){
rs.push([+wolves.includes(c),p=>+(p===c)])
if(wolves.includes(c)){
let near=active.filter(p=>p!==c&&Math.abs(p.i%6-c.i%6)<=1&&Math.abs(Math.floor(p.i/6)-Math.floor(c.i/6))<=1)
rs.push([near.length-corner[1],p=>+near.includes(p)])}}
branch(rs)}}
return {total,hits}}
// Locate the dark progress track inside a larger screenshot and recover the game viewport.
function frame34(canvas){
let w=canvas.width,h=canvas.height,scale=Math.min(1,1250/w,2400/h)
let a=document.createElement('canvas');a.width=Math.round(w*scale);a.height=Math.round(h*scale)
let ctx=a.getContext('2d');ctx.drawImage(canvas,0,0,a.width,a.height)
let data=ctx.getImageData(0,0,a.width,a.height).data,spans=[]
for(let y=0;y<a.height*.58;y++){
let start=-1
for(let x=0;x<a.width;x++){
let i=(y*a.width+x)*4
if(data[i]<32&&data[i+1]<32&&data[i+2]<38){if(start<0)start=x;continue}
if(start>=0&&x-start>Math.max(63,a.width*.12)&&x-start<a.width*.397&&Math.abs((x+start)/2-a.width/2)<a.width*.26)
spans.push({x:start,y,w:x-start})
start=-1}}
let candidates=[]
for(let s of spans){
if(s.w<.21*a.width)continue
let end=spans.find(t=>t.y-s.y>.155*s.w&&t.y-s.y<.2*s.w&&Math.abs(t.x-s.x)<3&&Math.abs(t.w-s.w)<4)
if(!end)continue
let factor=end.w/266,left=end.x-220*factor,top=end.y-195*factor
if(candidates.some(c=>Math.abs(c.top-top)<5&&Math.abs(c.left-left)<5))continue
candidates.push({left,top,factor})
if(candidates.length>=10)break}
return candidates.map(({left,top,factor})=>[left*w/a.width,top*h/a.height,707*factor*w/a.width,1536*factor*h/a.height])}
async function visible34(engine,tmp,j){
processing77('找不到完整牌面，正在辨識畫面中可見的文字…')
let result=await engine.recognize(tmp,{tessedit_pageseg_mode:'11'})
if(j!==job)return
let text=result.data.text.trim().replace(/\s+/g,' ')
if(tmp.width>tmp.height&&tmp.width<1400){
let c=tmp.getContext('2d'),im=c.getImageData(0,0,tmp.width,tmp.height),data=im.data
if(data[0]+data[1]+data[2]<300){
for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=data[i+2]=data[i]+data[i+1]+data[i+2]>450?0:255
c.putImageData(im,0,0)
let cleaned=(await engine.recognize(tmp,{tessedit_pageseg_mode:'6'})).data.text.replace(/\s/g,'')
if(j!==job)return
if(cleaned.length>=4)text=cleaned}}
$('raw').value=text
$('status').textContent=text?'已擷取可見文字。牌面或進度不完整，暫停座位推理。':'這張圖沒有讀到清楚的文字。請保留上方進度條和完整牌面。'
let el=document.createElement('p');el.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:16em;overflow:auto';el.textContent=text
$('decision').replaceChildren(el)}
function dailyCells(src){
let cells=[],borders=0
for(let i=0;i<42;i++){
let x=Math.round(7.4+i%6*116.6),y=246+Math.floor(i/6)*153
let pix=(dx,dy)=>4*((y+dy)*707+x+dx),data=src.data
if([-2,-1,0,1,2,3].some(d=>{let a=0;for(let k=20;k<90;k+=3)a+=data[pix(k,d)+1];return a<24*45}))borders++
let dark=0,flat=0,red=0
for(let v=12;v<130;v++)for(let u=10;u<99;u++){
let p=pix(u,v),r=data[p],g=data[p+1],b=data[p+2]
if(g<90||g>207)flat++
if(v>=72&&v<116&&r<65&&g<55&&b<78){dark++;if(r>b+15)red++}}
cells.push({i,x,y,name:'ABCDEF'[i%6]+(1+Math.floor(i/6)),empty:flat<400,open:dark>1850,wolf:red>1350})}
return borders>=39?cells:null
}
async function daily77(engine,src,cells,j){
const active=cells.filter(p=>!p.empty),shown=active.filter(p=>p.open),known=shown.filter(p=>p.wolf)
let read=async(rect,f,t)=>{if(j!==job)throw Error();return (await engine.recognize(imagePart(src,rect,f,t),{tessedit_pageseg_mode:'6'})).data.text.replace(/\s/g,'')}
let digits=0,prev=false,lastStart=0
for(let x=87;x<139;x++){let white=0
for(let y=161;y<197;y++){let a=4*(y*707+x);if(src.data[a]>165&&src.data[a+1]>165&&src.data[a+2]>165)white++}
if(white>=2&&!prev){digits++;lastStart=x};prev=white>=2}
let seven=false;for(let y=165;y<174;y++){let width=0;for(let x=lastStart;x<139;x++)if(src.data[4*(y*707+x)+1]>165)width++;if(width>=13)seven=true}
let bars=0
for(let y of [159,160,161,186,187,188]){
let last=226
for(let x=227;x<=480;x++){let t=(y*707+x)*4
if(src.data[t]>185&&src.data[t+1]>115&&src.data[t+2]<146)last=x}
if(Math.round((last-226)*active.length/254)===shown.length)bars++}
reportCells=active.length;let progress=shown.length+'/'+active.length,k,verified=false,counts={}
for(let [f,t] of [[3,165],[2,165],[4,210],[3,210],[2,130],[4,165],[3,135],[5,180],[2,115],[2,110],[2,105],[2,120]]){
let str=await read([282,151,144,40],f,t);if(str===progress||bars>=4&&shown.length>0)verified=true
let num=await read([87,161,52,36],f,t);if(seven&&num.endsWith('/'))num=num.slice(0,-1)+'7'
if(num.length===digits&&/^\d{1,2}$/.test(num)&&(counts[num]=(counts[num]||0)+1)>=2)k=+num
if(verified&&k!=null)break}
if(j!==job)return
if(!verified||k==null||k>active.length-shown.length){processing77('每日挑戰 ｜ 已定位 '+active.length+' 張牌、'+shown.length+' 張翻牌，無法確認進度或剩餘狼數。');return}
let good=new Set(shown.filter(p=>!p.wolf)),bad=new Set(known),notes=[],skipped=[]
let eq=null,knights=new Set(),extra=[],corner=null,conditional=null
for(let p of active){
p.role=dailyRole(src,p)
let colors=[]
for(let u=10;u<99;u+=3)for(let v=13;v<53;v+=3){let t=((p.y+v)*707+p.x+u)*4;colors.push(src.data[t]-src.data[t+1])}
let mid=colors.sort((a,b)=>a-b)[Math.floor(colors.length/2)]
p.sex=mid>13?-1:mid< -9?1:0}
for(let p of shown){
if(j!==job)return
let reads=[]
$('status').textContent='每日挑戰 ｜ '+progress+'　讀取 '+p.name+' 證詞…'
let line='',rule='',matches=[]
for(let [f,t] of [[3,165],[2,145],[4,180],[3,115],[2,210]]){
let v=await read([p.x+4,p.y+70,101,56],f,t)
if(!line)line=v
v=v.replace(/狠和?人/g,'狼人').replace(/[，。,.、]/g,'')
reads.push(v)
if(p.wolf){
if(/有1匹[狼狠]混進了守衛的隊伍/.test(v)){
let guards=active.filter(t=>t.role==='守衛')
if(guards.length>=2){conditional={speaker:p,guards};line=v;rule='紅牌證詞，另行驗算';break}}
continue}
let gap=v.match(/第([1-7])行和([A-F]).的每對[空室].中間都有([1-6])\]?匹[狼狠]/)
if(gap){
let r=+gap[1]-1,c='ABCDEF'.indexOf(gap[2]),groups=[]
for(let seq of [cells.filter(t=>Math.floor(t.i/6)===r),cells.filter(t=>t.i%6===c)]){
let holes=seq.filter(t=>t.empty)
if(holes.length===2)groups.push(seq.filter(t=>t.i>holes[0].i&&t.i<holes[1].i))}
if(groups.length===2&&groups.every(g=>g.length>=+gap[3])){
for(let g of groups)extra.push([+gap[3],t=>+g.includes(t)])
rule=groups.map(g=>g.map(t=>t.name).join('、')).join(' 和 ')+' 各有 '+gap[3]+' 狼';line=v;break}}
let gender=v.match(/^([A-F])\1?列中男狼人和女狼人.{0,3}數.相同/)
if(gender){
let group=active.filter(t=>t.name[0]===gender[1]&&!good.has(t))
if(group.every(t=>t.sex)){
extra.push([0,t=>group.includes(t)?t.sex:0]);rule=gender[1]+' 欄男狼與女狼同數';line=v;break}}
let edge=v.match(/有([1-4])個角落的人是狼人.{1,6}有([0-3])個好人/)
if(edge&&!corner){corner=[+edge[1],+edge[2]];rule=edge[1]+' 個角落是狼，每隻狼周圍（含斜角）有 '+edge[2]+' 名好人';line=v;break}
if(/我什麼都不知道/.test(v)){rule='沒有額外線索';line=v;break}
let left=v.match(/每個位於空格([左右])邊的都是好人/)
if(left){
let d=left[1]==='左'?-1:1
matches=cells.filter(t=>t.empty&&t.i%6+d>=0&&t.i%6+d<6).map(t=>cells[t.i+d])
rule='空格'+left[1]+'側相鄰座位都是好人';line=v;break}
if(/囚徒他不是[狼獨]人/.test(v)){
let prisoners=active.filter(t=>t.role==='囚徒')
if(prisoners.length===1){matches=prisoners;rule=prisoners.length?'唯一囚徒是好人':'囚徒位置未確認，未加入條件';line=v;break}}
if(/所有的獵人都是好人/.test(v)){
let hunters=active.filter(t=>t.role==='獵人')
if(hunters.length){matches=hunters;rule='獵人都是好人';line=v;break}}
if(/有1匹[狼狠][混泥濕]進了騎士隊伍中/.test(v)||reads.some(t=>/有1匹[狼狠][混泥濕]進了/.test(t))&&reads.some(t=>/進了騎士隊[全伍]中/.test(t))){
let riders=active.filter(t=>t.role==='騎士')
if(riders.length>=2){knights=new Set(riders);rule=riders.map(t=>t.name).join('、')+' 中有 1 狼';line=v;break}}
let e=v.match(/列中的狼人數量等於([A-F])和([A-F])[行列]的.和/)
if(e){
let cols=[p.i%6,'ABCDEF'.indexOf(e[1]),'ABCDEF'.indexOf(e[2])]
if(new Set(cols).size===3&&!eq){eq=cols;rule='本欄狼數等於 '+e[1]+'、'+e[2]+' 兩欄合計';line=v;break}}
if(/狼[人入]不在最/.test(v)&&/頂部或[者著]?底部/.test(v)&&!v.includes('橫行')){
matches=[cells[p.i%6],cells[36+p.i%6]];rule='同欄最上與最下方不是狼';line=v;break}
if(/狼[人入]不在最/.test(v)&&/左[邊边]或[者著]?最右./.test(v)&&!v.includes('豎列')){
let a=p.i-p.i%6;matches=[cells[a],cells[a+5]];rule='同排最左與最右方不是狼';line=v;break}
}
if(!rule)skipped.push(p.name)
if(matches.length)rule+=' '+matches.filter(t=>!t.empty).map(t=>t.name).join('、')
for(let m of matches)if(!m.empty)good.add(m)
notes.push(p.name+' ｜ '+(rule||'略過')+' ｜ 原始辨識：'+(line||'無法讀取'))}
if(j!==job)return
let free=active.filter(p=>!good.has(p)&&!bad.has(p))
if(k>free.length||known.some(p=>good.has(p))){processing77('每日挑戰 ｜ 線索互相矛盾，暫停推薦。');return}
let solveDaily=constraints=>countDaily(free,bad,k,eq,knights,constraints,corner,active)
let {total,hits}=solveDaily(extra),branches=[]
if(conditional){
let {guards,speaker}=conditional
let alt=solveDaily([...extra,[1,t=>+guards.includes(t)]])
for(let truth of [true,false]){
let size=truth?alt.total:total-alt.total
let wolves=[],safe=[]
if(size)for(let t of free){
let h=truth?alt.hits.get(t):hits.get(t)-alt.hits.get(t)
if(h===size)wolves.push(t.name);if(!h)safe.push(t.name)}
branches.push((truth?'若為真':'若為假')+'（'+size+' 組）'+(size?'　狼 '+(wolves.join('、')||'未定')+'　好人 '+(safe.join('、')||'未定'):'不符合其他條件'))}}
if(!total){processing77('每日挑戰 ｜ 證詞與狼數矛盾，暫停推薦。');return}
for(let [p,h] of hits){if(h===total)bad.add(p);if(!h)good.add(p)}
let ws=active.filter(p=>bad.has(p)&&!p.open),gs=active.filter(p=>good.has(p)&&!p.open)
let names=arr=>arr.map(p=>p.name).join('、')||'無'
let box=$('decision'),add=(tag,t,c='')=>{let a=document.createElement(tag);a.className=c;a.textContent=t;box.append(a);return a}
box.replaceChildren()
$('status').textContent='每日挑戰　'+progress+'　剩 '+k+' 狼　'+(42-active.length)+' 空格'
let first=ws[0]||gs[0]
add('h2',first?'點 '+first.name+'　'+(ws.length?'狼人':'好人'):shown.length===active.length?'全部翻牌完成':'還沒有可確定的新座位',first?(ws.length?'wolfText':'safeText'):'')
add('div','新找到的狼人　'+names(ws),'wolfText')
add('div','新找到的好人　'+names(gs),'safeText')
if(knights.size)add('p','騎士 '+[...knights].map(t=>t.name).join('、')+' 中有 1 狼。')
if(corner)add('p','角落周圍按相鄰八格計算，空格不計入人數。')
if(conditional){
add('p',conditional.speaker.name+' 是狼，守衛證詞真假未定。以下分開試算，未列為確定身分。','warn77')
for(let t of branches)add('p',t)}
let grid=add('section','','dailyGrid')
for(let p of cells){
let el=document.createElement('div'),state=p.empty?'空位':bad.has(p)?'狼人':good.has(p)?'好人':'待查'
el.className=p.empty?'hole':bad.has(p)?'wolfText':good.has(p)?'safeText':''
el.textContent=p.empty?'／':p.name+(p.open?'◆':'')
let sub=document.createElement('small');sub.textContent=state;el.append(sub);grid.append(el)}
add('p','◆ 已翻牌　／ 空位　｜　依已辨識的職業與證詞推算，未確定的座位保留待查。')
for(let line of notes){let el=document.createElement('p');el.textContent=line;$('notes77').append(el)}
if(skipped.length)log34('PARTIAL');if(skipped.length)add('p','未能可靠讀取，已略過 '+skipped.join('、')+'。','warn77')
add('p','符合條件的組合有 '+total.toLocaleString('en-US')+' 種。')
add('p','已辨識 '+shown.length+' 張身分、'+(notes.length-skipped.length)+' 條證詞'+(conditional?'（含 1 條另行試算）':'')+'。下一張截圖會重新計算。')
}

async function readBoard(engine,src,b,j){
let read=async(rect,factor,t=165)=>{if(j!==job)throw Error('cancel');let r=await engine.recognize(imagePart(src,rect,factor,t),{tessedit_pageseg_mode:'6'});return r.data.text.replace(/\s/g,'')}
let expected=b.panels.length,bins=[]
for(let y of [159,160,185,186,187,188]){
let last=226
for(let x=227;x<=480;x++){
let p=(y*707+x)*4
if(src.data[p]>=180&&src.data[p+1]>110&&src.data[p+2]<145)last=x}
bins.push(Math.round((last-226)*24/254))}
let barOK=expected>0&&bins.filter(i=>i===expected).length>=3
const valid=v=>/^\d{1,2}\/24$/.test(v)&&parseInt(v)===expected
let progress=await read([298,151,112,40],2,215)
if(!valid(progress)&&!barOK){
for(let [factor,light] of [[2,135],[3,210],[4,215],[2,210]]){
progress=await read([298,151,112,40],factor,light)
if(valid(progress))break}}
if(!valid(progress)&&barOK)progress=expected+'/24'
if(!valid(progress)){if(j===job)processing77('進度和實際翻牌數不一致。無法確定結果，請重選遊戲原圖。');return true}
let k=await read([85,147,60,54],3),k2=await read([85,147,60,54],2)
if(k!==k2||!/^\d+$/.test(k)){k=await read([85,147,60,54],4,200);k2=await read([85,147,60,54],4,215)}
let remaining=k,red=b.panels.filter(p=>p.red).length,matching=parseInt(progress)===b.panels.length
let known=matching&&k===k2&&/^\d+$/.test(k)&&+k+red<=24
k=+k+red
if(j!==job)return true
$('status').textContent='4 欄 × 6 排 ｜ '+progress+' ｜ '+(known?k+' 狼':'請手動核對狼數')+'。正在讀取證詞…'
let lines=[]
for(let p of b.panels){
if(j!==job)return true
$('status').textContent='自動分析中　'+(lines.length+1)+' / '+b.panels.length+' 張翻牌'
if(p.red){lines.push({i:p.i,a:'紅色翻牌',z:'紅色翻牌',text:'狼人（紅牌，請核對）',red:true});continue}
let small=p.rect[2]<120
let a=await read(p.rect,small?2:3,small?110:165),z=await read(p.rect,2,small?135:165)
if(/^某個/.test(a)||/^某個/.test(z)){let third=await read(p.rect,2,165);if(/^某個橫行中沒有狼人$/.test(third))a=third}
let text=cleanReading(a),other=cleanReading(z)
if(/在好人的[上下左右]方$/.test(a)||/在好人的[上下左右]方$/.test(z)){
let third=await read(p.rect,3,135)
let phrase=[a,z,third].find(v=>/^狼人(魔術師|巫師|僕從|村民)在好人的[上下左右]方$/.test(v))
if(phrase&&[a,z,third].filter(v=>v.slice(2)===phrase.slice(2)).length>=2)text=phrase
}
if(/^[A-D]列中的狼人位於[奇偶]數橫行$/.test(other))text=other
if(/^我所在.列中有/.test(a)&&/^我所在.列中有/.test(z)){
let extra=await read(p.rect,2,165)
let a1=a.match(/^我所在.列中有(\d+)個.人$/),z1=other.match(/^我所在.列中有(\d+)個狼人$/)
if(a1&&z1&&a1[1]===z1[1]&&extra.startsWith('我所在豎列中有'+a1[1]))text='我所在豎列中有'+a1[1]+'個狼人'
}
if(/^我所在.列中有/.test(a)&&!/^我所在豎列中有/.test(text)){
let trial=cleanReading(await read(p.rect,3,105)),count=trial.match(/^我所在豎列中有(\d+)個狼人$/)
if(count&&[a,z].every(v=>v.match(/列中有(\d+)/)?.[1]===count[1]))text=trial
}
if((a+z).includes('我最近的')&&!/^離我最近的(僕從|巫師|村民|魔術師)是好人$/.test(text)){
let trial=await read(p.rect,2,120)
if(/^離我最近的(僕從|巫師|村民|魔術師)是好人$/.test(trial)&&[a,z].some(v=>v.endsWith(trial.slice(1))))text=trial
}
const validRole=v=>/^(巫師|僕從|魔術師|村民)絕對不是狼(?:人)?$/.test(v)
if(validRole(other)&&!validRole(text))text=other
if(!text||other.includes('沒有狼人')&&!text.includes('沒有狼人'))text=other
lines.push({i:p.i,a,z,text})}
if(j!==job)return true
if(!known){processing77('進度與翻牌不符或總狼數不明，無法安全推理。請使用未裁切的直式原圖。');return true}
useImage(src,b,lines,k,progress,red)
return true}
const $=id=>document.getElementById(id),range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a),num=id=>+$ (id).value
function opts(id,a,b,x){$(id).innerHTML=range(a,b).map(i=>'<option>'+i+'</option>').join('');$(id).value=x}
function button(parent,label,fn,cls=''){let b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls;parent.append(b);return b}
function tab(i){document.querySelectorAll('main').forEach((m,j)=>m.hidden=i!==j);document.querySelectorAll('nav button').forEach((b,j)=>b.className=i===j?'on':'');scrollTo(0,0)}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>tab(i))
const fresh=()=>({n:24,cols:4,k:8,ids:{},clues:[]})
let s=fresh(),history77=[],seat=1
try{s=JSON.parse(localStorage.wolf77v3)||s}catch{}
function save(){history77.push(JSON.stringify(s));if(history77.length>60)history77.shift()}
function solve({n,k,ids,clues}){
if(!clues.length){
let hits=Array(n+1).fill(0),left=k-Object.values(ids).filter(x=>x===1).length,free=n-Object.keys(ids).length
function choose(a,b){if(b<0||b>a)return 0;let v=1;for(let i=1;i<=b;i++)v=v*(a-i+1)/i;return Math.round(v)}
let total=choose(free,left)
if(!total||total>8){for(let i=1;i<=n;i++)hits[i]=ids[i]===1?total:ids[i]===-1?0:choose(free-1,left-1);return {total,hits,examples:[]}}}
let total=0,hits=Array(n+1).fill(0),yes=0,no=0,examples=[]
for(let i in ids)if(ids[i]===1)yes|=1<<i;else no|=1<<i
for(let {t,r,o,c} of clues)if(r!==2&&o===0&&[0,t.length].includes(c)&&(!r||t.length===1)){
let wolf=r?c===0:c>0;for(let i of t)if(wolf)yes|=1<<i;else no|=1<<i}
let tests=clues.map(({a,r,t,o,c,rows})=>{
if(o===6){let masks=rows.map(row=>row.reduce((m,i)=>m|1<<i,0));return bits=>masks.some(mask=>(bits&mask)===0)!==(r===1||r===2&&!!(bits&1<<a))}
let mask=t.reduce((m,i)=>m|1<<i,0);return bits=>{
let z=bits&mask,x=0;while(z){x++;z&=z-1}
let ok=[x===c,x>=c,x<=c,x!==c,x===0||x===t.length,x===1][o]
return (r===1||r===2&&(bits&(1<<a)))?!ok:ok}})
function visit(i,left,bits){
if(left<0||left>n-i+1)return
if(i>n){if(!tests.every(f=>f(bits)))return
total++;let e=[];for(let j=1;j<=n;j++)if(bits&1<<j){hits[j]++;if(total<=8)e.push(j)}
if(total<=8)examples.push(addresses(e));return}
if(!(yes&1<<i))visit(i+1,left,bits)
if(!(no&1<<i))visit(i+1,left-1,bits|1<<i)}
visit(1,k,0);return {hits,total,examples}}
function render(){
try{localStorage.wolf77v3=JSON.stringify(s)}catch{}
seat=Math.min(seat,s.n)
opts('n',2,24,s.n);opts('cols',1,s.n,s.cols);opts('k',0,s.n,s.k);opts('speaker',1,s.n,seat);for(let i=1;i<=s.n;i++){let option=$('speaker').options[i-1];option.value=i;option.text=addr(i)}
let {hits,total,examples}=solve(s),grid=$('grid'),wolves=[],good=[],next=0
grid.innerHTML='';grid.style.gridTemplateColumns='repeat('+Math.min(s.cols,6)+',1fr)'
if(s.cols>6){grid.style.gridTemplateColumns='repeat('+s.cols+', minmax(45px,1fr))';grid.style.overflowX='auto';grid.style.padding='5px'}else {grid.style.overflow='visible';grid.style.padding='0'}
for(let i=1;i<=s.n;i++){
let blank=!s.clues.length&&!Object.keys(s.ids).length;let h=hits[i],state=total?(h===total?1:h===0?-1:0):s.ids[i]||0
if(state===1)wolves.push(i);else if(state===-1)good.push(i);else if(!next||Math.abs(h-total/2)<Math.abs(hits[next]-total/2))next=i
let b=button(grid,'',()=>{discard();seat=i;render()},'cell '+(state===1?'w':state?'g':'')+(seat===i?' chosen':''))
b.innerHTML=addr(i)+(s.ids[i]?'◆':'')+'<span>'+(state===1?'狼人':state?'好人':!total||blank?'待查':Math.max(1,Math.min(99,Math.round(h/total*100)))+'%')+'</span>'}
$('identity').innerHTML='<b>'+addr(seat)+' 號</b>'
;['未知','狼人','好人'].forEach((v,i)=>button($('identity'),v,()=>{save();if(i)s.ids[seat]=i===1?1:-1;else delete s.ids[seat];render()}))
$('result').innerHTML=total?'<b>'+(total===1?'唯一解':'符合條件的組合有 '+total+' 種')+'</b><br>確定狼人　'+(addresses(wolves)||'無')+'<br>確定好人　'+(addresses(good)||'無')+(next?'<p>黃色數字為符合條件的組合中，該座位是狼的比例。</p>':'')+(total>1&&total<=8?'<p>可能的狼群<br>'+examples.join('<br>')+'</p>':''):'線索互相矛盾，請核對狼數、已知身分及證詞真假。'
updateTop(total,wolves,good,hits);let proof=$('proof');proof.innerHTML=''
if(total){for(let i of [...wolves,...good]){let row=document.createElement('p');row.textContent=addr(i)+' 號'+(s.ids[i]?'（已標記）':'')+' ｜ '+hits[i]+' 組為狼，'+(total-hits[i])+' 組為好人';proof.append(row)}
if(!proof.childElementCount)proof.textContent='目前沒有能確定的座位。'}
else proof.textContent='目前無解，請先移除可疑線索。'
$('log').innerHTML=s.clues.length?'':'<p>尚未加入證詞</p>'
s.clues.forEach(({a,r,t,o,c},i)=>{let row=document.createElement('div');row.className='row between line';let el=document.createElement('div');el.textContent=addr(a)+' 號・'+$('rule').options[r].text+' ｜ '+(o===6?'至少一橫行沒有狼人':t.map(addr).join('、')+' 號 '+$('op').options[o].text+(o<4?c:''));row.append(el);button(row,'移除',()=>{save();s.clues.splice(i,1);render()},'sub');$('log').append(row)})
$('undo').disabled=!history77.length}
$('speaker').onchange=()=>{discard();seat=num('speaker');render()}
$('undo').onclick=()=>{discard();s=JSON.parse(history77.pop());render()}
for(let id of ['n','cols','k'])$(id).onchange=()=>{let v=num(id);if(id!=='k'&&s.clues.length&&!confirm('調整版面將清除位置證詞，繼續嗎？'))return render()
discard();save();s[id]=v;if(id!=='k'){s.clues=[];$('targets').value=''}s.k=Math.min(s.n,s.k);s.cols=Math.min(s.n,s.cols);for(let i in s.ids)if(i>s.n)delete s.ids[i];render()}
opts('count',0,24,1)
$('op').onchange=()=>$('count').disabled=$('op').selectedIndex>3
function group(key){
let x=(seat-1)%s.cols,y=Math.floor((seat-1)/s.cols)
return range(1,s.n).filter(i=>{let dx=(i-1)%s.cols-x,dy=Math.floor((i-1)/s.cols)-y
return {角落:s.n%s.cols===0&&[1,s.cols,s.n-s.cols+1,s.n].includes(i),左:dx===-1&&!dy,右:dx===1&&!dy,上:dy===-1&&!dx,下:dy===1&&!dx,左上:dx===-1&&dy===-1,右上:dx===1&&dy===-1,左下:dx===-1&&dy===1,右下:dx===1&&dy===1,四鄰:Math.abs(dx)+Math.abs(dy)===1,八鄰:Math.max(Math.abs(dx),Math.abs(dy))===1,整排:!dy,整列:!dx,本人:i===seat}[key]})}
function interpret(v){
let line=v.normalize('NFKC').replace(/\s/g,'').replace(/[。.]$/,'')
let relative=line.match(/^狼人(魔術師|巫師|僕從|村民)在好人的([上下左右])方$/)
if(relative&&$('rule').selectedIndex===0){
let people=$('roles').value.trim().split(/[,、，\s]+/).map(addressNumber)
if(!people.length||people.some(i=>!Number.isInteger(i)||i<1||i>s.n)||new Set(people).size!==people.length)return null
let restrictions=[{a:seat,r:0,t:people,o:1,c:1}]
for(let i of people){
let step={下:-s.cols,上:s.cols,左:1,右:-1}[relative[2]],other=i+step
let outside=other<1||other>s.n||(/[左右]/.test(relative[2])&&Math.floor((i-1)/s.cols)!==Math.floor((other-1)/s.cols))
restrictions.push(outside?{a:seat,r:0,t:[i],o:0,c:0}:{a:seat,r:0,t:[i,other],o:2,c:1})
}
return restrictions
}
let colCount=line.match(/^我所在[豎竪]列中有(\d+)(?:個|匹|名|隻)?狼人$/)
if(colCount){let t=group('整列');return +colCount[1]<=t.length?[{a:seat,r:$('rule').selectedIndex,t,o:0,c:+colCount[1]}]:null}
let parity=line.match(/^([A-D])列中的狼人位於([奇偶])數橫行$/)
if(parity&&s.cols===4&&$('rule').selectedIndex===0){
let col=range(1,s.n).filter(i=>addr(i)[0]===parity[1]),odd=parity[2]==='奇'?1:0
let exclude=col.filter(i=>Math.ceil(i/4)%2!==odd),possible=col.filter(i=>Math.ceil(i/4)%2===odd)
if(!exclude.length||!possible.length)return null
return [{a:seat,r:0,t:exclude,o:0,c:0},{a:seat,r:0,t:possible,o:1,c:1}]}

if(/^某個橫行中沒有狼人[。.]?$/.test(v.replace(/\s/g,''))){
let rows=range(0,Math.ceil(s.n/s.cols)-1).map(y=>range(1+y*s.cols,Math.min(s.n,(y+1)*s.cols)))
return [{a:seat,r:$('rule').selectedIndex,t:[],o:6,c:0,rows}]}
let ref=v.normalize('NFKC').replace(/\s/g,'')
let common=/^.{1,14}共同鄰居都是好人$/.test(ref),column=ref.match(/^此[豎竪]列有(\d+)匹狼,但不是.+$/),nearest=ref.match(/^離我最近的(僕從|魔術師|村民|巫師)是好人$/)
if(common||column||nearest){
let arr=$('roles').value.trim().split(/[,、，\s]+/).map(addressNumber)
if(!arr.length||arr.some(i=>!Number.isInteger(i)||i<1||i>s.n)||new Set(arr).size!==arr.length)return null
let d=(a,b)=>Math.max(Math.abs((a-1)%s.cols-(b-1)%s.cols),Math.abs(Math.floor((a-1)/s.cols)-Math.floor((b-1)/s.cols)))
let clue=(t,c)=>({a:seat,r:$('rule').selectedIndex,t,o:0,c})
if(common){if(arr.length!==2)return null;let t=range(1,s.n).filter(i=>arr.every(a=>d(a,i)===1));return t.length?[clue(t,0)]:null}
if(column){let t=group('整列');if($('rule').selectedIndex!==0||arr.length!==1||!t.includes(arr[0])||+column[1]>=t.length)return null;return [clue(t,+column[1]),clue(arr,0)]}
if(nearest){let candidates=arr.filter(i=>i!==seat),m=Math.min(...candidates.map(i=>d(seat,i))),t=candidates.filter(i=>d(seat,i)===m);return t.length===1?[clue(t,0)]:null}
}
let parts=v.normalize('NFKC').replace(/[ \t　]/g,'').replace(/号/g,'號').replace(/\n+/g,'。').replace(/[。！!]$/,'').split(/[,;。！!]/)
if(parts.length>1&&$('rule').selectedIndex!==0)return null
let out=[],ruleValue=$('rule').selectedIndex
for(let p of parts){
let row=p.match(/^第([1-6])行中唯一的好人在([A-D])或([A-D])列$/)
if(row&&s.cols===4&&+row[1]*4<=s.n&&row[2]!==row[3]&&ruleValue===0){
let rowids=range(+row[1]*4-3,+row[1]*4),pair=[addressNumber(row[2]+row[1]),addressNumber(row[3]+row[1])]
out.push({a:seat,r:0,t:pair,o:0,c:1},{a:seat,r:0,t:rowids.filter(x=>!pair.includes(x)),o:0,c:2});continue}
let role=p.match(/^(巫師|魔術師|村民|僕從)(?:絕對)?不是狼(?:人)?$/),mask=p.match(/^有([0-9]+|一|兩|二)匹狼偽裝成了?(巫師|魔術師|村民|僕從)$/)
if(role||mask){
let t=$('roles').value.trim().split(/[,、，\s]+/).map(addressNumber),c=role?0:({'一':1,'兩':2,'二':2}[mask[1]]??Number(mask[1]))
if(!t.length||t.some(i=>!Number.isInteger(i)||i<1||i>s.n)||new Set(t).size!==t.length||c>t.length)return null
out.push({a:seat,r:ruleValue,t,o:0,c});continue}
if(s.cols===4)p=p.replace(/([A-D][1-6])號?/gi,(_,a)=>addressNumber(a)+'號')
if(/^(?:四個|四處|四|所有)?角落(?:裡|中|內)?(?:都)?沒有狼人(?:的蹤跡)?$/.test(p)){
if(s.n%s.cols||s.n<=s.cols||s.cols<2)return null
out.push({a:seat,r:$('rule').selectedIndex,t:group('角落'),o:0,c:0});continue}
let m=p.match(/^((?:\d+號)(?:[與和、及]\d+號)*|我(?:的)?(?:左上|右上|左下|右下|[左右上下])(?:邊|側|方)?(?:的人)?|(?:我(?:的)?)?(?:周圍|四周|周遭|八鄰|四鄰|這一?[排列]))(?:之中|當中|中)?(.+)$/)
if(!m)return null
let [,subject,pred]=m,t=subject.includes('號')?subject.match(/\d+/g).map(Number):group(subject.match(/左上|右上|左下|右下|[左右上下]|四鄰/)?.[0]||(subject.endsWith('排')?'整排':subject.endsWith('列')?'整列':'八鄰'))
if(!t.length||new Set(t).size!==t.length||t.some(i=>i<1||i>s.n))return null
let o=0,c=0,q=pred.match(/^(至少有?|最多有?|至多有?|只有|恰好有?|有)(\d+|[零一二兩三四五六七八九十])(?:個|名|隻|位|匹)?(?:是)?(狼人|好人)$/)
if(q){
c=/^\d+$/.test(q[2])?Number(q[2]):'零一二三四五六七八九十'.indexOf(q[2].replace('兩','二'))
o=q[1].startsWith('至少')?1:/最多|至多/.test(q[1])?2:0
if(q[3]==='好人'){c=t.length-c;o=[0,2,1][o]}
}else if(/^(?:是|為)?(?:相同|同一?|不同)陣營$/.test(pred)&&t.length===2)o=pred.includes('不同')?5:4
else if(/^(沒有狼人|都是好人|都不是狼人)$/.test(pred))c=0
else if(/^(都是狼人|都不是好人|沒有好人)$/.test(pred))c=t.length
else if(t.length===1&&/^(是好人|不是狼人|是狼人|不是好人)$/.test(pred))c=['是狼人','不是好人'].includes(pred)?1:0
else return null
if(c<0||c>t.length)return null
out.push({a:seat,r:$('rule').selectedIndex,t,o,c})
}
return out}
let batch=[],sourceText=''
function discard(){batch=[];sourceText='';$('targets').value='';$('hint').textContent='';$('add').textContent='加入證詞並推理';for(let id of ['targets','op'])$(id).disabled=false;$('op').onchange();$('quick').hidden=false}
function parse(){
let raw=$('raw'),v=raw.value.slice(raw.selectionStart,raw.selectionEnd)||raw.value
discard()
let normalized=v.replace(/狠人/g,'狼人').replace(/同陣[意嘗算]/g,'同陣營')
let list=interpret(normalized)
if(!list&&/共同鄰居|此[豎竪]列/.test(v)){$('hint').textContent=v.includes('共同鄰居')?'請核對原圖，填兩個人名對應的座位。預設含斜角。':'請填入被排除的人物座位，並核對發言人及整列狼數。';return}
if(!list&&/巫師|魔術師|村民|僕從/.test(v)){$('hint').textContent='請在上方填入該職業所有座位，再按解析文字。';return}
if(!list&&v==='美得可以下飯了'){$('hint').textContent='這段話沒有可量化的身分線索。';return}
if(!list){$('hint').textContent='無法完整解析。請選取單句再試，或手動填寫。多句僅適用於各句確定為真。';return}
sourceText=v
if(list[0].o===6){batch=list;$('quick').hidden=true;for(let id of ['targets','op','count'])$(id).disabled=true;$('targets').value='所有橫行（逐排檢查）';$('hint').textContent='至少有一排全是好人。沒有指定是哪一排。';$('add').textContent='確認加入橫行證詞';return}
let {t,o,c}=list[0];$('targets').value=t.map(addr).join(',');$('op').selectedIndex=o;$('op').onchange();$('count').value=c
if(list.length>1){batch=list;$('quick').hidden=true;for(let id of ['targets','op','count'])$(id).disabled=true;$('add').textContent='確認加入 '+batch.length+' 條證詞'}
$('hint').textContent=(normalized!==v?'⚠ 疑似錯字，請對照原圖。':'')+'請核對 '+addr(seat)+' 號的證詞 ｜ '+list.map(x=>x.t.map(addr).join('、')+' 號 '+$('op').options[x.o].text+(x.o<4?x.c:'')).join(' ／ ')}
$('parse').onclick=parse
$('roles').oninput=discard;$('raw').oninput=()=>{discard();$('roles').value=''}
$('rule').onchange=()=>{if(sourceText)discard()}
for(let id of ['targets','count','op'])$(id).addEventListener('input',()=>{sourceText='';$('hint').textContent='手動設定，請核對人數與座號。'})
for(let key of '左 右 上 下 左上 右上 左下 右下 角落 四鄰 八鄰 整排 整列 本人'.split(' '))button($('quick'),key,()=>{discard();$('targets').value=group(key).map(addr).join(',');$('error').textContent=$('targets').value?'':'該方向沒有座位'})
$('add').onclick=()=>{
let t=$('targets').value.trim().normalize('NFKC').split(/[,、，\s]+/).map(addressNumber),r=$('rule').selectedIndex,o=$('op').selectedIndex,c=num('count')
if(batch[0]?.o!==6&&(t.some(i=>!Number.isInteger(i)||i<1||i>s.n)||new Set(t).size!==t.length||o===5&&t.length!==2||o<4&&c>t.length||o===4&&t.length<2)){$('error').textContent='請核對座號與數量。同陣營至少兩人，不同陣營限兩人。';return}
save();s.clues.push(...(batch.length?batch:[{a:seat,r,t,o,c}]));discard();$('error').textContent='';render();$('result').scrollIntoView({block:'nearest'})}
let img=null,worker,job=0,cv=$('cv'),ctx=cv.getContext('2d'),start
function draw(){ctx.drawImage(img,0,0,cv.width,cv.height)}
async function recognize(x,y,w,h){
discard();let j=++job;$('found').replaceChildren();$('status').textContent='正在辨識…';$('raw').value='';$('targets').value=''
let tmp=document.createElement('canvas'),scale=Math.min(1,2400/Math.max(w,h));tmp.width=w*scale;tmp.height=h*scale;tmp.getContext('2d').drawImage(cv,x,y,w,h,0,0,tmp.width,tmp.height)
try{
worker??=Tesseract.createWorker('chi_tra',1,{workerPath:new URL('worker.min.js',location.href).href,corePath:new URL('tesseract-core-lstm.wasm.js',location.href).href,langPath:new URL('.',location.href).href.slice(0,-1),cacheMethod:'none',gzip:false,workerBlobURL:false})
let timer;let engine=await Promise.race([worker,new Promise((_,reject)=>timer=setTimeout(reject,45000))]);clearTimeout(timer);if(j!==job)return;
if(x===0&&y===0&&w===cv.width&&h===cv.height){let reader=document.createElement('canvas')
$('status').textContent='正在定位進度條與牌框…'
reader.width=707;reader.height=1536
let rc=reader.getContext('2d'),src,b,daily
let frames=Math.abs(w/h-707/1536)<=.017?[[0,0,w,h]]:[]
for(let pass=0;pass<2;pass++){
if(pass)frames=frame34(cv)
for(let rect of frames){
rc.clearRect(0,0,707,1536);rc.drawImage(cv,...rect,0,0,707,1536)
src=rc.getImageData(0,0,707,1536);b=scanBoard(src);daily=dailyCells(src)
if(!daily&&!regularAligned(src,b)){
let aligned=alignCards(src,reader)
if(aligned){src=aligned;daily=dailyCells(src);b=scanBoard(src)}}
if(daily||b?.found===24)break}
if(daily||b?.found===24)break}
if(daily){await daily77(engine,src,daily,j);return}
if(b?.found===24)reportCells=24;else reportCells=b?.found||0;
if(b&&b.found===24&&await Promise.race([readBoard(engine,src,b,j),new Promise((_,reject)=>timer=setTimeout(reject,90000))])){clearTimeout(timer);return}clearTimeout(timer);if(j===job){await visible34(engine,tmp,j);if(j===job)log34('FRAME')}return}
let {data}=await Promise.race([engine.recognize(tmp),new Promise((_,reject)=>timer=setTimeout(reject,60000))]);clearTimeout(timer);if(j!==job)return
$('raw').value=data.text.trim();$('status').textContent=data.text.trim()?'已讀取文字，請至證詞推理核對。':'未讀到文字，請框選一句或手動填寫。';parse()
}catch{if(j!==job)return;worker=null;if(j===job){job++;processing77('辨識未完成，請檢查網路或重新選圖。')}}}
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;reportCode='';reportCells=0;if(!pending.length)feedback34('');$('remove').click();processing77('正在載入圖片…');let upload=++job;e.target.value='';let im=new Image();im.src=URL.createObjectURL(f);try{await im.decode();if(upload!==job)return;img=im;let scale=Math.min(1,3000/Math.max(img.width,img.height));cv.width=img.width*scale;cv.height=img.height*scale;cv.style.width='min(100%, '+(50*cv.width/cv.height)+'vh)';$('scan').hidden=false;$('all').click()}catch{if(upload!==job)return;log34('DECODE');$('status').textContent='圖片無法開啟，請改用 PNG 或 JPEG。'}finally{URL.revokeObjectURL(im.src)}}
$('all').onclick=()=>{processing77('正在開始辨識…');draw();recognize(0,0,cv.width,cv.height)}
function point(e){let b=cv.getBoundingClientRect();return [Math.min(cv.width,Math.max(0,(e.clientX-b.left)*cv.width/b.width)),Math.min(cv.height,Math.max(0,(e.clientY-b.top)*cv.height/b.height))]}
cv.onpointerdown=e=>{start=point(e);cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{if(!start)return;draw();let [x,y]=point(e);ctx.strokeStyle='#bb7aff';ctx.lineWidth=6;ctx.strokeRect(...start,x-start[0],y-start[1])}
cv.onpointercancel=()=>{start=null;if(img)draw()};cv.onpointerup=e=>{if(!start)return;let [x,y]=point(e),[a,b]=start;start=null;draw();if(Math.abs(x-a)>12&&Math.abs(y-b)>12)recognize(Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b))}
$('remove').onclick=()=>{if($('tool77').hidden){$('tool77').hidden=false;render()}discard();$('roles').value='';$('reading').textContent='';$('found').replaceChildren();job++;start=null;img=null;cv.width=1;$('scan').hidden=true;$('raw').value=$('targets').value=$('status').textContent=''}
function reset(d){$('tool77').hidden=false;$('notes77').replaceChildren();$('details77').open=false;save();$('remove').click();seat=1;s=d?{n:6,cols:3,k:2,ids:{1:-1,3:-1},clues:[{a:1,r:0,t:[2,3],o:0,c:1},{a:3,r:0,t:[4,5],o:0,c:0}]}:fresh();$('rule').selectedIndex=$('op').selectedIndex=0;$('op').onchange();$('count').value=1;$('error').textContent=$('hint').textContent='';tab(0);render()}
$('demo').onclick=$('try').onclick=()=>reset(true);$('clearAll').onclick=()=>reset(false);render()
const hub='https://wolf77-reports.briny-chime-0625.chatgpt.site',privateMode=location.origin===hub
let reportCells=0,pending=[],busy34=false,reportCode='',handled34=-1
try{pending=JSON.parse(localStorage.getItem('wolf77-pending34')||'[]').filter(v=>v&&v.version==='3.4').slice(-20)}catch{}
function stash34(){try{localStorage.setItem('wolf77-pending34',JSON.stringify(pending))}catch{}}
function feedback34(msg){$('receipt').textContent=msg}
function diagnostic34(code){
return {version:'3.4',width:img?.naturalWidth||0,height:img?.naturalHeight||0,cells:reportCells,code}}
async function send34(){
if(busy34||!pending.length)return
busy34=true
try{
while(pending.length){
let item=pending[0],ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8500)
try{
let response=await fetch(hub+'/report',{method:'POST',credentials:'include',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,headers:{'Content-Type':'text/plain'},body:JSON.stringify(item)})
if(!response.ok||!(await response.json()).accepted)throw Error()
if(pending[0]===item)pending.shift()
stash34()
}finally{clearTimeout(timer)}}
feedback34('私人後台已收到回報。未傳送圖片或證詞。')
}catch{feedback34('尚未送達，待送 '+pending.length+' 筆。連線後會重試。若瀏覽器限制跨站登入，請使用私人版。')}
finally{busy34=false}}
function log34(code,manual=false){
reportCode=code
if(!manual&&handled34===job)return
if(!manual)handled34=job
if(!manual&&!$('autoReport').checked){feedback34('已完成自動重試。可按「回報錯誤」送出診斷。');return}
let d=diagnostic34(code)
if(!pending.some(t=>JSON.stringify(d)===JSON.stringify(t)))pending.push(d)
pending=pending.slice(-20);stash34();feedback34('正在傳送診斷…');send34()}
$('report').onclick=()=>log34(reportCode||'MANUAL',true)
$('autoReport').checked=privateMode
try{if(localStorage.wolf77auto!==undefined)$('autoReport').checked=localStorage.wolf77auto==='1'}catch{}
$('autoReport').onchange=()=>{try{localStorage.wolf77auto=$('autoReport').checked?'1':'0'}catch{}}
$('privateLink').href=privateMode?'/history':hub+'/'
$('privateLink').textContent=privateMode?'私人回報紀錄':'開啟私人版'
if(privateMode)$('state').textContent='私人版'
$('clearQueue').onclick=()=>{pending=[];stash34();feedback34('待送清單已清空。')}
let lastCheck=0
async function check34(manual=false){
if(!manual&&Date.now()-lastCheck<60000)return
lastCheck=Date.now()
try{
let result=await fetch('./index.html?check='+lastCheck,{cache:'no-store'})
if(!result.ok)throw Error()
let version=(await result.text()).match(/app\.js\?v=(\d+)/)?.[1]
if(!version)throw Error()
if(+version>34){let url=new URL('./?v='+version,location.href)
if(!img)location.replace(url)
else{$('refresh34').href=url.href;$('refresh34').hidden=false}}
else if(manual)$('checkMsg').textContent='已是 3.4 版。'
}catch{if(manual)$('checkMsg').textContent='尚未確認新版，請檢查網路。'}}
$('check34').onclick=()=>check34(true)
addEventListener('online',()=>{send34();check34()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){send34();check34()}})
if(pending.length)send34()
check34()

if(!privateMode&&'serviceWorker' in navigator){
async function cacheStatus(){
try{let c=await caches.open('wolf-77-34');if(await c.match('./app.js?v=34'))$('state').textContent='● 已快取'}catch{}}
navigator.serviceWorker.addEventListener('controllerchange',cacheStatus)
navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(cacheStatus).catch(()=>{})
}

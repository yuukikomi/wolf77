function addr(i){return s.cols===4?'ABCD'[(i-1)%4]+(1+Math.floor((i-1)/4)):String(i)}
function addressNumber(i){return s.cols===4&&/^[A-D][1-6]$/i.test(i)?4*(Number(i[1])-1)+1+'ABCD'.indexOf(i[0].toUpperCase()):Number(i)}
function addresses(numbers){return numbers.map(addr).join('、')}
function imagePart(src,rect,factor,t){
let p=cropPixels(src,rect,factor,t),canvas=document.createElement('canvas');canvas.width=p.width;canvas.height=p.height;canvas.getContext('2d').putImageData(new ImageData(p.data,p.width,p.height),0,0);return canvas}
async function readBoard(engine,src,b,j){
let read=async(rect,factor,t=165)=>{if(j!==job)throw Error('cancel');let r=await engine.recognize(imagePart(src,rect,factor,t),{tessedit_pageseg_mode:'6'});return r.data.text.replace(/\s/g,'')}
let progress=await read([298,151,112,40],2,135)
const valid=v=>/^\d{1,2}\/24$/.test(v)&&parseInt(v)<=24
if(!valid(progress))progress=await read([276,151,156,40],4)
if(!valid(progress)||parseInt(progress)!==b.panels.length)progress=await read([298,151,112,40],3,210)
if(!valid(progress)||parseInt(progress)!==b.panels.length)progress=await read([298,151,112,40],2,210)
if(!valid(progress))return false
let k=await read([85,147,60,54],3),k2=await read([85,147,60,54],2)
if(k!==k2||!/^\d+$/.test(k)){k=await read([85,147,60,54],4,200);k2=await read([85,147,60,54],4,215)}
let remaining=k,red=b.panels.filter(p=>p.red).length,matching=parseInt(progress)===b.panels.length
let known=matching&&k===k2&&/^\d+$/.test(k)&&+k+red<=24
k=+k+red
if(j!==job)return true
$('status').textContent='4 欄 × 6 排 ｜ '+progress+' ｜ '+(known?k+' 狼':'請手動核對狼數')+'。正在讀取證詞…'
let lines=[]
for(let p of b.panels){
if(p.red){lines.push({i:p.i,a:'紅色翻牌',z:'紅色翻牌',text:'狼人（紅牌，請核對）',red:true});continue}
let small=p.rect[2]<120
let a=await read(p.rect,small?2:3,small?110:165),z=await read(p.rect,2,small?135:165)
if(/^某個/.test(a)||/^某個/.test(z)){let third=await read(p.rect,2,165);if(/^某個橫行中沒有狼人$/.test(third))a=third}
let text=cleanReading(a),other=cleanReading(z)
if(/^[A-D]列中的狼人位於[奇偶]數橫行$/.test(other))text=other
if(/^我所在.列中有/.test(a)&&/^我所在.列中有/.test(z)){
let extra=await read(p.rect,2,165)
let a1=a.match(/^我所在.列中有(\d+)個.人$/),z1=other.match(/^我所在.列中有(\d+)個狼人$/)
if(a1&&z1&&a1[1]===z1[1]&&extra.startsWith('我所在豎列中有'+a1[1]))text='我所在豎列中有'+a1[1]+'個狼人'
}
const validRole=v=>/^(巫師|僕從|魔術師|村民)絕對不是狼(?:人)?$/.test(v)
if(validRole(other)&&!validRole(text))text=other
if(!text||other.includes('沒有狼人')&&!text.includes('沒有狼人'))text=other
lines.push({i:p.i,a,z,text})}
if(j!==job)return true
$('status').textContent='進度 '+progress+' ｜ 24 人 ｜ '+(known?'剩 '+remaining+' 狼 ＋ 已翻 '+red+' 狼 ＝ 共 '+k+' 狼':'狼數待確認')+' ｜ 偵測到 '+lines.length+' 張翻牌。請核對原圖。'
let box=$('found');box.replaceChildren()
function apply(line){
let change=s.n!==24||s.cols!==4||known&&s.k!==+k
if(change&&(s.clues.length||Object.keys(s.ids).length)&&!confirm('版面或狼數不同，套用會開新局。可按復原返回。'))return false
if(change){save();s={n:24,k:known?+k:Math.min(s.k,24),cols:4,ids:{},clues:[]}}
discard();$('roles').value='';$('reading').textContent='';seat=line?.i||1;render();$('raw').value=line?.text||''
if(line){$('reading').textContent='辨識原文 ｜ '+line.a+(line.z!==line.a?' ／ '+line.z:'')
parse()
if(line.a!==line.z||line.a!==line.text)$('hint').textContent='⚠ 讀法有差異，請人工核對。'+$('hint').textContent}
if(!known)$('status').textContent='狼數未能確認，請手動設定。'
return true}
if(!lines.length)button(box,'套用 24 人版面',()=>apply(null))
for(let line of lines)button(box,'ABCD'[(line.i-1)%4]+(1+Math.floor((line.i-1)/4))+'　'+(line.text||'手動輸入')+(line.a===line.z&&line.text===line.a?'':' ⚠'),()=>apply(line))
if(lines.length&&matching)button(box,'確認翻牌身分（'+red+' 狼、'+(lines.length-red)+' 好人）',()=>{if(!confirm('請核對紅牌狼人為 '+(lines.filter(l=>l.red).map(l=>'ABCD'[(l.i-1)%4]+(1+Math.floor((l.i-1)/4))).join('、')||'無')+'，其餘翻牌全為好人。確認套用嗎？'))return
if(apply(null)){save();for(let l of lines)s.ids[l.i]=l.red?1:-1;render()}})
if(known&&(!s.clues.length&&!Object.keys(s.ids).length||s.n===24&&s.cols===4&&s.k===+k))apply(lines[0])
else $('status').textContent+=' 點選辨識結果套用。'
return true}
const $=id=>document.getElementById(id),range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a),num=id=>+$ (id).value
function opts(id,a,b,x){$(id).innerHTML=range(a,b).map(i=>'<option>'+i+'</option>').join('');$(id).value=x}
function button(parent,label,fn,cls=''){let b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls;parent.append(b);return b}
function tab(i){document.querySelectorAll('main').forEach((m,j)=>m.hidden=i!==j);document.querySelectorAll('nav button').forEach((b,j)=>b.className=i===j?'on':'');scrollTo(0,0)}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>tab(i))
const fresh=()=>({n:24,cols:4,k:8,ids:{},clues:[]})
let s=fresh(),history77=[],seat=1
try{s=JSON.parse(localStorage.wolf77)||s}catch{}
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
try{localStorage.wolf77=JSON.stringify(s)}catch{}
seat=Math.min(seat,s.n)
opts('n',2,24,s.n);opts('cols',1,s.n,s.cols);opts('k',0,s.n,s.k);opts('speaker',1,s.n,seat);for(let i=1;i<=s.n;i++){let option=$('speaker').options[i-1];option.value=i;option.text=addr(i)}
let {hits,total,examples}=solve(s),grid=$('grid'),wolves=[],good=[],next=0
grid.innerHTML='';grid.style.gridTemplateColumns='repeat('+Math.min(s.cols,6)+',1fr)'
if(s.cols>6){grid.style.gridTemplateColumns='repeat('+s.cols+', minmax(45px,1fr))';grid.style.overflowX='auto';grid.style.padding='5px'}else {grid.style.overflow='visible';grid.style.padding='0'}
for(let i=1;i<=s.n;i++){
let h=hits[i],state=total?(h===total?1:h===0?-1:0):s.ids[i]||0
if(state===1)wolves.push(i);else if(state===-1)good.push(i);else if(!next||Math.abs(h-total/2)<Math.abs(hits[next]-total/2))next=i
let b=button(grid,'',()=>{discard();seat=i;render()},'cell '+(state===1?'w':state?'g':'')+(seat===i?' chosen':''))
b.innerHTML=addr(i)+(s.ids[i]?'◆':'')+'<span>'+(state===1?'狼人':state?'好人':!total?'待查':Math.max(1,Math.min(99,Math.round(h/total*100)))+'%')+'</span>'}
$('identity').innerHTML='<b>'+addr(seat)+' 號</b>'
;['未知','狼人','好人'].forEach((v,i)=>button($('identity'),v,()=>{save();if(i)s.ids[seat]=i===1?1:-1;else delete s.ids[seat];render()}))
$('result').innerHTML=total?'<b>'+(total===1?'唯一解':'符合條件的組合有 '+total+' 種')+'</b><br>確定狼人　'+(addresses(wolves)||'無')+'<br>確定好人　'+(addresses(good)||'無')+(next?'<p>建議先查 '+addr(next)+' 號。格內數字為可能組合中的狼人占比。</p>':'')+(total>1&&total<=8?'<p>可能的狼群<br>'+examples.join('<br>')+'</p>':''):'線索互相矛盾，請核對狼數、已知身分及證詞真假。'
let proof=$('proof');proof.innerHTML=''
if(total){for(let i of [...wolves,...good]){let row=document.createElement('p');row.textContent=addr(i)+' 號'+(s.ids[i]?'（手動）':'')+' ｜ '+hits[i]+' 組為狼，'+(total-hits[i])+' 組為好人';proof.append(row)}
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
if(x===0&&y===0&&w===cv.width&&h===cv.height){let src=ctx.getImageData(0,0,w,h),b=scanBoard(src)
if(b&&b.found===24&&await Promise.race([readBoard(engine,src,b,j),new Promise((_,reject)=>timer=setTimeout(reject,90000))])){clearTimeout(timer);return}clearTimeout(timer)}
let {data}=await Promise.race([engine.recognize(tmp),new Promise((_,reject)=>timer=setTimeout(reject,60000))]);clearTimeout(timer);if(j!==job)return
$('raw').value=data.text.trim();$('status').textContent=data.text.trim()?'已讀取文字，請至證詞推理核對。':'未讀到文字，請框選一句或手動填寫。';parse()
}catch{worker=null;if(j===job)job++;if(j===job-1)$('status').textContent='辨識無法啟動，請貼上文字或手動填寫。'}}
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;$('remove').click();let upload=++job;e.target.value='';let im=new Image();im.src=URL.createObjectURL(f);try{await im.decode();if(upload!==job)return;img=im;let scale=Math.min(1,3000/Math.max(img.width,img.height));cv.width=img.width*scale;cv.height=img.height*scale;cv.style.width='min(100%, '+(50*cv.width/cv.height)+'vh)';$('scan').hidden=false;$('all').click()}catch{$('status').textContent='圖片無法開啟，請改用 PNG 或 JPEG。'}finally{URL.revokeObjectURL(im.src)}}
$('all').onclick=()=>{draw();recognize(0,0,cv.width,cv.height)}
function point(e){let b=cv.getBoundingClientRect();return [Math.min(cv.width,Math.max(0,(e.clientX-b.left)*cv.width/b.width)),Math.min(cv.height,Math.max(0,(e.clientY-b.top)*cv.height/b.height))]}
cv.onpointerdown=e=>{start=point(e);cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{if(!start)return;draw();let [x,y]=point(e);ctx.strokeStyle='#bb7aff';ctx.lineWidth=6;ctx.strokeRect(...start,x-start[0],y-start[1])}
cv.onpointercancel=()=>{start=null;if(img)draw()};cv.onpointerup=e=>{if(!start)return;let [x,y]=point(e),[a,b]=start;start=null;draw();if(Math.abs(x-a)>12&&Math.abs(y-b)>12)recognize(Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b))}
$('remove').onclick=()=>{discard();$('roles').value='';$('reading').textContent='';$('found').replaceChildren();job++;start=null;img=null;cv.width=1;$('scan').hidden=true;$('raw').value=$('targets').value=$('status').textContent=''}
function reset(d){save();$('remove').click();seat=1;s=d?{n:6,cols:3,k:2,ids:{1:-1,3:-1},clues:[{a:1,r:0,t:[2,3],o:0,c:1},{a:3,r:0,t:[4,5],o:0,c:0}]}:fresh();$('rule').selectedIndex=$('op').selectedIndex=0;$('op').onchange();$('count').value=1;$('error').textContent=$('hint').textContent='';tab(0);render()}
$('demo').onclick=$('try').onclick=()=>reset(true);$('clearAll').onclick=()=>reset(false);render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{let cache=await caches.open('wolf-77-25');if(await cache.match('./app.js'))$('state').textContent='● 已快取'}).catch(()=>{})

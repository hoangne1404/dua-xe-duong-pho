// Touch laptops keep the desktop controls if a mouse or fine pointer is primary.
export const phone=!!(navigator.userAgentData?.mobile||/iPhone|iPod|iPad|Android.*Mobile/i.test(navigator.userAgent)||
 navigator.maxTouchPoints>1&&(navigator.platform==='MacIntel'||matchMedia('(pointer:coarse) and (hover:none)').matches&&Math.min(screen.width,screen.height)<850))
const layouts={
 empty:['','F:Xăng','E:Xuống C:Góc M:Map','T:Cứu'],
 supply:['','X:Hủy','C:Góc M:Map',''],
 scenic:['','','P:Đổi·góc C:Trở·lại',''],
 fish:['A:◀ W:▲ D:▶ S:▼','space:Thả·/·kéo','B:Bán V:Rời',''],
 drive:['A:◀ D:▶','Z:Lùi S:Phanh W:Ga','E:Xuống C:Góc M:Map','I:Giữ·ga 1:−20 2:+20 F:Xăng U:Quay R:Đua T:Cứu O:Cửa B:Cất'],
 walk:['A:◀ W:▲ D:▶ S:▼','shift:Chạy space:Nhảy','E:Lên·xe N:Nhà M:Map','F:Ăn V:Vòng·/·Câu O:Cửa H:Xoay T:Cứu'],
 flight:['A:◀ D:▶','S:↓ W:↑ space:Nhanh','C:Góc M:Map','R:Đặt·lại T:Về'],
 house:['A:◀ W:▲ D:▶ S:▼','space:Nhảy Q:Amy','B:Tầng N:Ra','J:Ăn K:PC L:Ngủ V:TV X:Tắt·TV F:Vẫy R:Nhảy H:Xoa'],
 pet:['Q:Trở·lại','F:Vẫy R:Nhảy H:Xoa','',''],
 rest:['C:Góc','E:Đứng','',''],
 tv:['A:◀ W:▲ D:▶ S:▼','X:Tắt V:Xem','N:Ra',''],
 wheel:['C:Góc','V:Xuống','',''],
 pc:['A:◀ W:▲ D:▶ S:▼','space:Chơi P:Dừng','E:Rời·PC','']
}
export function touchControls(canvas,drag){
 if(!phone)return ()=>{}
 document.body.classList.add('mobile')
 const panel=document.createElement('div'),pads=['left','right','tools','extra'].map(name=>{
  const box=document.createElement('div');box.className=name;panel.append(box);return box
 })
 panel.id='touch';panel.hidden=true;document.body.append(panel)
 const held=new Map()
 let last='',pointer=null
 function key(code,down){
  window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
 }
 function release(id){
  const b=held.get(id)
  if(!b)return
  held.delete(id)
  if(![...held.values()].includes(b)){b.classList.remove('down');key(b.dataset.code,false)}
 }
 function reset(){for(const id of held.keys())release(id);pointer=null}
 addEventListener('blur',reset);document.addEventListener('visibilitychange',reset)
 panel.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button')
  if(!b)return
  e.preventDefault()
  if(!b.dataset.code){panel.classList.toggle('expanded');return}
  b.setPointerCapture(e.pointerId);held.set(e.pointerId,b);b.classList.add('down');key(b.dataset.code,true)
 })
 for(const type of ['pointercancel','pointerup','lostpointercapture'])panel.addEventListener(type,e=>release(e.pointerId))
 canvas.addEventListener('pointerdown',e=>{
  if(!last||e.pointerType==='mouse')return
  canvas.setPointerCapture(e.pointerId);pointer=[e.pointerId,e.clientX,e.clientY]
 })
 canvas.addEventListener('pointermove',e=>{
  if(!pointer||pointer[0]!==e.pointerId||!last)return
  const [,x,y]=pointer;pointer=[e.pointerId,e.clientX,e.clientY]
  drag(e.clientX-x,e.clientY-y)
 })
 canvas.addEventListener('lostpointercapture',()=>pointer=null)
 return mode=>{
  const modeId=mode+(document.body.classList.contains('inBa')?'hanoi':'')
  if(last===modeId)return
  reset();last=modeId;panel.hidden=!mode;panel.classList.remove('expanded')
  if(!mode)return
  panel.dataset.mode=mode
  layouts[mode].forEach((row,i)=>{
   if(i===3&&['drive','walk'].includes(mode)&&modeId.includes('hanoi'))row+=' P:Ngắm·cảnh'
   if(i===3&&['drive','walk','flight'].includes(mode)&&document.getElementById('petChoice').selectedIndex)row+=' J:Vẫy K:Nhảy·pet L:Xoa'
   let pad=pads[i];pad.replaceChildren()
   if(!row)return
   for(const pair of row.split(' ')){
    const [id,label]=pair.split(':'),button=document.createElement('button')
    button.textContent=label.replaceAll('·',' ')
    button.dataset.code=id==='space'?'Space':id==='shift'?'ShiftLeft':/^[12]$/.test(id)?'Digit'+id:'Key'+id
    button.setAttribute('aria-label',({A:'Trái',D:'Phải',W:'Tiến hoặc bay lên',S:'Lùi hoặc hạ thấp'})[id]||button.textContent)
    pad.append(button)
   }
  })
  if(layouts[mode][3]){
   const plus=document.createElement('button');plus.textContent='•••';plus.ariaLabel='Thao tác khác';pads[2].append(plus)
  }
 }
}

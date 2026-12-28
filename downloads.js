import {packs} from './packs.js'
export {packs}
let received=0
async function read(file,gzip){
 for(let n=0;n<3;n++){
  try{
   const response=await fetch(new URL(file,import.meta.url),{cache:n?'reload':'default'})
   if(!response.ok)throw Error(file+' HTTP '+response.status)
   const b=await (gzip?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))):response).arrayBuffer()
   received+=Number(response.headers.get('content-length'))||b.byteLength
   window.dispatchEvent(new CustomEvent('game-progress',{detail:received}))
   return b
  }catch(e){
   if(n===2)throw e
   await new Promise(done=>setTimeout(done,700*(1+n)))
  }
 }
}
export async function unpackFile(name){
 const item=packs[name]
 if(!item)return read(name,false)
 const bytes=new Uint8Array(item.size)
 let offset=0
 for(const part of item.parts){
  const b=await read(part,true)
  bytes.set(new Uint8Array(b),offset)
  offset+=b.byteLength
 }
 if(offset!==bytes.length)throw Error('Thiếu dữ liệu '+name)
 return bytes.buffer
}

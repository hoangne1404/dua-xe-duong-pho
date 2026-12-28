const cdn='https://dua-xe-duong-pho.pages.dev/'
import {packs} from './packs.js'
export {packs}
let received=0
async function read(file,gzip){
 for(let n=0;n<3;n++){
  try{
   const response=await fetch(new URL(file,/^(track[01]\.bin|[\w-]+\.fast\.bin(?:\.\d\.bin)?)$/.test(file)?cdn:import.meta.url),{cache:n?'reload':'default'})
   if(!response.ok)throw Error(file+' HTTP '+response.status)
   const b=await (gzip?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))):response).arrayBuffer()
   if(response.headers.get('X-Game-Cache')!=='hit')received+=Number(response.headers.get('content-length'))||b.byteLength
   window.dispatchEvent(new CustomEvent('game-progress',{detail:{online:received}}))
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
 if(item.parts.length===1){
  const b=await read(item.parts[0],true)
  if(b.byteLength!==item.size)throw Error('Incomplete '+name)
  return b
 }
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

// Cache only immutable public game assets. Code, pages and account endpoints
// stay on the network so updates and private data never enter this cache.
const scope=new URL(self.registration.scope)
const cacheName='dua-xe:'+scope.pathname+'assets-1'
const assets={
 "0.bin.0.bin": "29e0d529876da1b3",
 "0.bin.1.bin": "0549416165186ec0",
 "0.bin.2.bin": "b0a4dddac60d3d98",
 "01_Mocha_Pixels.png": "83bb1049ea9a25af",
 "02_Sky_Dotted_Voile.png": "6bbf65d03a44d2c3",
 "03_Vanilla_Fur.png": "cb89385393a3c5db",
 "1-full.mp3": "118f278a7f12999e",
 "1-music.mp3": "4129b9e0f12abe52",
 "1-voice.mp3": "511ae1ebb61f3c29",
 "1.bin.0.bin": "6fdaad99e5c8e22e",
 "1.bin.1.bin": "e602206d479f5dca",
 "2-full.mp3": "76930e9d7fed57fb",
 "2-music.mp3": "9962a473c0939400",
 "2-voice.mp3": "fb4f079a65572b7d",
 "Amycard.jpg": "3acb4264cff32bbe",
 "android18.fast.bin": "957fca362613e438",
 "android18.glb.0.bin": "ca625c418b228d18",
 "android18.glb.1.bin": "615c85018be04b3a",
 "android18.glb.2.bin": "6b285471bf226d19",
 "android18.glb.3.bin": "f4d9731191231b4d",
 "android18.glb.4.bin": "209fcfb30d7c0d41",
 "applause.ogg": "1029a5b6f301b063",
 "B.obj": "bfc22da1b609ad7a",
 "B.png": "e0f383277c1a5ff8",
 "banhmi.glb": "7f320a5551d54cc7",
 "bd-asphalt.jpg": "1aa5ce99f58a625c",
 "bd-fuel.bin": "3439f82da64a0bd0",
 "bd-pave.jpg": "e129ee6b59b6ed7f",
 "bd-stone.jpg": "afb8a91d3f8d9a09",
 "bd18.bin": "073e80e09851b3b2",
 "bdgrid.bin": "99946d3f5a638055",
 "bdplan.png": "e1db72ce0f39e07d",
 "bdshade.bin": "0f186ea2e058629d",
 "cast1.eco.glb": "5f06efdad3a29b8c",
 "cast6.fast.bin": "6e2ec39c388c7080",
 "cast6.glb": "7d984a4bbec70bfe",
 "cockpit-1.jpg": "d99e057da5f6bf86",
 "cockpit-2.jpg": "ea3f179954d763f9",
 "cockpit-3.jpg": "64f91e08c383350b",
 "cockpit-4.jpg": "45703e835cddd36b",
 "cockpit-5.jpg": "4769085010a6dfb5",
 "colormap.png": "a48e2962661ae443",
 "cover.png": "5f4b64b8b420a63a",
 "D.glb": "7abb72e7c1025923",
 "F.fast.bin": "a72665ce9dc6633b",
 "F.glb.0.bin": "b81ca2859a6b6692",
 "F.glb.1.bin": "cfc52df51e5f0e97",
 "fleet-D.glb": "5593507f683c96be",
 "fleet-F.glb": "af53df65f0c8d31d",
 "fleet-M.fast.bin": "8865278ba42661a0",
 "fleet-M.glb": "693d6ed3fb20bc2b",
 "fleet-P.fast.bin": "db2af68553387975",
 "fleet-P.glb.0.bin": "b3180629d671a80b",
 "fleet-P.glb.1.bin": "3d0eab85cf6ef5d2",
 "fleet-S.fast.bin": "62cc461a4f335e23",
 "fleet-S.glb.0.bin": "8c6d8ec7375f84ab",
 "fleet-Y.fast.bin": "3a7f59b8daedf83e",
 "fleet-Y.glb": "acf2bd2c45d75e12",
 "G.fbx": "8cec410bd1f32d1a",
 "gameRoom.eco.glb.0.bin": "89acdd07ebfa29ef",
 "gameRoom.eco.glb.1.bin": "95cd1baded25fdbd",
 "gameRoom.eco.glb.2.bin": "f46bdf518f13abe7",
 "gameRoom.glb.0.bin": "607e7d0768ce7870",
 "gameRoom.glb.1.bin": "c79109f0403dace4",
 "gameRoom.glb.2.bin": "b39a13a91bdaaf04",
 "gameRoom.glb.3.bin": "a2ee178f83cbab7d",
 "gameRoom.light.bin": "40a37b27f3efe822",
 "gameRoom.walls.bin": "33b66fe977398305",
 "GasStation_basecolor.tga.png": "f063cf402c738a2f",
 "GasStation_metallic.tga.png": "637076d0102344ac",
 "GasStation_normal.tga.png": "81ff0ad6ae4ac792",
 "GasStation_roughness.tga.png": "c3aac720f19ace28",
 "ghevongquay.glb.0.bin": "93fdfd9c34e5258b",
 "ghevongquay.glb.1.bin": "8ae4b2abb6980e0c",
 "ghevongquay.glb.2.bin": "9f4956313852a581",
 "grill.glb": "1c9b41982c7f13fa",
 "grove-0.png": "c13d9997913854b0",
 "grove-1.png": "43c3b41334639064",
 "grove-2.png": "95cfc7508e30a682",
 "house-footprint.bin": "235b87e6c1b24b5b",
 "interior_20.eco.glb": "54376ba3573f21f5",
 "interior_20.glb.0.bin": "ca9eb4a6c42973d4",
 "interior_20.glb.1.bin": "d8b261c7da7056e6",
 "interior_20.light.bin": "2d21c3f61103fcf8",
 "interior_20.walls.bin": "5a8501fea5983126",
 "karmis.ogg": "579f32948a8de6e0",
 "light.glb": "6c9ee253b7370e10",
 "M.fast.bin": "7d8356c3b2ac3fa0",
 "M.glb.0.bin": "b2b28f0134ad56b4",
 "M.glb.1.bin": "513b6a1661280b13",
 "M.glb.2.bin": "8c6e06445e0c445a",
 "mai.bin": "d1a487e7d6b38820",
 "mochi.bin": "9f6d9c17cd8babfa",
 "Model_0.jpg": "d858dfda3ab51fbc",
 "Model_1.jpg": "5c711c066347ac3a",
 "npc.lod.glb": "3e5e8c8fa89571bf",
 "P.fast.bin.0.bin": "f9770ee28308e03d",
 "P.fast.bin.1.bin": "e4fcb0b653d15ea6",
 "P.fast.bin.2.bin": "cd6a014f280aef8d",
 "P.glb.0.bin": "de9f9f2a50471e44",
 "P.glb.1.bin": "68e3243e58599ddb",
 "P.glb.2.bin": "8ef6ee6941d104c3",
 "P.glb.3.bin": "0b115c5c077d4c08",
 "P.glb.4.bin": "d789f07a668bec95",
 "P.glb.5.bin": "b1b36eeeff8af592",
 "rider-distance.bin": "bb2cbc9da0c23ac3",
 "road0.jpg": "b22e263d11343f46",
 "road1.jpg": "e716ad5b97425d80",
 "S.fast.bin": "43d09cf99bedbb8a",
 "S.glb.0.bin": "d5a314499bcc1386",
 "S.glb.1.bin": "96d1b00e9af62f0f",
 "S.glb.2.bin": "0f67cbb0666bd114",
 "sky-48d.bin": "5244534e9cf5b606",
 "sky-night.bin": "480d67a67c8d7f8b",
 "sky-overcast.bin": "5f98aa01d43a49cd",
 "sky-sunset.bin": "d66e08231e9c09ca",
 "square-ao.bin": "ba3524550e3aed0a",
 "square-footprint.bin": "47b1f2b53693de3b",
 "stairs.glb": "844d410ece320797",
 "stall.glb": "0d50ba5e6378bcd9",
 "stone_atelier__two-storey_shop_with_terrace.eco.glb.0.bin": "4b9bce1240e52eb5",
 "stone_atelier__two-storey_shop_with_terrace.eco.glb.1.bin": "e5bdb0aa9eb5998d",
 "stone_atelier__two-storey_shop_with_terrace.eco.glb.2.bin": "c23f704a3c197d18",
 "stone_atelier__two-storey_shop_with_terrace.glb.0.bin": "727c95aa1af7a064",
 "stone_atelier__two-storey_shop_with_terrace.glb.1.bin": "9db084e6bce570e5",
 "stone_atelier__two-storey_shop_with_terrace.glb.2.bin": "8207b0b55b1081a5",
 "stone_atelier__two-storey_shop_with_terrace.glb.3.bin": "a199a177d75e5c51",
 "track0.bin": "539ca5034fc41ef2",
 "track1.bin": "a83961e6e711ea02",
 "Y.fast.bin": "3b1a99b7d4b10f19",
 "Y.glb.0.bin": "cbd15524f7aa5462",
 "Y.glb.1.bin": "d0c394a1cc52cff3"
}
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 try{
  const cache=await caches.open(cacheName)
  for(const req of await cache.keys()){
   const u=new URL(req.url)
   if(assets[u.pathname.slice(scope.pathname.length)]!==u.searchParams.get('v'))await cache.delete(req)
  }
 }catch{}
})()))
const pending=new Map()
async function download(key,url,cache){
 const r=await fetch(url)
 if(!r.ok||r.status!==200||r.headers.get('content-type')?.includes('text/html'))throw Error(url)
 const b=await r.blob()
 if(!b.size)throw Error('empty')
 const res=new Response(b,{headers:{'Content-Type':b.type,'Content-Length':String(b.size)}})
 if(cache)try{await cache.put(key,res.clone())}catch{}
 return res
}
async function serve(req,url,key){
 let cache,res,hit=false
 try{cache=await caches.open(cacheName);if(req.cache!=='reload')res=await cache.match(key)}catch{}
 if(!res){
  if(!pending.has(key))pending.set(key,download(key,url,cache).finally(()=>pending.delete(key)))
  res=(await pending.get(key)).clone()
 }else hit=true
 const headers=new Headers(res.headers)
 headers.set('X-Game-Cache',hit?'hit':'miss')
 const range=req.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/)
 if(!range)return new Response(res.body,{headers})
 const b=await res.blob(),n=b.size
 const start=range[1]?Number(range[1]):Math.max(0,n-Number(range[2]))
 const end=range[1]&&range[2]?Math.min(n-1,Number(range[2])):n-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
 headers.set('Accept-Ranges','bytes')
 headers.set('Content-Range','bytes '+start+'-'+end+'/'+n)
 headers.set('Content-Length',String(end-start+1))
 return new Response(b.slice(start,end+1),{status:206,headers})
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 const cdn=u.origin==='https://dua-xe-duong-pho.pages.dev'
 if(req.method!=='GET'||(!cdn&&(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))))return
 const file=u.pathname.slice(cdn?1:scope.pathname.length)
 if(!Object.hasOwn(assets,file))return
 u.search=''
 event.respondWith(serve(req,u.href,new URL(file,scope).href+'?v='+assets[file]).catch(()=>fetch(req)))
})

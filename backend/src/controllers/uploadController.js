import {randomUUID} from 'node:crypto'
import {mediaStore} from '../store.js'
export async function uploadImage(req,res){
 const b=req.file?.buffer;if(!b)return res.status(400).json({message:'Choose an image.'})
 let ext,contentType
 if(b.length>12&&b[0]===255&&b[1]===216&&b[2]===255){ext='jpg';contentType='image/jpeg'}
 else if(b.length>12&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))){ext='png';contentType='image/png'}
 else if(b.length>12&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'){ext='webp';contentType='image/webp'}
 if(!ext)return res.status(400).json({message:'Only JPG, PNG and WebP are accepted.'})
 const name=`${randomUUID()}.${ext}`;await mediaStore.save(name,contentType,b);res.status(201).json({url:`/uploads/${name}`})
}
export async function getImage(req,res){
 const name=req.params.name;if(!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name))return res.status(404).end()
 const image=await mediaStore.get(name);if(!image)return res.status(404).end()
 res.set({'Content-Type':image.contentType,'Cross-Origin-Resource-Policy':'cross-origin','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}).send(image.data)
}

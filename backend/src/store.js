import mongoose from 'mongoose'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import {catalog} from './catalog.js'
import Menu from './models/MenuItem.js'
import Media from './models/Media.js'
import AdminSession from './models/AdminSession.js'
import { retryConnection, databaseStatus, safeError, toMongoItem, toApiItem } from './reliability.js'

// Bound query waiting during outages instead of accumulating buffered commands.
mongoose.set('bufferCommands', false)
mongoose.connection.on('connected', () => console.log('[MongoDB] Connected'))
mongoose.connection.on('disconnected', () => console.warn('[MongoDB] Disconnected; driver will attempt recovery while running'))
mongoose.connection.on('reconnected', () => console.log('[MongoDB] Reconnected'))
mongoose.connection.on('error', error => console.error('[MongoDB]', safeError(error)))
export const storageStatus = () => databaseStatus(Boolean(process.env.MONGODB_URI), mongoose.connection.readyState)
export const closeStore = () => mongoose.disconnect()
export const dataDir=()=>path.resolve(process.env.DATA_DIR||fileURLToPath(new URL('../data/',import.meta.url)))
let mongo=false, queue=Promise.resolve()
const file=()=>path.join(dataDir(),'menu.json')
const stamp=(v)=>({...v,_id:randomUUID(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()})
async function read(){return JSON.parse(await fs.readFile(file(),'utf8'))}
async function write(list){const temp=file()+'.tmp'; await fs.writeFile(temp,JSON.stringify(list,null,2)); await fs.rename(temp,file())}
function mutate(fn){const operation=queue.then(async()=>{const list=await read();const result=fn(list);await write(list);return result});queue=operation.catch(()=>{});return operation}
export async function connectStore(){
 if(process.env.MONGODB_URI){
  await retryConnection(() => mongoose.connect(process.env.MONGODB_URI, {
   serverSelectionTimeoutMS: 10000,
   connectTimeoutMS: 10000,
   socketTimeoutMS: 20000,
   waitQueueTimeoutMS: 10000,
   maxPoolSize: 5,
   minPoolSize: 0,
   heartbeatFrequencyMS: 10000
  }), { onFailure: (error, attempt, total) => console.error(`[MongoDB] Startup attempt ${attempt}/${total}:`, safeError(error)) })
  mongo=true;console.log('MongoDB connected')
 }
 else{await fs.mkdir(path.join(dataDir(),'uploads'),{recursive:true});try{await fs.access(file())}catch{await write(catalog.map(stamp))}console.log('Local JSON storage (demo mode)')}
}
export const store={
 async all(){return mongo?(await Menu.find().sort({createdAt:-1}).lean()).map(toApiItem):read()},
 async create(data){return mongo?toApiItem((await Menu.create(toMongoItem(data))).toObject()):mutate(list=>{const x=stamp(data);list.unshift(x);return x})},
 async update(id,data){return mongo?toApiItem(await Menu.findByIdAndUpdate(id,toMongoItem(data),{new:true,runValidators:true}).lean()):mutate(list=>{const i=list.findIndex(x=>x._id===id);if(i<0)return null;list[i]={...list[i],...data,updatedAt:new Date().toISOString()};return list[i]})},
 async remove(id){return mongo?Boolean(await Menu.findByIdAndDelete(id)):mutate(list=>{const i=list.findIndex(x=>x._id===id);if(i<0)return false;list.splice(i,1);return true})},
 async seed(){if(mongo){if(await Menu.countDocuments())return false;await Menu.insertMany(catalog.map(toMongoItem));return true}return mutate(list=>{if(list.length)return false;list.push(...catalog.map(stamp));return true})}
}

const sessions = new Map()
export const sessionStore = {
 async create(id,expiresAt){if(mongo)await AdminSession.create({_id:id,expiresAt});else{for(const [key,date] of sessions)if(date<=Date.now())sessions.delete(key);sessions.set(id,expiresAt.getTime())}},
 async valid(id){if(typeof id!=='string')return false;return mongo?Boolean(await AdminSession.exists({_id:id,expiresAt:{$gt:new Date()}})):(sessions.get(id)||0)>Date.now()},
 async remove(id){if(mongo)await AdminSession.deleteOne({_id:id});else sessions.delete(id)}
}
export const mediaStore = {
 async save(name,contentType,data){if(mongo)await Media.create({_id:name,contentType,data});else await fs.writeFile(path.join(dataDir(),'uploads',name),data)},
 async get(name){if(mongo){const image=await Media.findById(name);return image?{data:Buffer.from(image.data),contentType:image.contentType}:null}try{return {data:await fs.readFile(path.join(dataDir(),'uploads',name)),contentType:{jpg:'image/jpeg',png:'image/png',webp:'image/webp'}[name.split('.').pop()]}}catch(e){if(e.code==='ENOENT')return null;throw e}}
}

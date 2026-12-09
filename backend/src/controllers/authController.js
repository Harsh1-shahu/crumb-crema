import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {randomUUID} from 'node:crypto'
import {adminEmail,adminPassword,jwtSecret} from '../config/env.js'
import {sessionStore} from '../store.js'
let passwordHash
export async function prepareAuth(){passwordHash=await bcrypt.hash(adminPassword,12)}
export async function login(req,res){
 const email=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():''
 const password=typeof req.body?.password==='string'?req.body.password:''
 if(Buffer.byteLength(password,'utf8')>72||email!==adminEmail||!await bcrypt.compare(password,passwordHash))return res.status(401).json({message:'Invalid email or password.'})
 const jti=randomUUID(),expiresIn=2*60*60
 const token=jwt.sign({},jwtSecret,{subject:adminEmail,jwtid:jti,issuer:'crumb-crema',algorithm:'HS256',expiresIn})
 await sessionStore.create(jti,new Date(Date.now()+expiresIn*1000))
 res.json({email:adminEmail,token,expiresIn})
}
export function me(req,res){res.json({email:adminEmail})}
export async function logout(req,res){await sessionStore.remove(req.admin.jti);res.json({ok:true})}

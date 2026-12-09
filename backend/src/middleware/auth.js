import jwt from 'jsonwebtoken'
import {jwtSecret,adminEmail} from '../config/env.js'
import {sessionStore} from '../store.js'
import {wrap} from './http.js'
export const auth=wrap(async(req,res,next)=>{
 const token=req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
 let claims
 try{claims=jwt.verify(token,jwtSecret,{algorithms:['HS256'],issuer:'crumb-crema'});if(claims.sub!==adminEmail||typeof claims.jti!=='string')throw Error()}catch{return res.status(401).json({message:'Please sign in as administrator.'})}
 if(!await sessionStore.valid(claims.jti))return res.status(401).json({message:'Session expired. Please sign in again.'})
 req.admin=claims;next()
})

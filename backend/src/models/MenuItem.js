import mongoose from 'mongoose'
import {randomUUID} from 'node:crypto'
const schema = new mongoose.Schema({
 _id:{type:String,default:randomUUID},
 name:{type:String,required:true}, category:{type:String,enum:['coffee','tea','desserts'],required:true},
 description:String, price:Number, offerPrice:{type:Number,default:null}, image:String,
 available:Boolean,isNewArrival:Boolean,featured:Boolean
},{timestamps:true,versionKey:false})
export default mongoose.model('MenuItem',schema)

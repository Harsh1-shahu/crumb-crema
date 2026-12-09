import mongoose from 'mongoose'
const schema = new mongoose.Schema({_id:String,expiresAt:{type:Date,required:true,index:{expires:0}}},{versionKey:false})
export default mongoose.model('AdminSession',schema)

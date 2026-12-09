import mongoose from 'mongoose'
// 5 MB maximum per image, below MongoDB's 16 MB document limit.
const schema = new mongoose.Schema({_id:String,contentType:{type:String,required:true},data:{type:Buffer,required:true}},{timestamps:true,versionKey:false})
export default mongoose.model('Media',schema)

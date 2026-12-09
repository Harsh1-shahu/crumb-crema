import 'dotenv/config'
import mongoose from 'mongoose'
import {connectStore,store} from './store.js'
try{await connectStore();console.log(await store.seed()?'Sample menu inserted.':'Menu already contains items; no changes made.')}catch(error){console.error(error);process.exitCode=1}finally{await mongoose.disconnect()}

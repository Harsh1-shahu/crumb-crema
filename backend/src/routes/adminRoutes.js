import {Router} from 'express'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import {auth} from '../middleware/auth.js'
import {wrap} from '../middleware/http.js'
import {login,me,logout} from '../controllers/authController.js'
import {adminMenu,createItem,updateItem,deleteItem} from '../controllers/menuController.js'
import {uploadImage} from '../controllers/uploadController.js'
const router=Router()
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1}})
router.post('/login',rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many login attempts. Try again later.'}}),wrap(login))
router.use(auth)
router.get('/me',me);router.post('/logout',wrap(logout))
router.get('/menu',wrap(adminMenu));router.post('/menu',wrap(createItem));router.put('/menu/:id',wrap(updateItem));router.delete('/menu/:id',wrap(deleteItem))
router.post('/upload',upload.single('image'),wrap(uploadImage))
export default router

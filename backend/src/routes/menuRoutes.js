import {Router} from 'express'
import {wrap} from '../middleware/http.js'
import {publicMenu,publicItem} from '../controllers/menuController.js'
const router=Router()
router.get('/',wrap(publicMenu));router.get('/:id',wrap(publicItem))
export default router

import {store} from '../store.js'
import {filterItems,validateItem} from '../catalog.js'
export async function publicMenu(req,res){res.json({items:filterItems(await store.all(),req.query)})}
export async function publicItem(req,res){const item=(await store.all()).find(x=>x._id===req.params.id&&x.available);return item?res.json({item}):res.status(404).json({message:'Menu item not found.'})}
export async function adminMenu(req,res){res.json({items:await store.all()})}
export async function createItem(req,res){const {errors,value}=validateItem(req.body);if(errors)return res.status(400).json({message:errors.join(' ')});res.status(201).json({item:await store.create(value)})}
export async function updateItem(req,res){const {errors,value}=validateItem(req.body);if(errors)return res.status(400).json({message:errors.join(' ')});const item=await store.update(req.params.id,value);return item?res.json({item}):res.status(404).json({message:'Item not found.'})}
export async function deleteItem(req,res){return await store.remove(req.params.id)?res.json({ok:true}):res.status(404).json({message:'Item not found.'})}

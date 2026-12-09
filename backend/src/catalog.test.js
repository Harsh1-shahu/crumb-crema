import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,validateItem,filterItems} from './catalog.js'
test('every seeded item is valid',()=>{for(const item of catalog)assert.ok(validateItem(item).value,item.name)})
test('offers must be less than regular price',()=>assert.ok(validateItem({...catalog[0],offerPrice:catalog[0].price}).errors))
test('category and offer filtering excludes unavailable items',()=>{const result=filterItems([...catalog,{...catalog[0],available:false}],{category:'coffee',offers:'true'});assert.equal(result.length,2);assert.ok(result.every(x=>x.available&&x.category==='coffee'&&x.offerPrice<x.price))})
test('search and sorting',()=>{assert.equal(filterItems(catalog,{search:'matcha'})[0].name,'Matcha Cloud');const list=filterItems(catalog,{sort:'price-asc'});assert.ok(list.every((x,i)=>!i||(x.offerPrice??x.price)>=(list[i-1].offerPrice??list[i-1].price)))})
test('rejects invalid image paths and missing flags',()=>assert.ok(validateItem({...catalog[0],image:'/uploads/../../secret',available:undefined}).errors))

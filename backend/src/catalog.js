const photo=(id)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`
const item=(name,category,description,price,offerPrice,image,extra={})=>({name,category,description,price,offerPrice,image,available:true,isNew:false,featured:false,...extra})
export const categories=['coffee','tea','desserts']
export const catalog=[
 item('Velvet Cappuccino','coffee','Double espresso, silky steamed milk and a cloud of foam.',180,149,photo('photo-1509042239860-f550ce710b93'),{featured:true}),
 item('Classic Espresso','coffee','A bold, aromatic double shot of our house roast.',120,null,photo('photo-1510707577719-ae7c14805e3a')),
 item('Iced Vanilla Latte','coffee','Cold espresso, vanilla and milk over ice.',220,189,photo('photo-1461023058943-07fcbe16d735'),{isNew:true,featured:true}),
 item('Mocha Bliss','coffee','Rich cocoa, espresso and creamy milk.',240,null,photo('photo-1570968915860-54d5c301fa9f')),
 item('Masala Chai','tea','Black tea simmered with warming Indian spices.',110,89,photo('photo-1544787219-7f47ccb76574')),
 item('Matcha Cloud','tea','Earthy matcha whisked smooth with a gentle milk finish.',240,209,photo('photo-1515823064-d6e0c04616a7'),{isNew:true,featured:true}),
 item('Lemon Iced Tea','tea','Bright citrus and refreshing cold-brewed tea.',150,null,photo('photo-1556679343-c7306c1976bc')),
 item('Blueberry Cheesecake','desserts','Creamy cheesecake with a buttery base and berry compote.',290,249,photo('photo-1533134242443-d4fd215305ad'),{isNew:true,featured:true}),
 item('Chocolate Truffle Cake','desserts','Deep chocolate sponge layered with silky ganache.',260,219,photo('photo-1578985545062-69928b1d9587'),{featured:true}),
 item('Butter Croissant','desserts','Golden, flaky layers baked until crisp and fragrant.',150,null,photo('photo-1555507036-ab1f4038808a')),
 item('Classic Tiramisu','desserts','Espresso-soaked layers, mascarpone and cocoa.',320,279,photo('photo-1571877227200-a0d98ea607e9'),{isNew:true}),
 item('Fudge Brownie','desserts','A dense dark chocolate brownie with a soft center.',170,null,photo('photo-1606313564200-e75d5e30476c'))
]
export function validateItem(body){
 const {name,category,description,price,offerPrice,image,available,isNew,featured}=body??{}
 const errors=[]
 if(typeof name!=='string'||!name.trim()||name.length>100) errors.push('Name is required (max 100 characters).')
 if(!categories.includes(category)) errors.push('Choose coffee, tea or desserts.')
 if(typeof description!=='string'||!description.trim()||description.length>500) errors.push('Description is required (max 500 characters).')
 if(typeof price!=='number'||!Number.isFinite(price)||price<=0||price>100000||Math.round(price*100)/100!==price) errors.push('Price must be positive, with up to two decimal places.')
 if(offerPrice!==null&&offerPrice!==undefined&&(typeof offerPrice!=='number'||!Number.isFinite(offerPrice)||offerPrice<=0||offerPrice>=price||Math.round(offerPrice*100)/100!==offerPrice)) errors.push('Offer price must be positive and lower than the regular price.')
 if(typeof image!=='string'||image.length>1500||!( /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(image)||(()=>{try{return new URL(image).protocol==='https:'}catch{return false}})())) errors.push('Use an HTTPS image URL or upload an image.')
 if([available,isNew,featured].some(v=>typeof v!=='boolean')) errors.push('Item flags must be true or false.')
 if(errors.length) return {errors}
 return {value:{name:name.trim(),category,description:description.trim(),price,offerPrice:offerPrice??null,image,available,isNew,featured}}
}
export function filterItems(items,query={}){
 const {category,search,sort}=query
 let list=items.filter(x=>x.available)
 if(categories.includes(category)) list=list.filter(x=>x.category===category)
 if(query.new==='true') list=list.filter(x=>x.isNew)
 if(query.offers==='true') list=list.filter(x=>x.offerPrice!==null&&x.offerPrice<x.price)
 if(query.featured==='true') list=list.filter(x=>x.featured)
 if(typeof search==='string'&&search.trim()) {const s=search.trim().toLowerCase(); list=list.filter(x=>`${x.name} ${x.description}`.toLowerCase().includes(s))}
 const amount=x=>x.offerPrice??x.price
 if(sort==='price-asc') list.sort((a,b)=>amount(a)-amount(b))
 if(sort==='price-desc') list.sort((a,b)=>amount(b)-amount(a))
 if(sort==='newest') list.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)))
 return list
}

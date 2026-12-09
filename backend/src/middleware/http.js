export const wrap = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next)
// Browser CORS allowlist. Authentication is independent of CORS.
export const cors = allowed => (req,res,next) => {
 const origin=req.get('Origin');res.vary('Origin')
 if(origin && !allowed.has(origin))return res.status(403).json({message:'This frontend origin is not allowed.'})
 if(origin)res.set('Access-Control-Allow-Origin',origin)
 if(req.method==='OPTIONS'){
  res.set('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS')
  res.set('Access-Control-Allow-Headers','Content-Type,Authorization')
  return res.status(204).end()
 }
 next()
}

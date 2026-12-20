import jwt from 'jsonwebtoken';
export function auth(req,res,next){
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  if(!token) return res.status(401).json({message:'Authentication required'});
  try { req.user=jwt.verify(token,process.env.JWT_SECRET || 'dev_secret_change_me'); next(); }
  catch { return res.status(401).json({message:'Invalid or expired token'}); }
}
export const allow=(...roles)=>(req,res,next)=>{
  if(!req.user || !roles.includes(req.user.role)) return res.status(403).json({message:'You do not have permission'});
  next();
};

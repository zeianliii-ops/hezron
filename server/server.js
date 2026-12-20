import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import db from './config/db.js';
import api from './routes/api.js';
dotenv.config();
const app=express();
app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173'}));
app.use(express.json({limit:'2mb'}));
app.use('/api',api);
app.get('/api/health',(req,res)=>res.json({status:'ok'}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:err.message||'Server error'});});
const port=process.env.PORT||5000;
async function start(){
 try{
  const [u]=await db.query('SELECT id FROM users WHERE email=?',['admin@sublimation.local']);
  if(!u.length){const hash=await bcrypt.hash('Admin123!',10);await db.query('INSERT INTO users(full_name,email,password_hash,role) VALUES(?,?,?,?)',['System Administrator','admin@sublimation.local',hash,'admin']);}
  app.listen(port,()=>console.log(`API running at http://localhost:${port}`));
 }catch(e){console.error('Database connection failed:',e.message);process.exit(1);}
}
start();

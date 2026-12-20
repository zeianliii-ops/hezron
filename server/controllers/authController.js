import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';
const tokenFor=u=>jwt.sign({id:u.id,email:u.email,role:u.role,name:u.full_name},process.env.JWT_SECRET||'dev_secret_change_me',{expiresIn:'12h'});
export async function login(req,res){
 const {email,password}=req.body;
 if(!email||!password) return res.status(400).json({message:'Email and password are required'});
 const [rows]=await db.query('SELECT * FROM users WHERE email=? AND is_active=1',[email]);
 if(!rows.length || !(await bcrypt.compare(password,rows[0].password_hash))) return res.status(401).json({message:'Incorrect email or password'});
 const u=rows[0]; res.json({token:tokenFor(u),user:{id:u.id,full_name:u.full_name,email:u.email,role:u.role}});
}
export async function register(req,res){
 const {full_name,email,password,contact_number,address}=req.body;
 if(!full_name||!email||!password||password.length<8) return res.status(400).json({message:'Name, email and password (at least 8 characters) are required'});
 const hash=await bcrypt.hash(password,10);
 const [r]=await db.query('INSERT INTO users(full_name,email,password_hash,role,contact_number,address) VALUES(?,?,?,"customer",?,?)',[full_name,email,hash,contact_number||null,address||null]);
 await db.query('INSERT INTO customers(user_id,full_name,email,contact_number,address) VALUES(?,?,?,?,?)',[r.insertId,full_name,email,contact_number||null,address||null]);
 res.status(201).json({message:'Account created successfully. Please sign in using your registered email and password.'});
}
export async function me(req,res){
 const [rows]=await db.query('SELECT id,full_name,email,role,contact_number,address FROM users WHERE id=?',[req.user.id]);
 res.json(rows[0]||null);
}

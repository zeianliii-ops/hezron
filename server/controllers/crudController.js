import db from '../config/db.js';
const allowed={
 customers:{table:'customers',fields:['full_name','contact_number','email','address']},
 inventory:{table:'inventory',fields:['material_name','category','quantity','unit','cost_per_unit','supplier','reorder_level']},
 suggestions:{table:'suggestions',fields:['order_id','title','description','preferred_colors','logo_placement','status','staff_comment']},
 users:{table:'users',fields:['full_name','email','role','contact_number','address','is_active']}
};
export async function list(req,res){
 const key=req.params.resource, cfg=allowed[key]; if(!cfg) return res.status(404).json({message:'Unknown resource'});
 let sql=`SELECT * FROM ${cfg.table}`;
 const params=[];
 if(key==='customers' && req.user.role==='customer'){sql+=' WHERE user_id=?';params.push(req.user.id);}
 if(key==='suggestions' && req.user.role==='customer'){sql+=' WHERE customer_id=?';params.push(req.user.id);}
 sql+=' ORDER BY id DESC'; const [rows]=await db.query(sql,params); res.json(rows);
}
export async function create(req,res){
 const cfg=allowed[req.params.resource]; if(!cfg) return res.status(404).json({message:'Unknown resource'});
 const fields=cfg.fields.filter(f=>req.body[f]!==undefined);
 if(!fields.length) return res.status(400).json({message:'No valid fields supplied'});
 const vals=fields.map(f=>req.body[f]);
 if(req.params.resource==='customers' && req.user.role==='customer') return res.status(403).json({message:'Customers cannot create customer records'});
 const [r]=await db.query(`INSERT INTO ${cfg.table} (${fields.join(',')}) VALUES (${fields.map(()=>'?').join(',')})`,vals);
 const [rows]=await db.query(`SELECT * FROM ${cfg.table} WHERE id=?`,[r.insertId]); res.status(201).json(rows[0]);
}
export async function update(req,res){
 const cfg=allowed[req.params.resource]; if(!cfg) return res.status(404).json({message:'Unknown resource'});
 const fields=cfg.fields.filter(f=>req.body[f]!==undefined);
 if(!fields.length) return res.status(400).json({message:'No valid fields supplied'});
 await db.query(`UPDATE ${cfg.table} SET ${fields.map(f=>`${f}=?`).join(',')} WHERE id=?`,[...fields.map(f=>req.body[f]),req.params.id]);
 const [rows]=await db.query(`SELECT * FROM ${cfg.table} WHERE id=?`,[req.params.id]); res.json(rows[0]||null);
}
export async function remove(req,res){
 const cfg=allowed[req.params.resource]; if(!cfg) return res.status(404).json({message:'Unknown resource'});
 await db.query(`DELETE FROM ${cfg.table} WHERE id=?`,[req.params.id]); res.json({message:'Record deleted'});
}

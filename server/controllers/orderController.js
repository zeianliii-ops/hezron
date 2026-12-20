import db from '../config/db.js';
const stages=['Order Received','Order Confirmation','Design Preparation','Design Approval','Printing Preparation','Sublimation Printing','Heat Press / Transfer','Sewing and Assembly','Quality Checking','Packaging','Ready for Pickup / Delivery','Completed / Released'];
export async function listOrders(req,res){
 let sql=`SELECT o.*, c.full_name AS customer_name,c.contact_number FROM orders o LEFT JOIN customers c ON c.id=o.customer_id`;
 const params=[];
 if(req.user.role==='customer'){sql+=' WHERE o.customer_id=(SELECT id FROM customers WHERE user_id=?)';params.push(req.user.id);}
 sql+=' ORDER BY o.id DESC'; const [rows]=await db.query(sql,params); res.json(rows);
}
export async function createOrder(req,res){
 const b=req.body;
 if(!b.product_category||!b.quantity||Number(b.quantity)<1) return res.status(400).json({message:'Product category and a valid quantity are required'});
 let customerId=b.customer_id;
 if(req.user.role==='customer'){const [customerRows]=await db.query('SELECT id FROM customers WHERE user_id=?',[req.user.id]);if(!customerRows.length)return res.status(400).json({message:'Customer profile was not found'});customerId=customerRows[0].id;}
 if(!customerId)return res.status(400).json({message:'Please select a customer'});
 const [r]=await db.query(`INSERT INTO orders(customer_id,product_category,product_description,quantity,size,material,color,design_specifications,special_instructions,deadline,estimated_price,down_payment,remaining_balance,payment_status,production_status,created_by)
 VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
 [customerId,b.product_category,b.product_description||'',b.quantity,b.size||'',b.material||'',b.color||'',b.design_specifications||'',b.special_instructions||'',b.deadline||null,b.estimated_price||0,b.down_payment||0,Math.max(0,Number(b.estimated_price||0)-Number(b.down_payment||0)),Number(b.down_payment||0)>0?'Partially Paid':'Unpaid',stages[0],req.user.id]);
 await db.query('INSERT INTO production_history(order_id,stage,progress,updated_by,notes) VALUES(?,?,?,?,?)',[r.insertId,stages[0],0,req.user.id,'Order created']);
 res.status(201).json({id:r.insertId,message:'Order created'});
}
export async function updateOrder(req,res){
 const id=req.params.id,b=req.body;
 const fields=['customer_id','product_category','product_description','quantity','size','material','color','design_specifications','special_instructions','deadline','estimated_price'];
 const sets=[],vals=[]; for(const f of fields) if(b[f]!==undefined){sets.push(`${f}=?`);vals.push(b[f]);}
 if(sets.length){vals.push(id);await db.query(`UPDATE orders SET ${sets.join(',')} WHERE id=?`,vals);}
 res.json({message:'Order updated'});
}
export async function updateStage(req,res){
 const {stage,notes=''}=req.body; const index=stages.indexOf(stage);
 if(index<0) return res.status(400).json({message:'Invalid production stage'});
 const [rows]=await db.query('SELECT production_status FROM orders WHERE id=?',[req.params.id]);
 if(!rows.length) return res.status(404).json({message:'Order not found'});
 const old=stages.indexOf(rows[0].production_status);
 if(index>old+1 && req.user.role!=='admin') return res.status(400).json({message:'Stages cannot be skipped. Ask an admin to override.'});
 const progress=Math.round(index/(stages.length-1)*100);
 await db.query('UPDATE orders SET production_status=?,progress=?,completed_at=IF(?=100,NOW(),completed_at) WHERE id=?',[stage,progress,progress,req.params.id]);
 await db.query('INSERT INTO production_history(order_id,stage,progress,updated_by,notes) VALUES(?,?,?,?,?)',[req.params.id,stage,progress,req.user.id,notes]);
 res.json({message:'Production stage updated',stage,progress});
}
export async function orderHistory(req,res){
 if(req.user.role==='customer'){const [owned]=await db.query('SELECT o.id FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.id=? AND c.user_id=?',[req.params.id,req.user.id]);if(!owned.length)return res.status(403).json({message:'You cannot view another customer’s order history'});}
 const [rows]=await db.query('SELECT h.*,u.full_name AS staff_name FROM production_history h LEFT JOIN users u ON u.id=h.updated_by WHERE h.order_id=? ORDER BY h.id',[req.params.id]);res.json(rows);
}

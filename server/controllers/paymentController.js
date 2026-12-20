import db from '../config/db.js';
export async function listPayments(req,res){
 const [rows]=await db.query('SELECT p.*,o.id AS order_number,c.full_name AS customer_name FROM payments p JOIN orders o ON o.id=p.order_id JOIN customers c ON c.id=o.customer_id ORDER BY p.id DESC');res.json(rows);
}
export async function addPayment(req,res){
 const {order_id,amount,payment_method,reference_number}=req.body;
 if(!order_id||Number(amount)<=0) return res.status(400).json({message:'Valid order and payment amount required'});
 const conn=await db.getConnection();
 try{
  await conn.beginTransaction();
  const [orders]=await conn.query('SELECT * FROM orders WHERE id=? FOR UPDATE',[order_id]);
  if(!orders.length) throw new Error('Order not found');
  const o=orders[0], amt=Number(amount);
  if(amt>Number(o.remaining_balance)) throw new Error('Payment exceeds remaining balance');
  await conn.query('INSERT INTO payments(order_id,amount,payment_method,reference_number,recorded_by) VALUES(?,?,?,?,?)',[order_id,amt,payment_method||'Cash',reference_number||null,req.user.id]);
  const balance=Number(o.remaining_balance)-amt;
  await conn.query('UPDATE orders SET remaining_balance=?,payment_status=? WHERE id=?',[balance,balance<=0?'Paid':'Partially Paid',order_id]);
  await conn.commit();res.status(201).json({message:'Payment recorded',remaining_balance:balance});
 }catch(e){await conn.rollback();res.status(400).json({message:e.message});}finally{conn.release();}
}

import db from '../config/db.js';
export async function dashboard(req,res){
 if(req.user.role==='customer'){
  const [customerRows]=await db.query('SELECT id FROM customers WHERE user_id=?',[req.user.id]);
  if(!customerRows.length)return res.json({total_orders:0,pending_orders:0,completed_orders:0,total_sales:0,total_revenue:0,recent:[],status:[]});
  const customerId=customerRows[0].id;
  const [[totals]]=await db.query(`SELECT COUNT(*) total_orders,SUM(production_status NOT IN ('Completed / Released')) pending_orders,SUM(production_status='Completed / Released') completed_orders,COALESCE(SUM(estimated_price),0) total_sales FROM orders WHERE customer_id=?`,[customerId]);
  const [[payments]]=await db.query(`SELECT COALESCE(SUM(p.amount),0) total_paid FROM payments p JOIN orders o ON o.id=p.order_id WHERE o.customer_id=?`,[customerId]);
  const [recent]=await db.query(`SELECT o.id,o.product_category,o.quantity,o.production_status,o.payment_status,o.progress,o.created_at FROM orders o WHERE o.customer_id=? ORDER BY o.id DESC LIMIT 8`,[customerId]);
  const [status]=await db.query('SELECT production_status,COUNT(*) count FROM orders WHERE customer_id=? GROUP BY production_status',[customerId]);
  return res.json({...totals,total_revenue:payments.total_paid,recent,status});
 }
 const [[totals]]=await db.query(`SELECT COUNT(*) total_orders,SUM(production_status='Order Received') pending_orders,SUM(production_status='Completed / Released') completed_orders,COALESCE(SUM(estimated_price),0) total_sales FROM orders`);
 const [[customers]]=await db.query('SELECT COUNT(*) total_customers FROM customers');
 const [[revenue]]=await db.query('SELECT COALESCE(SUM(amount),0) total_revenue FROM payments');
 const [recent]=await db.query('SELECT o.id,o.product_category,o.quantity,o.production_status,o.payment_status,o.progress,c.full_name customer_name FROM orders o JOIN customers c ON c.id=o.customer_id ORDER BY o.id DESC LIMIT 8');
 const [status]=await db.query('SELECT production_status,COUNT(*) count FROM orders GROUP BY production_status');
 res.json({...totals,...customers,...revenue,recent,status});
}

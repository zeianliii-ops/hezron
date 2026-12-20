CREATE DATABASE IF NOT EXISTS sublimation_management_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sublimation_management_db;
CREATE TABLE users (
 id INT AUTO_INCREMENT PRIMARY KEY, full_name VARCHAR(150) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL, role ENUM('admin','staff','customer') NOT NULL DEFAULT 'customer',
 contact_number VARCHAR(40), address TEXT, is_active TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
CREATE TABLE customers (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL UNIQUE, full_name VARCHAR(150) NOT NULL,
 contact_number VARCHAR(40), email VARCHAR(190), address TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL, INDEX(email), INDEX(full_name)
);
CREATE TABLE product_categories(id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(100) UNIQUE NOT NULL);
INSERT IGNORE INTO product_categories(name) VALUES('Sublimation Jersey'),('T-Shirts'),('Polo Shirts'),('Sports Uniforms'),('Basketball Uniforms'),('Volleyball Uniforms'),('Hoodies'),('Lace'),('Lanyards'),('Plaques & Awards'),('Tarpaulin & Banners'),('Mugs & Tumblers'),('Customized Merchandise'),('Other Customized Products');
CREATE TABLE orders (
 id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, product_category VARCHAR(100) NOT NULL,
 product_description TEXT, quantity INT NOT NULL DEFAULT 1, size VARCHAR(100), material VARCHAR(120), color VARCHAR(100),
 design_specifications TEXT, special_instructions TEXT, deadline DATE, estimated_price DECIMAL(12,2) DEFAULT 0,
 down_payment DECIMAL(12,2) DEFAULT 0, remaining_balance DECIMAL(12,2) DEFAULT 0,
 payment_status ENUM('Unpaid','Partially Paid','Paid') DEFAULT 'Unpaid',
 production_status VARCHAR(100) DEFAULT 'Order Received', progress INT DEFAULT 0,
 created_by INT NULL, completed_at DATETIME NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(customer_id) REFERENCES customers(id), FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL,
 INDEX(production_status), INDEX(created_at)
);
CREATE TABLE order_items(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,product_name VARCHAR(150),quantity INT DEFAULT 1,unit_price DECIMAL(12,2) DEFAULT 0,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE);
CREATE TABLE design_files(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,uploaded_by INT NULL,original_name VARCHAR(255),stored_name VARCHAR(255),mime_type VARCHAR(100),file_size BIGINT,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,FOREIGN KEY(uploaded_by) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE design_requests(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,design_name VARCHAR(150),description TEXT,preferred_colors VARCHAR(255),logo_placement VARCHAR(255),status VARCHAR(50) DEFAULT 'Pending',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE);
CREATE TABLE design_approvals(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,design_file_id INT NULL,status ENUM('Pending','Approved','Revision Requested') DEFAULT 'Pending',customer_comment TEXT,reviewed_at DATETIME NULL,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,FOREIGN KEY(design_file_id) REFERENCES design_files(id) ON DELETE SET NULL);
CREATE TABLE production_stages(id INT AUTO_INCREMENT PRIMARY KEY,stage_name VARCHAR(100) UNIQUE NOT NULL,stage_order INT NOT NULL);
INSERT IGNORE INTO production_stages(stage_name,stage_order) VALUES('Order Received',1),('Order Confirmation',2),('Design Preparation',3),('Design Approval',4),('Printing Preparation',5),('Sublimation Printing',6),('Heat Press / Transfer',7),('Sewing and Assembly',8),('Quality Checking',9),('Packaging',10),('Ready for Pickup / Delivery',11),('Completed / Released',12);
CREATE TABLE production_history(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,stage VARCHAR(100),progress INT DEFAULT 0,updated_by INT NULL,notes TEXT,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,FOREIGN KEY(updated_by) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE inventory(id INT AUTO_INCREMENT PRIMARY KEY,material_name VARCHAR(150) NOT NULL,category VARCHAR(100),quantity DECIMAL(12,2) DEFAULT 0,unit VARCHAR(30),cost_per_unit DECIMAL(12,2) DEFAULT 0,supplier VARCHAR(150),reorder_level DECIMAL(12,2) DEFAULT 0,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE inventory_transactions(id INT AUTO_INCREMENT PRIMARY KEY,inventory_id INT NOT NULL,change_quantity DECIMAL(12,2),transaction_type ENUM('Stock In','Used','Adjustment'),notes TEXT,created_by INT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(inventory_id) REFERENCES inventory(id),FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE payments(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,amount DECIMAL(12,2) NOT NULL,payment_method ENUM('Cash','GCash','Bank Transfer','Other') DEFAULT 'Cash',reference_number VARCHAR(120),recorded_by INT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(order_id) REFERENCES orders(id),FOREIGN KEY(recorded_by) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE order_notes(id INT AUTO_INCREMENT PRIMARY KEY,order_id INT NOT NULL,user_id INT NULL,note TEXT NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE notifications(id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NULL,title VARCHAR(180),message TEXT,is_read TINYINT(1) DEFAULT 0,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE suggestions(id INT AUTO_INCREMENT PRIMARY KEY,customer_id INT NULL,order_id INT NULL,title VARCHAR(180),description TEXT,preferred_colors VARCHAR(255),logo_placement VARCHAR(255),status VARCHAR(40) DEFAULT 'Pending',staff_comment TEXT,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE SET NULL,FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE SET NULL);
CREATE TABLE activity_logs(id INT AUTO_INCREMENT PRIMARY KEY,user_id INT NULL,action VARCHAR(180),details TEXT,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL);

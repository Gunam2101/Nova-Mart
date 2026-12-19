CREATE TABLE `order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` text NOT NULL,
	`product_id` text NOT NULL,
	`product_name` text NOT NULL,
	`product_image` text NOT NULL,
	`unit_price` real NOT NULL,
	`quantity` integer NOT NULL,
	`line_total` real NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "order_items_unit_price_non_negative" CHECK("order_items"."unit_price" >= 0),
	CONSTRAINT "order_items_quantity_positive" CHECK("order_items"."quantity" >= 1),
	CONSTRAINT "order_items_line_total_non_negative" CHECK("order_items"."line_total" >= 0)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text NOT NULL,
	`delivery_address` text NOT NULL,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`pincode` text NOT NULL,
	`subtotal` real NOT NULL,
	`shipping_fee` real NOT NULL,
	`total` real NOT NULL,
	`status` text DEFAULT 'CONFIRMED' NOT NULL,
	`payment_method` text DEFAULT 'MOCK_PAYMENT' NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT "orders_subtotal_non_negative" CHECK("orders"."subtotal" >= 0),
	CONSTRAINT "orders_shipping_non_negative" CHECK("orders"."shipping_fee" >= 0),
	CONSTRAINT "orders_total_non_negative" CHECK("orders"."total" >= 0),
	CONSTRAINT "orders_status_valid" CHECK("orders"."status" IN ('CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_id_unique` ON `orders` (`order_id`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text NOT NULL,
	`price` real NOT NULL,
	`image` text NOT NULL,
	`category` text NOT NULL,
	`rating` real DEFAULT 4.5 NOT NULL,
	`stock` integer DEFAULT 0 NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`trending` integer DEFAULT false NOT NULL,
	`new_arrival` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT "products_price_non_negative" CHECK("products"."price" >= 0),
	CONSTRAINT "products_stock_non_negative" CHECK("products"."stock" >= 0),
	CONSTRAINT "products_rating_range" CHECK("products"."rating" >= 0 AND "products"."rating" <= 5),
	CONSTRAINT "products_category_valid" CHECK("products"."category" IN ('Electronics', 'Home & Living', 'Fashion', 'Accessories', 'Workspace'))
);

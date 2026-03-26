CREATE TABLE `hse_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`color` varchar(20),
	`icon` varchar(50),
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `hse_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `hse_categories_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `hse_plan_activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`planId` int NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`responsible` int NOT NULL,
	`deadline` varchar(10) NOT NULL,
	`status` enum('pending','in_progress','completed','overdue') NOT NULL DEFAULT 'pending',
	`priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `hse_plan_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hse_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`year` int NOT NULL,
	`title` text NOT NULL,
	`objectives` text,
	`activities` text,
	`status` enum('draft','approved','in_progress','completed') NOT NULL DEFAULT 'draft',
	`createdBy` int NOT NULL,
	`approvedBy` int,
	`approvalDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `hse_plans_id` PRIMARY KEY(`id`),
	CONSTRAINT `hse_plans_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `iso_compliance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`requirement` text NOT NULL,
	`section` varchar(50),
	`status` enum('compliant','non_compliant','partial','not_applicable') NOT NULL DEFAULT 'partial',
	`evidence` text,
	`responsible` int,
	`reviewDate` varchar(10),
	`nextReview` varchar(10),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `iso_compliance_id` PRIMARY KEY(`id`),
	CONSTRAINT `iso_compliance_code_unique` UNIQUE(`code`)
);

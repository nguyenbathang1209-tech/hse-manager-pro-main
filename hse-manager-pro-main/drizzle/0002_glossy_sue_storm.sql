CREATE TABLE `budgets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`title` text NOT NULL,
	`category` varchar(100) NOT NULL,
	`description` text,
	`plannedAmount` decimal(12,2) NOT NULL,
	`actualAmount` decimal(12,2) DEFAULT '0',
	`currency` varchar(10) DEFAULT 'USD',
	`status` enum('planned','approved','in_progress','completed','cancelled') NOT NULL DEFAULT 'planned',
	`fiscalYear` varchar(10) NOT NULL,
	`budgetPlanUrl` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `budgets_id` PRIMARY KEY(`id`),
	CONSTRAINT `budgets_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`category` varchar(100) NOT NULL,
	`version` varchar(20) NOT NULL DEFAULT '1.0',
	`fileUrl` text NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileSize` int,
	`mimeType` varchar(100),
	`effectiveDate` timestamp NOT NULL,
	`expiryDate` timestamp,
	`uploadedBy` int NOT NULL,
	`status` enum('draft','active','archived','expired') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `documents_id` PRIMARY KEY(`id`),
	CONSTRAINT `documents_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `inspections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`title` text NOT NULL,
	`area` varchar(255) NOT NULL,
	`type` enum('inspection','audit','walkthrough') NOT NULL,
	`checklist` text,
	`findings` text,
	`status` enum('planned','in_progress','completed','closed') NOT NULL DEFAULT 'planned',
	`inspectionDate` timestamp NOT NULL,
	`inspectedBy` int NOT NULL,
	`approvedBy` int,
	`approvalDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inspections_id` PRIMARY KEY(`id`),
	CONSTRAINT `inspections_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `regulations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`title` text NOT NULL,
	`regulationCode` varchar(100) NOT NULL,
	`description` text,
	`category` varchar(100) NOT NULL,
	`effectiveDate` timestamp NOT NULL,
	`expiryDate` timestamp,
	`summary` text,
	`applicableDepartments` text,
	`complianceStatus` enum('compliant','non_compliant','partial','not_applicable') NOT NULL DEFAULT 'compliant',
	`lastReviewDate` timestamp,
	`nextReviewDate` timestamp,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `regulations_id` PRIMARY KEY(`id`),
	CONSTRAINT `regulations_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`type` enum('daily','weekly','monthly') NOT NULL,
	`period` varchar(50) NOT NULL,
	`content` text,
	`status` enum('draft','submitted','completed') NOT NULL DEFAULT 'draft',
	`submittedBy` int,
	`submittedDate` timestamp,
	`dueDate` timestamp NOT NULL,
	`completedDate` timestamp,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `reports_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `trainingParticipants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`trainingId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('registered','attended','completed','failed','cancelled') NOT NULL DEFAULT 'registered',
	`completionDate` timestamp,
	`certificateIssueDate` timestamp,
	`certificateExpiryDate` timestamp,
	`certificateUrl` text,
	`score` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trainingParticipants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trainings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`trainer` varchar(255) NOT NULL,
	`trainingDate` timestamp NOT NULL,
	`duration` int,
	`location` varchar(255),
	`participants` text,
	`certificateTemplate` text,
	`certificateExpiry` int,
	`status` enum('planned','in_progress','completed','cancelled') NOT NULL DEFAULT 'planned',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trainings_id` PRIMARY KEY(`id`),
	CONSTRAINT `trainings_code_unique` UNIQUE(`code`)
);

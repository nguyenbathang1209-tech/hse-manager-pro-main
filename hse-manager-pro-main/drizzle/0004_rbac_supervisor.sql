ALTER TABLE `users` MODIFY COLUMN `role` ENUM('worker','supervisor','hse_manager','employee','manager') NOT NULL DEFAULT 'employee';
--> statement-breakpoint
UPDATE `users` SET `role` = 'employee' WHERE `role` = 'worker';
--> statement-breakpoint
UPDATE `users` SET `role` = 'manager' WHERE `role` = 'hse_manager';
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` ENUM('employee','supervisor','manager') NOT NULL DEFAULT 'employee';
--> statement-breakpoint
ALTER TABLE `users` ADD `supervisorId` int;
--> statement-breakpoint

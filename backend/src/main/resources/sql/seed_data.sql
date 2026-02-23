-- Idempotent seed data.
-- Admin accounts:
--   admin001 / admin1010 (general manager, all permissions)
--   admin002 / admin1010 (platform employee)
--   admin003 / admin1010 (platform employee)
-- User accounts:
--   user001 / user1010
--   user002 / user1010
--   user003 / user1010

INSERT INTO `universe_life_user_account`
(`id`,`username`,`password_hash`,`pay_password_hash`,`email`,`phone`,`wechat_open_id`,`avatar_url`,`credit_score`,`balance_amount`,`deleted`,`version`)
VALUES
  (1101,'admin001','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq',NULL,'admin001@ul.local','13900001101','wx_admin001','/api/files/avatar/admin001.png',120,5000.0000,0,0),
  (1102,'admin002','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq',NULL,'admin002@ul.local','13900001102','wx_admin002','/api/files/avatar/admin002.png',115,3000.0000,0,0),
  (1103,'admin003','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq',NULL,'admin003@ul.local','13900001103','wx_admin003','/api/files/avatar/admin003.png',115,3000.0000,0,0),
  (2101,'user001','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW',NULL,'18229923842@163.com','13800002101','wx_user001','/api/files/avatar/user001.png',105,1200.0000,0,0),
  (2102,'user002','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW',NULL,'18773802536@163.com','13800002102','wx_user002','/api/files/avatar/user002.png',104,900.0000,0,0),
  (2103,'user003','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW',NULL,'user003@ul.local','13800002103','wx_user003','/api/files/avatar/user003.png',103,600.0000,0,0)
ON DUPLICATE KEY UPDATE
  `password_hash`=VALUES(`password_hash`),
  `pay_password_hash`=VALUES(`pay_password_hash`),
  `email`=VALUES(`email`),
  `phone`=VALUES(`phone`),
  `wechat_open_id`=VALUES(`wechat_open_id`),
  `avatar_url`=VALUES(`avatar_url`),
  `credit_score`=VALUES(`credit_score`),
  `balance_amount`=VALUES(`balance_amount`),
  `deleted`=0;

INSERT INTO `universe_life_sys_role`
(`id`,`role_code`,`role_name`,`deleted`,`version`)
VALUES
  (13001,'SUPER_ADMIN','General Manager',0,0),
  (13002,'OPS','Platform Employee',0,0),
  (13004,'USER','Platform User',0,0)
ON DUPLICATE KEY UPDATE
  `role_name`=VALUES(`role_name`),
  `deleted`=0;

INSERT INTO `universe_life_sys_permission`
(`id`,`permission_code`,`permission_name`,`deleted`,`version`)
VALUES
  (14001,'DASHBOARD_VIEW','Dashboard View',0,0),
  (14002,'TASK_REVIEW','Task Review',0,0),
  (14003,'ORDER_MANAGE','Order Manage',0,0),
  (14004,'APPEAL_PROCESS','Appeal Process',0,0),
  (14005,'USER_VIEW','User View',0,0),
  (14006,'NOTIFICATION_MANAGE','Notification Manage',0,0),
  (14007,'ORG_MANAGE','Organization Manage',0,0),
  (14008,'FILE_MANAGE','File Manage',0,0),
  (14009,'CHAT_MANAGE','Chat Manage',0,0),
  (14010,'CAPTCHA_MANAGE','Captcha Manage',0,0)
ON DUPLICATE KEY UPDATE
  `permission_name`=VALUES(`permission_name`),
  `deleted`=0;

INSERT INTO `universe_life_sys_role_permission_rel`
(`id`,`role_id`,`permission_id`,`deleted`,`version`)
VALUES
  (15101,13001,14001,0,0),(15102,13001,14002,0,0),(15103,13001,14003,0,0),(15104,13001,14004,0,0),(15105,13001,14005,0,0),
  (15106,13001,14006,0,0),(15107,13001,14007,0,0),(15108,13001,14008,0,0),(15109,13001,14009,0,0),(15110,13001,14010,0,0),
  (15201,13002,14001,0,0),(15202,13002,14002,0,0),(15203,13002,14003,0,0),(15204,13002,14004,0,0),(15205,13002,14005,0,0),
  (15206,13002,14006,0,0),(15207,13002,14008,0,0),(15208,13002,14009,0,0),(15209,13002,14010,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_sys_user_role_rel`
(`id`,`user_id`,`role_id`,`deleted`,`version`)
VALUES
  (16101,1101,13001,0,0),
  (16102,1102,13002,0,0),
  (16103,1103,13002,0,0),
  (16104,2101,13004,0,0),
  (16105,2102,13004,0,0),
  (16106,2103,13004,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_org_department`
(`id`,`parent_id`,`department_name`,`leader_user_id`,`sort_no`,`deleted`,`version`)
VALUES
  (10101,0,'Platform HQ',1101,1,0,0),
  (10102,10101,'Operation Team A',1102,2,0,0),
  (10103,10101,'Operation Team B',1103,3,0,0)
ON DUPLICATE KEY UPDATE
  `department_name`=VALUES(`department_name`),
  `leader_user_id`=VALUES(`leader_user_id`),
  `sort_no`=VALUES(`sort_no`),
  `deleted`=0;

INSERT INTO `universe_life_org_department_user_rel`
(`id`,`department_id`,`user_id`,`deleted`,`version`)
VALUES
  (11101,10101,1101,0,0),
  (11102,10102,1102,0,0),
  (11103,10103,1103,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_org_department_role_rel`
(`id`,`department_id`,`role_code`,`deleted`,`version`)
VALUES
  (12101,10101,'SUPER_ADMIN',0,0),
  (12102,10102,'OPS',0,0),
  (12103,10103,'OPS',0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

-- Each user has one own demand.
INSERT INTO `universe_life_task_info`
(`id`,`publisher_user_id`,`title`,`description`,`category`,`reward_amount`,`deposit_amount`,`deadline`,`max_apply_count`,`current_apply_count`,`status`,`extra_info`,`deleted`,`version`)
VALUES
  (3101,2101,'User001 local photography task','Need 30 lifestyle photos for storefront feed','media',300.0000,150.0000,'2026-12-31 23:59:59',3,1,6,JSON_OBJECT('owner','user001'),0,0),
  (3102,2102,'User002 survey data cleanup','Need cleanup for 200 questionnaire records','data',240.0000,120.0000,'2026-12-25 23:59:59',2,1,6,JSON_OBJECT('owner','user002'),0,0),
  (3103,2103,'User003 short video subtitle','Need subtitle timing and proofreading','video',360.0000,180.0000,'2026-12-20 23:59:59',2,1,6,JSON_OBJECT('owner','user003'),0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `description`=VALUES(`description`),
  `status`=VALUES(`status`),
  `current_apply_count`=VALUES(`current_apply_count`),
  `deleted`=0;

-- Each user has one accepted order record as worker.
INSERT INTO `universe_life_trade_order`
(`id`,`task_id`,`publisher_user_id`,`worker_user_id`,`amount`,`status`,`apply_time`,`approve_time`,`submit_time`,`complete_time`,`deleted`,`version`)
VALUES
  (4101,3101,2101,2102,300.0000,2,'2026-02-10 09:00:00','2026-02-10 09:10:00',NULL,NULL,0,0),
  (4102,3102,2102,2103,240.0000,3,'2026-02-11 10:00:00','2026-02-11 10:15:00','2026-02-12 20:00:00',NULL,0,0),
  (4103,3103,2103,2101,360.0000,4,'2026-02-12 11:30:00','2026-02-12 11:45:00','2026-02-13 19:30:00',NULL,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `submit_time`=VALUES(`submit_time`),
  `complete_time`=VALUES(`complete_time`),
  `deleted`=0;

INSERT INTO `universe_life_trade_order_execution`
(`id`,`order_id`,`operator_user_id`,`execution_type`,`content`,`attachment_url`,`deleted`,`version`)
VALUES
  (4201,4101,2102,'PROGRESS','Initial draft uploaded','https://example.com/seed/4101-progress.png',0,0),
  (4202,4102,2103,'DELIVERY','Final data sheet uploaded','https://example.com/seed/4102-delivery.xlsx',0,0),
  (4203,4103,2101,'PROGRESS','Subtitle timeline submitted','https://example.com/seed/4103-progress.srt',0,0)
ON DUPLICATE KEY UPDATE
  `content`=VALUES(`content`),
  `attachment_url`=VALUES(`attachment_url`),
  `deleted`=0;

INSERT INTO `universe_life_trade_appeal`
(`id`,`order_id`,`applicant_user_id`,`appeal_type`,`reason`,`evidence_urls`,`status`,`process_result`,`process_note`,`deleted`,`version`)
VALUES
  (5101,4102,2102,'QUALITY','Need platform review for delivery quality','https://example.com/seed/appeal-5101.png',0,NULL,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `process_result`=VALUES(`process_result`),
  `process_note`=VALUES(`process_note`),
  `deleted`=0;

INSERT INTO `universe_life_payment_record`
(`id`,`user_id`,`order_id`,`payment_type`,`biz_type`,`amount`,`status`,`deleted`,`version`)
VALUES
  (6101,2101,4101,'WECHAT','DEPOSIT_OR_BALANCE',150.0000,'SUCCESS',0,0),
  (6102,2102,4102,'ALIPAY','DEPOSIT_OR_BALANCE',120.0000,'SUCCESS',0,0),
  (6103,2103,4103,'BALANCE','DEPOSIT_OR_BALANCE',180.0000,'PROCESSING',0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `amount`=VALUES(`amount`),
  `deleted`=0;

INSERT INTO `universe_life_chat_message`
(`id`,`session_id`,`sender_id`,`content`,`seq`,`deleted`,`version`)
VALUES
  (7101,'task_3101',2101,'Please prioritize storefront style',1,0,0),
  (7102,'task_3101',2102,'Confirmed, draft tonight',2,0,0),
  (7103,'task_3102',2102,'Data format template attached',1,0,0),
  (7104,'task_3102',2103,'Received and processing',2,0,0),
  (7105,'task_3103',2103,'Need subtitle style guideline',1,0,0),
  (7106,'task_3103',2101,'Guideline sent in attachment',2,0,0)
ON DUPLICATE KEY UPDATE
  `content`=VALUES(`content`),
  `seq`=VALUES(`seq`),
  `deleted`=0;

INSERT INTO `universe_life_chat_session_view`
(`id`,`session_id`,`user_id`,`top_flag`,`mute_flag`,`last_read_seq`,`last_message`,`last_message_time`,`deleted_view`,`deleted`,`version`)
VALUES
  (8101,'task_3101',2101,0,0,2,'Confirmed, draft tonight','2026-02-10 20:00:00',0,0,0),
  (8102,'task_3101',2102,0,0,2,'Confirmed, draft tonight','2026-02-10 20:00:00',0,0,0),
  (8103,'task_3102',2102,0,0,2,'Received and processing','2026-02-11 20:30:00',0,0,0),
  (8104,'task_3102',2103,0,0,2,'Received and processing','2026-02-11 20:30:00',0,0,0),
  (8105,'task_3103',2103,0,0,2,'Guideline sent in attachment','2026-02-12 18:30:00',0,0,0),
  (8106,'task_3103',2101,0,0,2,'Guideline sent in attachment','2026-02-12 18:30:00',0,0,0)
ON DUPLICATE KEY UPDATE
  `last_read_seq`=VALUES(`last_read_seq`),
  `last_message`=VALUES(`last_message`),
  `last_message_time`=VALUES(`last_message_time`),
  `deleted_view`=0,
  `deleted`=0;

INSERT INTO `universe_life_common_notification`
(`id`,`user_id`,`title`,`content`,`read_flag`,`read_time`,`deleted`,`version`)
VALUES
  (9101,2101,'Order update','Order 4103 moved to PAYMENT stage',0,NULL,0,0),
  (9102,2102,'Order in progress','Order 4101 is in PROGRESS',1,'2026-02-11 10:00:00',0,0),
  (9103,2103,'Submission waiting','Order 4102 is waiting confirmation',0,NULL,0,0),
  (9104,1102,'Appeal queue','Appeal 5101 is waiting for processing',0,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `content`=VALUES(`content`),
  `read_flag`=VALUES(`read_flag`),
  `read_time`=VALUES(`read_time`),
  `deleted`=0;

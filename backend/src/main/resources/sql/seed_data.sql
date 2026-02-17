-- Idempotent seed data for all business tables.
-- Safe to run repeatedly.

INSERT INTO `universe_life_user_account`
(`id`,`username`,`password_hash`,`email`,`phone`,`wechat_open_id`,`avatar_url`,`credit_score`,`deleted`,`version`)
VALUES
  (1001,'seed_admin','$2a$10$7EqJtq98hPqEX7fNZaFWoO.jU9Aq9YvM8j4uW8Y8vP8Qv0Sx4Q6lS','seed_admin@ul.local','13800001001','wx_seed_admin_1001','/api/files/avatar/seed_admin.png',120,0,0),
  (1002,'seed_publisher','$2a$10$7EqJtq98hPqEX7fNZaFWoO.jU9Aq9YvM8j4uW8Y8vP8Qv0Sx4Q6lS','seed_pub@ul.local','13800001002',NULL,'/api/files/avatar/seed_pub.png',110,0,0),
  (1003,'seed_worker','$2a$10$7EqJtq98hPqEX7fNZaFWoO.jU9Aq9YvM8j4uW8Y8vP8Qv0Sx4Q6lS','seed_worker@ul.local','13800001003',NULL,'/api/files/avatar/seed_worker.png',105,0,0)
ON DUPLICATE KEY UPDATE
  `username`=VALUES(`username`),
  `email`=VALUES(`email`),
  `phone`=VALUES(`phone`),
  `wechat_open_id`=VALUES(`wechat_open_id`),
  `avatar_url`=VALUES(`avatar_url`),
  `credit_score`=VALUES(`credit_score`),
  `deleted`=0;

INSERT INTO `universe_life_task_info`
(`id`,`publisher_user_id`,`title`,`description`,`category`,`reward_amount`,`deposit_amount`,`deadline`,`max_apply_count`,`current_apply_count`,`status`,`extra_info`,`deleted`,`version`)
VALUES
  (2001,1002,'校园海报设计','为社团活动设计海报，含源文件。','design',300.0000,150.0000,'2026-12-31 23:59:59',3,1,2,JSON_OBJECT('priority','high','channel','campus'),0,0),
  (2002,1002,'企业问卷收集','收集并整理50份有效问卷。','enterprise',500.0000,250.0000,'2026-11-30 23:59:59',5,2,3,JSON_OBJECT('priority','normal','channel','online'),0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `description`=VALUES(`description`),
  `status`=VALUES(`status`),
  `current_apply_count`=VALUES(`current_apply_count`),
  `deleted`=0;

INSERT INTO `universe_life_trade_order`
(`id`,`task_id`,`publisher_user_id`,`worker_user_id`,`amount`,`status`,`apply_time`,`approve_time`,`submit_time`,`complete_time`,`deleted`,`version`)
VALUES
  (3001,2001,1002,1003,300.0000,4,'2026-02-01 10:00:00','2026-02-01 10:10:00','2026-02-02 18:00:00','2026-02-03 09:00:00',0,0),
  (3002,2002,1002,1001,500.0000,2,'2026-02-05 09:30:00','2026-02-05 09:45:00',NULL,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `submit_time`=VALUES(`submit_time`),
  `complete_time`=VALUES(`complete_time`),
  `deleted`=0;

INSERT INTO `universe_life_trade_order_execution`
(`id`,`order_id`,`operator_user_id`,`execution_type`,`content`,`attachment_url`,`deleted`,`version`)
VALUES
  (4001,3001,1003,'PROGRESS','完成初稿并提交预览图。','https://example.com/seed/progress-4001.png',0,0),
  (4002,3001,1003,'DELIVERY','交付最终源文件与导出文件。','https://example.com/seed/delivery-4002.zip',0,0)
ON DUPLICATE KEY UPDATE
  `content`=VALUES(`content`),
  `attachment_url`=VALUES(`attachment_url`),
  `deleted`=0;

INSERT INTO `universe_life_trade_appeal`
(`id`,`order_id`,`applicant_user_id`,`appeal_type`,`reason`,`evidence_urls`,`status`,`process_result`,`process_note`,`deleted`,`version`)
VALUES
  (5001,3002,1001,'DELAY','发布方反馈过慢，影响交付节奏。','https://example.com/seed/appeal-5001-1.png',1,'SUPPORTED','平台判定申诉成立，要求双方重新约定时间。',0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `process_result`=VALUES(`process_result`),
  `process_note`=VALUES(`process_note`),
  `deleted`=0;

INSERT INTO `universe_life_payment_record`
(`id`,`user_id`,`order_id`,`payment_type`,`biz_type`,`amount`,`status`,`deleted`,`version`)
VALUES
  (6001,1002,3001,'WECHAT','DEPOSIT',150.0000,'SUCCESS',0,0),
  (6002,1001,3002,'ALIPAY','BALANCE',500.0000,'PROCESSING',0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `amount`=VALUES(`amount`),
  `deleted`=0;

INSERT INTO `universe_life_chat_message`
(`id`,`session_id`,`sender_id`,`content`,`seq`,`deleted`,`version`)
VALUES
  (7001,'task_2001',1002,'你好，任务细节请按文档执行。',1,0,0),
  (7002,'task_2001',1003,'收到，今晚提交第一版。',2,0,0)
ON DUPLICATE KEY UPDATE
  `content`=VALUES(`content`),
  `seq`=VALUES(`seq`),
  `deleted`=0;

INSERT INTO `universe_life_chat_session_view`
(`id`,`session_id`,`user_id`,`top_flag`,`mute_flag`,`last_read_seq`,`last_message`,`last_message_time`,`deleted_view`,`deleted`,`version`)
VALUES
  (8001,'task_2001',1002,1,0,2,'收到，今晚提交第一版。','2026-02-10 20:00:00',0,0,0),
  (8002,'task_2001',1003,0,0,2,'收到，今晚提交第一版。','2026-02-10 20:00:00',0,0,0)
ON DUPLICATE KEY UPDATE
  `top_flag`=VALUES(`top_flag`),
  `mute_flag`=VALUES(`mute_flag`),
  `last_read_seq`=VALUES(`last_read_seq`),
  `last_message`=VALUES(`last_message`),
  `last_message_time`=VALUES(`last_message_time`),
  `deleted_view`=0,
  `deleted`=0;

INSERT INTO `universe_life_common_notification`
(`id`,`user_id`,`title`,`content`,`read_flag`,`read_time`,`deleted`,`version`)
VALUES
  (9001,1002,'订单状态更新','订单3001已完成，请确认结算。',1,'2026-02-03 10:00:00',0,0),
  (9002,1003,'新任务提醒','你有一个新的任务申请待处理。',0,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `content`=VALUES(`content`),
  `read_flag`=VALUES(`read_flag`),
  `read_time`=VALUES(`read_time`),
  `deleted`=0;

INSERT INTO `universe_life_org_department`
(`id`,`parent_id`,`department_name`,`leader_user_id`,`sort_no`,`deleted`,`version`)
VALUES
  (10001,0,'平台运营中心',1001,1,0,0),
  (10002,10001,'任务审核组',1002,2,0,0)
ON DUPLICATE KEY UPDATE
  `department_name`=VALUES(`department_name`),
  `leader_user_id`=VALUES(`leader_user_id`),
  `sort_no`=VALUES(`sort_no`),
  `deleted`=0;

INSERT INTO `universe_life_org_department_user_rel`
(`id`,`department_id`,`user_id`,`deleted`,`version`)
VALUES
  (11001,10001,1001,0,0),
  (11002,10002,1002,0,0),
  (11003,10002,1003,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_org_department_role_rel`
(`id`,`department_id`,`role_code`,`deleted`,`version`)
VALUES
  (12001,10001,'ADMIN',0,0),
  (12002,10002,'AUDITOR',0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_sys_role`
(`id`,`role_code`,`role_name`,`deleted`,`version`)
VALUES
  (13001,'SUPER_ADMIN','Super Administrator',0,0),
  (13002,'OPS','Operations',0,0),
  (13003,'AUDITOR','Auditor',0,0),
  (13004,'USER','User',0,0)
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
  (15001,13001,14001,0,0),
  (15002,13001,14002,0,0),
  (15003,13001,14003,0,0),
  (15004,13001,14004,0,0),
  (15005,13001,14005,0,0),
  (15006,13001,14006,0,0),
  (15007,13002,14001,0,0),
  (15008,13002,14003,0,0),
  (15009,13002,14006,0,0),
  (15010,13003,14002,0,0),
  (15011,13003,14004,0,0),
  (15012,13001,14007,0,0),
  (15013,13001,14008,0,0),
  (15014,13001,14009,0,0),
  (15015,13001,14010,0,0),
  (15016,13002,14007,0,0),
  (15017,13002,14008,0,0),
  (15018,13002,14009,0,0),
  (15019,13002,14010,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_sys_user_role_rel`
(`id`,`user_id`,`role_id`,`deleted`,`version`)
VALUES
  (16001,1001,13001,0,0),
  (16002,1002,13002,0,0),
  (16003,1003,13004,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

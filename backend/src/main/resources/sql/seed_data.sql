-- Idempotent seed data.
-- Admin accounts:
--   admin001 / admin1010 (general manager, all permissions)
--   admin002 / admin1010 (platform employee)
--   admin003 / admin1010 (platform employee)
--   admin004 / admin1010 (platform employee)
-- User accounts:
--   user001 / user1010
--   user002 / user1010
--   user003 / user1010
--   user004 / user1010
--   user005 / user1010

-- ============================================
-- 1. USER ACCOUNT - 用户账号表 (6个账号: 3管理员 + 5普通用户)
-- ============================================
INSERT INTO `universe_life_user_account`
(`id`,`username`,`password_hash`,`pay_password_hash`,`email`,`phone`,`wechat_open_id`,`avatar_url`,`credit_score`,`balance_amount`,`deleted`,`version`)
VALUES
  -- 管理员账号 (密码: admin1010)
  (1101,'admin001','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','admin001@ul.local','13900001101','wx_admin001','/api/files/avatar/admin001.png',120,5000.0000,0,0),
  (1102,'admin002','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','admin002@ul.local','13900001102','wx_admin002','/api/files/avatar/admin002.png',115,3000.0000,0,0),
  (1103,'admin003','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','admin003@ul.local','13900001103','wx_admin003','/api/files/avatar/admin003.png',115,3000.0000,0,0),
  (1104,'admin004','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','$2a$10$bAJ7oPCCoRhCBIj8fRiVkeaf5Uvtq5nS7MB.3v.NaJu78DBJtTGUq','admin004@ul.local','13900001104','wx_admin004','/api/files/avatar/admin004.png',110,2500.0000,0,0),
  -- 普通用户账号 (密码: user1010)
  (2101,'user001','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','user001@ul.local','13800002101','wx_user001','/api/files/avatar/user001.png',105,1200.0000,0,0),
  (2102,'user002','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','user002@ul.local','13800002102','wx_user002','/api/files/avatar/user002.png',104,900.0000,0,0),
  (2103,'user003','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','user003@ul.local','13800002103','wx_user003','/api/files/avatar/user003.png',103,600.0000,0,0),
  (2104,'user004','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','user004@ul.local','13800002104','wx_user004','/api/files/avatar/user004.png',102,800.0000,0,0),
  (2105,'user005','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','$2a$10$2tihAA4fldF6J4/Iasp8kO3VN6wC40HxU2ffJEjZQvAnOG/gE2UsW','user005@ul.local','13800002105','wx_user005','/api/files/avatar/user005.png',101,500.0000,0,0)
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
  (16104,1104,13002,0,0),
  (16105,2101,13004,0,0),
  (16106,2102,13004,0,0),
  (16107,2103,13004,0,0),
  (16108,2104,13004,0,0),
  (16109,2105,13004,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

-- ============================================
-- 3. ORGANIZATION - 组织架构表 (扩展多级部门结构)
-- ============================================
INSERT INTO `universe_life_org_department`
(`id`,`parent_id`,`department_name`,`leader_user_id`,`sort_no`,`deleted`,`version`)
VALUES
  -- 第一层: 总部
  (10101,0,'Platform HQ',1101,1,0,0),
  -- 第二层: 运营部门 (parent=10101)
  (10102,10101,'Operation Team A',1102,2,0,0),
  (10103,10101,'Operation Team B',1103,3,0,0),
  (10104,10101,'Operation Team C',1104,4,0,0),
  -- 第三层: 子部门 (parent=10102)
  (10201,10102,'Quality Assurance',2101,1,0,0),
  (10202,10102,'Customer Support',2102,2,0,0),
  -- 第三层: 子部门 (parent=10103)
  (10203,10103,'Data Analysis',2103,1,0,0),
  (10204,10103,'Content Review',2104,2,0,0),
  -- 第三层: 子部门 (parent=10104)
  (10205,10104,'Technical Support',2105,1,0,0),
  (10206,10104,'Financial Audit',1101,2,0,0)
ON DUPLICATE KEY UPDATE
  `department_name`=VALUES(`department_name`),
  `leader_user_id`=VALUES(`leader_user_id`),
  `sort_no`=VALUES(`sort_no`),
  `deleted`=0;

INSERT INTO `universe_life_org_department_user_rel`
(`id`,`department_id`,`user_id`,`deleted`,`version`)
VALUES
  -- 总部成员
  (11101,10101,1101,0,0),
  (11102,10102,1102,0,0),
  (11103,10103,1103,0,0),
  (11104,10104,1104,0,0),
  -- Operation Team A 子部门成员
  (11105,10201,2101,0,0),
  (11106,10201,2102,0,0),
  (11107,10202,2103,0,0),
  (11108,10202,2104,0,0),
  -- Operation Team B 子部门成员
  (11109,10203,2101,0,0),
  (11110,10203,2105,0,0),
  (11111,10204,2102,0,0),
  (11112,10204,2103,0,0),
  -- Operation Team C 子部门成员
  (11113,10205,2104,0,0),
  (11114,10205,2105,0,0),
  (11115,10206,1101,0,0),
  (11116,10206,1102,0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

INSERT INTO `universe_life_org_department_role_rel`
(`id`,`department_id`,`role_code`,`deleted`,`version`)
VALUES
  -- 总部角色
  (12101,10101,'SUPER_ADMIN',0,0),
  -- 运营部门角色
  (12102,10102,'OPS',0,0),
  (12103,10103,'OPS',0,0),
  (12104,10104,'OPS',0,0),
  -- 子部门角色 (QA团队)
  (12105,10201,'USER',0,0),
  (12106,10201,'TASK_REVIEW',0,0),
  -- 子部门角色 (客服团队)
  (12107,10202,'USER',0,0),
  (12108,10202,'APPEAL_PROCESS',0,0),
  -- 子部门角色 (数据分析)
  (12109,10203,'USER',0,0),
  (12110,10203,'DASHBOARD_VIEW',0,0),
  -- 子部门角色 (内容审核)
  (12111,10204,'USER',0,0),
  (12112,10204,'TASK_REVIEW',0,0),
  -- 子部门角色 (技术支持)
  (12113,10205,'USER',0,0),
  (12114,10205,'FILE_MANAGE',0,0),
  -- 子部门角色 (财务审计)
  (12115,10206,'SUPER_ADMIN',0,0),
  (12116,10206,'ORDER_MANAGE',0,0)
ON DUPLICATE KEY UPDATE
  `deleted`=0;

-- ============================================
-- 4. TASK INFO - 任务信息表 (覆盖所有8种状态)
-- ============================================
-- TaskStatus: PENDING_AUDIT(0), REJECTED(1), WAIT_PAY(2), RECRUITING(3), IN_PROGRESS(4), WAIT_CONFIRM(5), COMPLETED(6), CANCELED(7)
INSERT INTO `universe_life_task_info`
(`id`,`publisher_user_id`,`title`,`description`,`category`,`reward_amount`,`deposit_amount`,`deadline`,`max_apply_count`,`current_apply_count`,`status`,`extra_info`,`deleted`,`version`)
VALUES
  -- user001 发布的任务 (覆盖各种状态)
  (3101,2101,'Local photography for storefront','Need 30 lifestyle photos for storefront feed','media',300.0000,150.0000,'2026-12-31 23:59:59',3,1,6,JSON_OBJECT('owner','user001'),0,0),
  (3102,2101,'Logo design project','Design a modern logo for coffee shop','design',500.0000,250.0000,'2026-12-25 23:59:59',2,0,0,JSON_OBJECT('owner','user001'),0,0),
  (3103,2101,'Rejected content writing task','Write blog articles about technology','writing',400.0000,200.0000,'2026-12-20 23:59:59',5,0,1,JSON_OBJECT('owner','user001','reject_reason','Content not suitable'),0,0),
  (3104,2101,'Website development','Build a company website with 5 pages','development',2000.0000,1000.0000,'2026-12-30 23:59:59',2,0,2,JSON_OBJECT('owner','user001'),0,0),
  (3105,2101,'Video editing project','Edit 10 short videos for TikTok','video',800.0000,400.0000,'2026-12-28 23:59:59',4,0,3,JSON_OBJECT('owner','user001'),0,0),
  (3106,2101,'Translation task EN to CN','Translate 50 pages of business documents','translation',1200.0000,600.0000,'2026-12-15 23:59:59',3,2,4,JSON_OBJECT('owner','user001'),0,0),
  (3107,2101,'Data entry task','Enter 1000 records into spreadsheet','data',600.0000,300.0000,'2026-12-10 23:59:59',2,1,5,JSON_OBJECT('owner','user001'),0,0),
  (3108,2101,'Canceled survey project','Collect customer feedback survey','research',350.0000,175.0000,'2026-11-30 23:59:59',10,0,7,JSON_OBJECT('owner','user001','cancel_reason','Budget cut'),0,0),
  
  -- user002 发布的任务
  (3201,2102,'Survey data cleanup','Need cleanup for 200 questionnaire records','data',240.0000,120.0000,'2026-12-25 23:59:59',2,1,6,JSON_OBJECT('owner','user002'),0,0),
  (3202,2102,'Mobile app UI design','Design UI for iOS and Android apps','design',1500.0000,750.0000,'2026-12-22 23:59:59',3,0,0,JSON_OBJECT('owner','user002'),0,0),
  (3203,2102,'Rejected voice over task','Record voice for audiobook','media',600.0000,300.0000,'2026-12-18 23:59:59',2,0,1,JSON_OBJECT('owner','user002'),0,0),
  (3204,2102,'E-commerce product photos','Take photos for 50 products','media',1000.0000,500.0000,'2026-12-28 23:59:59',3,0,3,JSON_OBJECT('owner','user002'),0,0),
  (3205,2102,'Social media management','Manage Instagram and Facebook for 1 month','marketing',900.0000,450.0000,'2026-12-31 23:59:59',2,1,4,JSON_OBJECT('owner','user002'),0,0),
  (3206,2102,'Completed SEO optimization','Optimize website SEO ranking','marketing',700.0000,350.0000,'2026-12-05 23:59:59',1,1,6,JSON_OBJECT('owner','user002'),0,0),
  
  -- user003 发布的任务
  (3301,2103,'Short video subtitle','Need subtitle timing and proofreading','video',360.0000,180.0000,'2026-12-20 23:59:59',2,1,6,JSON_OBJECT('owner','user003'),0,0),
  (3302,2103,'Waiting pay for animation','Create 2D animation for product intro','video',2500.0000,1250.0000,'2026-12-24 23:59:59',2,0,2,JSON_OBJECT('owner','user003'),0,0),
  (3303,2103,'In progress 3D modeling','3D model for game character','design',1800.0000,900.0000,'2026-12-12 23:59:59',2,1,4,JSON_OBJECT('owner','user003'),0,0),
  (3304,2103,'Completed Python script','Write Python automation script','development',450.0000,225.0000,'2026-12-08 23:59:59',3,2,6,JSON_OBJECT('owner','user003'),0,0),
  
  -- user004 发布的任务
  (3401,2104,'Audio transcription','Transcribe 5 hours of interviews','data',500.0000,250.0000,'2026-12-16 23:59:59',4,0,3,JSON_OBJECT('owner','user004'),0,0),
  (3402,2104,'Resume writing service','Write professional resumes','writing',200.0000,100.0000,'2026-12-14 23:59:59',5,0,0,JSON_OBJECT('owner','user004'),0,0),
  (3403,2104,'PowerPoint design','Create presentation slides','design',350.0000,175.0000,'2026-12-11 23:59:59',3,0,7,JSON_OBJECT('owner','user004'),0,0),
  
  -- user005 发布的任务
  (3501,2105,'Market research report','Research on local market trends','research',800.0000,400.0000,'2026-12-19 23:59:59',2,0,3,JSON_OBJECT('owner','user005'),0,0),
  (3502,2105,'Customer service training','Design training materials','training',550.0000,275.0000,'2026-12-13 23:59:59',3,0,0,JSON_OBJECT('owner','user005'),0,0),
  (3503,2105,'Canceled flyer design','Design promotional flyers','design',180.0000,90.0000,'2026-11-25 23:59:59',4,0,7,JSON_OBJECT('owner','user005'),0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `description`=VALUES(`description`),
  `status`=VALUES(`status`),
  `current_apply_count`=VALUES(`current_apply_count`),
  `deleted`=0;

-- ============================================
-- 5. TRADE ORDER - 交易订单表 (覆盖所有10种状态)
-- ============================================
-- OrderStatus: WAIT_APPROVAL(0), REJECTED(1), IN_PROGRESS(2), WAIT_CONFIRM(3), WAIT_RECEIVE(4), COMPLETED(5), DISPUTING(6), CANCELED(7), ABANDONED(8), WAIT_PAY(9)
INSERT INTO `universe_life_trade_order`
(`id`,`task_id`,`publisher_user_id`,`worker_user_id`,`amount`,`status`,`apply_time`,`approve_time`,`submit_time`,`complete_time`,`deleted`,`version`)
VALUES
  -- user001 作为发布者的订单
  (4101,3106,2101,2102,600.0000,0,'2026-02-15 09:00:00',NULL,NULL,NULL,0,0),
  (4102,3105,2101,2103,400.0000,1,'2026-02-15 10:00:00','2026-02-15 10:30:00',NULL,NULL,0,0),
  (4103,3106,2101,2104,600.0000,2,'2026-02-10 09:00:00','2026-02-10 09:10:00',NULL,NULL,0,0),
  (4104,3107,2101,2102,300.0000,3,'2026-02-08 11:00:00','2026-02-08 11:15:00','2026-02-09 20:00:00',NULL,0,0),
  (4105,3101,2101,2105,300.0000,4,'2026-02-05 14:00:00','2026-02-05 14:20:00','2026-02-06 18:00:00',NULL,0,0),
  (4106,3101,2101,2103,300.0000,5,'2026-02-01 09:00:00','2026-02-01 09:30:00','2026-02-02 20:00:00','2026-02-03 10:00:00',0,0),
  (4107,3106,2101,2102,600.0000,6,'2026-02-12 16:00:00','2026-02-12 16:30:00','2026-02-13 22:00:00',NULL,0,0),
  (4108,3105,2101,2104,400.0000,7,'2026-02-14 10:00:00',NULL,NULL,NULL,0,0),
  (4109,3107,2101,2105,300.0000,8,'2026-01-15 09:00:00','2026-01-15 09:30:00',NULL,NULL,0,0),
  (4110,3104,2101,2102,1000.0000,9,'2026-02-16 08:00:00',NULL,NULL,NULL,0,0),
  
  -- user002 作为发布者的订单
  (4201,3204,2102,2101,500.0000,2,'2026-02-11 10:00:00','2026-02-11 10:15:00',NULL,NULL,0,0),
  (4202,3205,2102,2103,450.0000,3,'2026-02-09 13:00:00','2026-02-09 13:20:00','2026-02-10 19:00:00',NULL,0,0),
  (4203,3201,2102,2104,240.0000,5,'2026-02-03 15:00:00','2026-02-03 15:30:00','2026-02-04 21:00:00','2026-02-05 09:00:00',0,0),
  (4204,3204,2102,2105,500.0000,6,'2026-02-13 11:00:00','2026-02-13 11:30:00','2026-02-14 20:00:00',NULL,0,0),
  (4205,3202,2102,2101,750.0000,0,'2026-02-17 09:00:00',NULL,NULL,NULL,0,0),
  (4206,3206,2102,2103,350.0000,5,'2026-02-02 16:00:00','2026-02-02 16:30:00','2026-02-03 18:00:00','2026-02-04 10:00:00',0,0),
  
  -- user003 作为发布者的订单
  (4301,3303,2103,2101,900.0000,2,'2026-02-12 11:30:00','2026-02-12 11:45:00',NULL,NULL,0,0),
  (4302,3301,2103,2102,180.0000,5,'2026-02-04 10:00:00','2026-02-04 10:30:00','2026-02-05 20:00:00','2026-02-06 09:00:00',0,0),
  (4303,3304,2103,2104,225.0000,5,'2026-02-06 14:00:00','2026-02-06 14:30:00','2026-02-07 16:00:00','2026-02-08 10:00:00',0,0),
  (4304,3302,2103,2105,1250.0000,9,'2026-02-16 13:00:00',NULL,NULL,NULL,0,0),
  
  -- user004 作为发布者的订单
  (4401,3401,2104,2101,250.0000,2,'2026-02-13 09:00:00','2026-02-13 09:30:00',NULL,NULL,0,0),
  (4402,3401,2104,2103,250.0000,0,'2026-02-18 10:00:00',NULL,NULL,NULL,0,0),
  
  -- user005 作为发布者的订单
  (4501,3501,2105,2101,400.0000,3,'2026-02-10 15:00:00','2026-02-10 15:30:00','2026-02-11 21:00:00',NULL,0,0),
  (4502,3501,2105,2102,400.0000,0,'2026-02-19 11:00:00',NULL,NULL,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `apply_time`=VALUES(`apply_time`),
  `approve_time`=VALUES(`approve_time`),
  `submit_time`=VALUES(`submit_time`),
  `complete_time`=VALUES(`complete_time`),
  `deleted`=0;

-- ============================================
-- 6. TRADE ORDER EXECUTION - 订单执行记录表
-- ============================================
INSERT INTO `universe_life_trade_order_execution`
(`id`,`order_id`,`operator_user_id`,`execution_type`,`content`,`attachment_url`,`deleted`,`version`)
VALUES
  -- Order 4103 (IN_PROGRESS) - user001 发布的订单, user004 承接
  (4201,4103,2104,'PROGRESS','Started data entry, 200 records completed','https://example.com/seed/4103-progress.xlsx',0,0),
  (4202,4103,2104,'PROGRESS','400 records completed, half way done','https://example.com/seed/4103-progress-2.xlsx',0,0),
  
  -- Order 4105 (WAIT_RECEIVE) - user001 发布的订单, user005 承接并提交
  (4203,4105,2105,'PROGRESS','Initial draft uploaded for review','https://example.com/seed/4105-draft.png',0,0),
  (4204,4105,2105,'DELIVERY','Final deliverables package submitted','https://example.com/seed/4105-final.zip',0,0),
  
  -- Order 4106 (COMPLETED) - user001 发布的订单, user003 承接并完成
  (4205,4106,2103,'PROGRESS','First batch of photos delivered','https://example.com/seed/4106-batch1.zip',0,0),
  (4206,4106,2103,'PROGRESS','Second batch with edits','https://example.com/seed/4106-batch2.zip',0,0),
  (4207,4106,2103,'DELIVERY','Final all photos with retouching','https://example.com/seed/4106-final.zip',0,0),
  
  -- Order 4201 (IN_PROGRESS) - user002 发布的订单, user001 承接
  (4208,4201,2101,'PROGRESS','Product photo shoot completed','https://example.com/seed/4201-photos.zip',0,0),
  
  -- Order 4202 (WAIT_CONFIRM) - user002 发布的订单, user003 承接并提交
  (4209,4202,2103,'PROGRESS','Social media content calendar prepared','https://example.com/seed/4202-calendar.xlsx',0,0),
  (4210,4202,2103,'DELIVERY','Full month management report submitted','https://example.com/seed/4202-report.pdf',0,0),
  
  -- Order 4203 (COMPLETED) - user002 发布的订单, user004 承接
  (4211,4203,2104,'PROGRESS','50% of data cleanup done','https://example.com/seed/4203-progress.csv',0,0),
  (4212,4203,2104,'DELIVERY','All 200 records cleaned and validated','https://example.com/seed/4203-final.csv',0,0),
  
  -- Order 4301 (IN_PROGRESS) - user003 发布的订单, user001 承接
  (4213,4301,2101,'PROGRESS','3D model base structure completed','https://example.com/seed/4301-base.obj',0,0),
  
  -- Order 4302 (COMPLETED) - user003 发布的订单, user002 承接
  (4214,4302,2102,'PROGRESS','Subtitle timing draft finished','https://example.com/seed/4302-draft.srt',0,0),
  (4215,4302,2102,'DELIVERY','Final synced subtitles delivered','https://example.com/seed/4302-final.srt',0,0),
  
  -- Order 4401 (IN_PROGRESS) - user004 发布的订单, user001 承接
  (4216,4401,2101,'PROGRESS','2 hours of audio transcribed','https://example.com/seed/4401-part1.txt',0,0)
ON DUPLICATE KEY UPDATE
  `content`=VALUES(`content`),
  `attachment_url`=VALUES(`attachment_url`),
  `deleted`=0;

-- ============================================
-- 7. TRADE APPEAL - 交易申诉表 (覆盖所有3种状态)
-- ============================================
-- AppealStatus: WAIT_PROCESSING(0), PROCESSING(1), COMPLETED(2)
INSERT INTO `universe_life_trade_appeal`
(`id`,`order_id`,`applicant_user_id`,`appeal_type`,`reason`,`evidence_urls`,`status`,`assigned_staff_user_id`,`requirement_amount`,`actual_paid_amount`,`process_result`,`process_note`,`deleted`,`version`)
VALUES
  -- WAIT_PROCESSING (状态 0) - 待处理申诉
  (5101,4107,2102,'QUALITY','Delivered photos do not meet quality requirements, blurry images','https://example.com/seed/appeal-5101-1.png,https://example.com/seed/appeal-5101-2.png',0,1102,600.0000,NULL,NULL,NULL,0,0),
  (5102,4204,2103,'DELIVERY','Missing some content from requirements','https://example.com/seed/appeal-5102.pdf',0,1103,450.0000,NULL,NULL,NULL,0,0),
  (5103,4401,2101,'TIMEOUT','Requester not responding to messages for 3 days','https://example.com/seed/appeal-5103-chat.png',0,1102,250.0000,NULL,NULL,NULL,0,0),
  
  -- PROCESSING (状态 1) - 处理中申诉
  (5104,4203,2103,'QUALITY','Data contains errors and inconsistencies','https://example.com/seed/appeal-5104.xlsx',1,1102,240.0000,NULL,NULL,'Staff reviewing evidence',0,0),
  (5105,4301,2101,'DISPUTE','Disagreement on project scope changes','https://example.com/seed/appeal-5105.pdf',1,1103,900.0000,NULL,NULL,'Mediation in progress',0,0),
  
  -- COMPLETED (状态 2) - 已完成申诉
  (5106,4102,2103,'REJECTION','Unfair rejection without valid reason','https://example.com/seed/appeal-5106.pdf',2,1102,400.0000,200.0000,'PARTIAL_REFUND','After review, partial refund approved for time spent',0,0),
  (5107,4110,2102,'TIMEOUT','Payment not processed after order completion','https://example.com/seed/appeal-5107.png',2,1103,1000.0000,1000.0000,'FULL_PAYMENT','Payment released to worker',0,0),
  (5108,4108,2104,'CANCEL','Cancelled without notice after approval','https://example.com/seed/appeal-5108-chat.png',2,1102,300.0000,150.0000,'PARTIAL_COMPENSATION','Compensation for work already started',0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `assigned_staff_user_id`=VALUES(`assigned_staff_user_id`),
  `actual_paid_amount`=VALUES(`actual_paid_amount`),
  `process_result`=VALUES(`process_result`),
  `process_note`=VALUES(`process_note`),
  `deleted`=0;

-- ============================================
-- 8. PAYMENT RECORD - 支付记录表 (覆盖多种支付状态)
-- ============================================
-- Payment status: SUCCESS, PROCESSING, FAILED, PENDING, REFUNDED, CANCELED
INSERT INTO `universe_life_payment_record`
(`id`,`user_id`,`order_id`,`payment_type`,`biz_type`,`amount`,`status`,`deleted`,`version`)
VALUES
  -- SUCCESS - 成功支付
  (6101,2101,4106,'WECHAT','DEPOSIT_OR_BALANCE',150.0000,'SUCCESS',0,0),
  (6102,2102,4203,'ALIPAY','DEPOSIT_OR_BALANCE',120.0000,'SUCCESS',0,0),
  (6103,2103,4302,'BALANCE','DEPOSIT_OR_BALANCE',180.0000,'SUCCESS',0,0),
  (6104,2104,4203,'WECHAT','WORKER_INCOME',240.0000,'SUCCESS',0,0),
  (6105,2105,4105,'ALIPAY','DEPOSIT_OR_BALANCE',300.0000,'SUCCESS',0,0),
  (6106,2101,4201,'BALANCE','DEPOSIT_OR_BALANCE',500.0000,'SUCCESS',0,0),
  (6107,2102,4302,'WECHAT','WORKER_INCOME',180.0000,'SUCCESS',0,0),
  (6108,2103,4303,'ALIPAY','WORKER_INCOME',225.0000,'SUCCESS',0,0),
  
  -- PROCESSING - 处理中
  (6109,2101,4110,'WECHAT','DEPOSIT_OR_BALANCE',1000.0000,'PROCESSING',0,0),
  (6110,2103,4304,'ALIPAY','DEPOSIT_OR_BALANCE',1250.0000,'PROCESSING',0,0),
  (6111,2104,4401,'BALANCE','DEPOSIT_OR_BALANCE',250.0000,'PROCESSING',0,0),
  
  -- FAILED - 失败
  (6112,2102,4205,'WECHAT','DEPOSIT_OR_BALANCE',750.0000,'FAILED',0,0),
  (6113,2105,4502,'ALIPAY','DEPOSIT_OR_BALANCE',400.0000,'FAILED',0,0),
  
  -- PENDING - 待支付
  (6114,2102,4102,'WECHAT','DEPOSIT_OR_BALANCE',400.0000,'PENDING',0,0),
  (6115,2104,4402,'ALIPAY','DEPOSIT_OR_BALANCE',250.0000,'PENDING',0,0),
  
  -- REFUNDED - 已退款
  (6116,2101,3108,'BALANCE','REFUND',175.0000,'REFUNDED',0,0),
  (6117,2105,3503,'WECHAT','REFUND',90.0000,'REFUNDED',0,0),
  
  -- CANCELED - 已取消
  (6118,2101,4108,'ALIPAY','DEPOSIT_OR_BALANCE',300.0000,'CANCELED',0,0),
  (6119,2101,4109,'WECHAT','DEPOSIT_OR_BALANCE',150.0000,'CANCELED',0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `amount`=VALUES(`amount`),
  `deleted`=0;

-- ============================================
-- 9. CHAT MESSAGE - 聊天消息表
-- ============================================
INSERT INTO `universe_life_chat_message`
(`id`,`session_id`,`sender_id`,`content`,`seq`,`deleted`,`version`)
VALUES
  -- Session task_3106 (user001 的翻译任务，user002 和 user004 承接)
  (7101,'task_3106',2101,'Please start with the business section first',1,0,0),
  (7102,'task_3106',2102,'Got it, working on pages 1-25 now',2,0,0),
  (7103,'task_3106',2101,'Great progress, keep it up',3,0,0),
  (7104,'task_3106',2102,'Pages 1-25 completed and uploaded',4,0,0),
  (7105,'task_3106',2104,'Starting on pages 26-50',5,0,0),
  (7106,'task_3106',2101,'Perfect, divide the work evenly please',6,0,0),
  
  -- Session task_3101 (user001 的摄影任务，user005 承接)
  (7107,'task_3101',2101,'Please prioritize storefront style shots',1,0,0),
  (7108,'task_3101',2105,'Confirmed, I will shoot tonight',2,0,0),
  (7109,'task_3101',2101,'Need both day and evening shots',3,0,0),
  (7110,'task_3101',2105,'Understood, will capture both lighting conditions',4,0,0),
  
  -- Session task_3107 (user001 的数据录入任务，user002 承接)
  (7111,'task_3107',2101,'Template file attached',1,0,0),
  (7112,'task_3107',2102,'Received, will follow the format exactly',2,0,0),
  (7113,'task_3107',2101,'Let me know if any fields are unclear',3,0,0),
  (7114,'task_3107',2102,'Some dates are in different formats, should I standardize?',4,0,0),
  
  -- Session task_3204 (user002 的产品摄影任务，user001 承接)
  (7115,'task_3204',2102,'Data format template attached',1,0,0),
  (7116,'task_3204',2101,'Received and processing',2,0,0),
  (7117,'task_3204',2102,'Need photos from multiple angles',3,0,0),
  (7118,'task_3204',2101,'Will take front, back, side and detail shots',4,0,0),
  
  -- Session task_3303 (user003 的3D建模任务，user001 承接)
  (7119,'task_3303',2103,'Need subtitle style guideline',1,0,0),
  (7120,'task_3303',2101,'Guideline sent in attachment',2,0,0),
  (7121,'task_3303',2103,'Character reference images attached',3,0,0),
  (7122,'task_3303',2101,'Got the references, starting modeling',4,0,0),
  
  -- Session task_3401 (user004 的音频转录任务，user001 承接)
  (7123,'task_3401',2104,'Audio quality is good, clear speech',1,0,0),
  (7124,'task_3401',2101,'Yes, easy to understand. Starting transcription',2,0,0),
  (7125,'task_3401',2104,'Please timestamp every 5 minutes',3,0,0),
  
  -- Session task_3501 (user005 的市场调研任务，user001 承接)
  (7126,'task_3501',2105,'Focus on competitor analysis section',1,0,0),
  (7127,'task_3501',2101,'Understood, gathering competitor data now',2,0,0),
  (7128,'task_3501',2105,'Include pricing comparison please',3,0,0)
ON DUPLICATE KEY UPDATE
  `content`=VALUES(`content`),
  `seq`=VALUES(`seq`),
  `deleted`=0;

-- ============================================
-- 10. CHAT FILE ASSET - 聊天文件资产表 (覆盖所有3种状态)
-- ============================================
-- ChatFileAssetStatus: UPLOADING, COMMITTED, FAILED
INSERT INTO `universe_life_chat_file_asset`
(`id`,`session_id`,`uploader_user_id`,`temp_bucket`,`temp_object_key`,`formal_bucket`,`formal_object_key`,`original_file_name`,`content_type`,`file_size`,`status`,`commit_time`,`create_by`,`update_by`,`deleted`,`version`)
VALUES
  -- COMMITTED - 已提交
  (8001,'task_3106',2101,'temp-bucket','temp/2101/translation_brief_001.pdf','formal-bucket','files/task_3106/translation_brief_001.pdf','translation_brief.pdf','application/pdf',1024000,'COMMITTED','2026-02-10 09:30:00',2101,2101,0,0),
  (8002,'task_3106',2102,'temp-bucket','temp/2102/pages_1_25_001.docx','formal-bucket','files/task_3106/pages_1_25_001.docx','pages_1_25.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document',2048000,'COMMITTED','2026-02-11 14:00:00',2102,2102,0,0),
  (8003,'task_3101',2105,'temp-bucket','temp/2105/storefront_photos_001.zip','formal-bucket','files/task_3101/storefront_photos_001.zip','storefront_photos.zip','application/zip',5120000,'COMMITTED','2026-02-06 22:00:00',2105,2105,0,0),
  (8004,'task_3204',2101,'temp-bucket','temp/2101/product_shots_001.zip','formal-bucket','files/task_3204/product_shots_001.zip','product_shots.zip','application/zip',8192000,'COMMITTED','2026-02-14 20:00:00',2101,2101,0,0),
  (8005,'task_3303',2103,'temp-bucket','temp/2103/character_ref_001.zip','formal-bucket','files/task_3303/character_ref_001.zip','character_ref.zip','application/zip',3072000,'COMMITTED','2026-02-13 16:00:00',2103,2103,0,0),
  
  -- UPLOADING - 上传中
  (8006,'task_3107',2102,'temp-bucket','temp/2102/data_progress_001.xlsx',NULL,NULL,'data_progress.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',512000,'UPLOADING',NULL,2102,2102,0,0),
  (8007,'task_3401',2101,'temp-bucket','temp/2101/transcription_part1_001.txt',NULL,NULL,'transcription_part1.txt','text/plain',256000,'UPLOADING',NULL,2101,2101,0,0),
  (8008,'task_3501',2101,'temp-bucket','temp/2101/competitor_data_001.xlsx',NULL,NULL,'competitor_data.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',1024000,'UPLOADING',NULL,2101,2101,0,0),
  
  -- FAILED - 上传失败
  (8009,'task_4203',2104,'temp-bucket','temp/2104/data_cleanup_001.xlsx',NULL,NULL,'data_cleanup.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',NULL,'FAILED',NULL,2104,2104,0,0),
  (8010,'task_4106',2103,'temp-bucket','temp/2103/photos_batch2_001.zip',NULL,NULL,'photos_batch2.zip','application/zip',NULL,'FAILED',NULL,2103,2103,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `formal_bucket`=VALUES(`formal_bucket`),
  `formal_object_key`=VALUES(`formal_object_key`),
  `commit_time`=VALUES(`commit_time`),
  `deleted`=0;

-- ============================================
-- 11. CHAT SESSION VIEW - 聊天会话视图表
-- ============================================
INSERT INTO `universe_life_chat_session_view`
(`id`,`session_id`,`user_id`,`top_flag`,`mute_flag`,`last_read_seq`,`last_message`,`last_message_time`,`deleted_view`,`custom_name`,`deleted`,`version`)
VALUES
  -- task_3106 会话 (user001, user002, user004)
  (8101,'task_3106',2101,0,0,6,'Perfect, divide the work evenly please','2026-02-12 10:00:00',0,NULL,0,0),
  (8102,'task_3106',2102,1,0,4,'Pages 1-25 completed and uploaded','2026-02-11 14:00:00',0,NULL,0,0),
  (8103,'task_3106',2104,0,1,5,'Starting on pages 26-50','2026-02-12 09:30:00',0,NULL,0,0),
  
  -- task_3101 会话 (user001, user005)
  (8104,'task_3101',2101,0,0,4,'Understood, will capture both lighting conditions','2026-02-10 20:00:00',0,NULL,0,0),
  (8105,'task_3101',2105,0,0,4,'Understood, will capture both lighting conditions','2026-02-10 20:00:00',0,NULL,0,0),
  
  -- task_3107 会话 (user001, user002)
  (8106,'task_3107',2101,0,0,3,'Let me know if any fields are unclear','2026-02-08 16:00:00',0,NULL,0,0),
  (8107,'task_3107',2102,0,0,4,'Some dates are in different formats, should I standardize?','2026-02-09 10:00:00',0,'Data Entry Project',0,0),
  
  -- task_3204 会话 (user002, user001)
  (8108,'task_3204',2102,0,0,4,'Will take front, back, side and detail shots','2026-02-13 18:00:00',0,NULL,0,0),
  (8109,'task_3204',2101,0,1,4,'Will take front, back, side and detail shots','2026-02-13 18:00:00',0,NULL,0,0),
  
  -- task_3303 会话 (user003, user001)
  (8110,'task_3303',2103,1,0,4,'Got the references, starting modeling','2026-02-13 20:00:00',0,NULL,0,0),
  (8111,'task_3303',2101,0,0,4,'Got the references, starting modeling','2026-02-13 20:00:00',0,'3D Character Project',0,0),
  
  -- task_3401 会话 (user004, user001)
  (8112,'task_3401',2104,0,0,3,'Please timestamp every 5 minutes','2026-02-13 14:00:00',0,NULL,0,0),
  (8113,'task_3401',2101,0,0,2,'Yes, easy to understand. Starting transcription','2026-02-13 13:00:00',0,NULL,0,0),
  
  -- task_3501 会话 (user005, user001)
  (8114,'task_3501',2105,0,0,3,'Include pricing comparison please','2026-02-11 20:00:00',0,NULL,0,0),
  (8115,'task_3501',2101,0,0,3,'Include pricing comparison please','2026-02-11 20:00:00',0,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `last_read_seq`=VALUES(`last_read_seq`),
  `last_message`=VALUES(`last_message`),
  `last_message_time`=VALUES(`last_message_time`),
  `top_flag`=VALUES(`top_flag`),
  `mute_flag`=VALUES(`mute_flag`),
  `custom_name`=VALUES(`custom_name`),
  `deleted_view`=0,
  `deleted`=0;

-- ============================================
-- 12. COMMON NOTIFICATION - 站内通知表
-- ============================================
INSERT INTO `universe_life_common_notification`
(`id`,`user_id`,`target_type`,`target_id`,`client_type`,`title`,`content`,`popup_flag`,`expire_time`,`read_flag`,`read_time`,`dismissed_flag`,`dismissed_time`,`deleted`,`version`)
VALUES
  -- user001 的通知
  (9101,2101,'USER',NULL,'USER','Welcome to Universe Life','Thank you for joining our platform!',1,NULL,1,'2026-02-01 10:00:00',0,NULL,0,0),
  (9102,2101,'ORDER',4106,'USER','Order completed','Order 4106 has been completed successfully',0,NULL,1,'2026-02-03 11:00:00',0,NULL,0,0),
  (9103,2101,'ORDER',4103,'USER','New order application','User004 applied for your translation task',0,NULL,0,NULL,0,NULL,0,0),
  (9104,2101,'ORDER',4107,'USER','Dispute filed','User002 filed a dispute on order 4107',1,'2026-03-01 23:59:59',0,NULL,0,NULL,0,0),
  (9105,2101,'USER',NULL,'USER','System maintenance','Platform will be under maintenance tonight',0,'2026-02-28 23:59:59',0,NULL,1,'2026-02-10 09:00:00',0,0),
  
  -- user002 的通知
  (9106,2102,'USER',NULL,'USER','Welcome to Universe Life','Thank you for joining our platform!',1,NULL,1,'2026-02-01 10:00:00',0,NULL,0,0),
  (9107,2102,'ORDER',4203,'USER','Order completed','Order 4203 has been completed',0,NULL,1,'2026-02-05 10:00:00',0,NULL,0,0),
  (9108,2102,'APPEAL',5101,'USER','Appeal submitted','Your appeal 5101 is waiting for processing',0,NULL,0,NULL,0,NULL,0,0),
  (9109,2102,'APPEAL',5104,'USER','Appeal update','Your appeal 5104 is now being processed',0,NULL,1,'2026-02-16 14:00:00',0,NULL,0,0),
  
  -- user003 的通知
  (9110,2103,'USER',NULL,'USER','Welcome to Universe Life','Thank you for joining our platform!',1,NULL,1,'2026-02-01 10:00:00',0,NULL,0,0),
  (9111,2103,'ORDER',4302,'USER','Payment received','Payment for order 4302 received',0,NULL,1,'2026-02-06 11:00:00',0,NULL,0,0),
  (9112,2103,'APPEAL',5102,'USER','Appeal submitted','Your appeal 5102 is waiting for processing',0,NULL,0,NULL,0,NULL,0,0),
  (9113,2103,'ORDER',4204,'USER','Dispute filed','User004 filed a dispute on order 4204',0,NULL,0,NULL,0,NULL,0,0),
  
  -- user004 的通知
  (9114,2104,'USER',NULL,'USER','Welcome to Universe Life','Thank you for joining our platform!',1,NULL,1,'2026-02-01 10:00:00',0,NULL,0,0),
  (9115,2104,'ORDER',4203,'USER','Payment received','You received payment for order 4203',0,NULL,1,'2026-02-05 12:00:00',0,NULL,0,0),
  (9116,2104,'APPEAL',5103,'USER','Appeal submitted','Your appeal 5103 is waiting for processing',0,NULL,0,NULL,1,'2026-02-14 10:00:00',0,0),
  
  -- user005 的通知
  (9117,2105,'USER',NULL,'USER','Welcome to Universe Life','Thank you for joining our platform!',1,NULL,1,'2026-02-01 10:00:00',0,NULL,0,0),
  (9118,2105,'ORDER',4105,'USER','Submission received','Your submission for order 4105 received',0,NULL,1,'2026-02-07 10:00:00',0,NULL,0,0),
  (9119,2105,'TASK',3501,'USER','New application','User001 applied for your market research task',0,NULL,0,NULL,0,NULL,0,0),
  
  -- 管理员通知 (client_type = ADMIN)
  (9120,1102,'APPEAL',5101,'ADMIN','New appeal assigned','Appeal 5101 assigned to you',1,NULL,0,NULL,0,NULL,0,0),
  (9121,1102,'APPEAL',5103,'ADMIN','New appeal assigned','Appeal 5103 assigned to you',0,NULL,1,'2026-02-14 09:00:00',0,NULL,0,0),
  (9122,1102,'APPEAL',5104,'ADMIN','New appeal assigned','Appeal 5104 assigned to you',0,NULL,0,NULL,0,NULL,0,0),
  (9123,1102,'APPEAL',5106,'ADMIN','Appeal resolved','Appeal 5106 has been resolved',0,NULL,1,'2026-02-12 16:00:00',0,NULL,0,0),
  
  (9124,1103,'APPEAL',5102,'ADMIN','New appeal assigned','Appeal 5102 assigned to you',0,NULL,0,NULL,0,NULL,0,0),
  (9125,1103,'APPEAL',5105,'ADMIN','New appeal assigned','Appeal 5105 assigned to you',0,NULL,1,'2026-02-15 11:00:00',0,NULL,0,0),
  (9126,1103,'APPEAL',5107,'ADMIN','Appeal resolved','Appeal 5107 has been resolved',0,NULL,1,'2026-02-10 14:00:00',0,NULL,0,0),
  
  (9127,1104,'USER',NULL,'ADMIN','System notice','Please review pending appeals',0,'2026-02-28 23:59:59',0,NULL,0,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `content`=VALUES(`content`),
  `read_flag`=VALUES(`read_flag`),
  `read_time`=VALUES(`read_time`),
  `dismissed_flag`=VALUES(`dismissed_flag`),
  `dismissed_time`=VALUES(`dismissed_time`),
  `deleted`=0;

-- ============================================
-- 13. ADDITIONAL TASKS FOR SUB-DEPARTMENT MEMBERS
-- 为三级部门成员创建额外的任务需求记录
-- ============================================
INSERT INTO `universe_life_task_info`
(`id`,`publisher_user_id`,`title`,`description`,`category`,`reward_amount`,`deposit_amount`,`deadline`,`max_apply_count`,`current_apply_count`,`status`,`extra_info`,`deleted`,`version`)
VALUES
  -- Quality Assurance (10201) 部门成员任务 (2101, 2102)
  (3601,2101,'QA Testing Documentation','Write test cases for mobile app','qa',450.0000,225.0000,'2026-12-25 23:59:59',3,1,4,JSON_OBJECT('department','10201','owner','user001'),0,0),
  (3602,2102,'Bug Report Analysis','Analyze and categorize bug reports','qa',380.0000,190.0000,'2026-12-22 23:59:59',2,0,3,JSON_OBJECT('department','10201','owner','user002'),0,0),
  
  -- Customer Support (10202) 部门成员任务 (2103, 2104)
  (3701,2103,'Customer FAQ Documentation','Create FAQ document for common issues','support',320.0000,160.0000,'2026-12-20 23:59:59',4,1,2,JSON_OBJECT('department','10202','owner','user003'),0,0),
  (3702,2104,'Support Ticket Analysis','Analyze support ticket patterns','support',400.0000,200.0000,'2026-12-18 23:59:59',3,0,0,JSON_OBJECT('department','10202','owner','user004'),0,0),
  
  -- Data Analysis (10203) 部门成员任务 (2101, 2105)
  (3801,2101,'Sales Data Visualization','Create dashboards for sales metrics','analytics',650.0000,325.0000,'2026-12-28 23:59:59',2,1,5,JSON_OBJECT('department','10203','owner','user001'),0,0),
  (3802,2105,'User Behavior Report','Analyze user engagement patterns','analytics',550.0000,275.0000,'2026-12-24 23:59:59',3,0,1,JSON_OBJECT('department','10203','owner','user005'),0,0),
  
  -- Content Review (10204) 部门成员任务 (2102, 2103)
  (3901,2102,'Content Moderation Guide','Write content moderation guidelines','content',480.0000,240.0000,'2026-12-26 23:59:59',3,2,6,JSON_OBJECT('department','10204','owner','user002'),0,0),
  (3902,2103,'Review Process Documentation','Document content review workflow','content',420.0000,210.0000,'2026-12-21 23:59:59',2,0,7,JSON_OBJECT('department','10204','owner','user003'),0,0),
  
  -- Technical Support (10205) 部门成员任务 (2104, 2105)
  (4001,2104,'API Documentation','Write API integration documentation','tech',750.0000,375.0000,'2026-12-29 23:59:59',2,1,3,JSON_OBJECT('department','10205','owner','user004'),0,0),
  (4002,2105,'Troubleshooting Guide','Create technical troubleshooting guide','tech',500.0000,250.0000,'2026-12-23 23:59:59',4,0,0,JSON_OBJECT('department','10205','owner','user005'),0,0),
  
  -- Financial Audit (10206) 部门成员任务 (1101, 1102)
  (4101,1101,'Expense Report Audit','Audit monthly expense reports','audit',600.0000,300.0000,'2026-12-27 23:59:59',2,1,2,JSON_OBJECT('department','10206','owner','admin001'),0,0),
  (4102,1102,'Budget Analysis Report','Analyze department budget variance','audit',680.0000,340.0000,'2026-12-19 23:59:59',3,0,4,JSON_OBJECT('department','10206','owner','admin002'),0,0)
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `description`=VALUES(`description`),
  `status`=VALUES(`status`),
  `current_apply_count`=VALUES(`current_apply_count`),
  `deleted`=0;

-- ============================================
-- 14. ADDITIONAL ORDERS FOR SUB-DEPARTMENT MEMBERS
-- 为三级部门成员创建额外的接单记录
-- ============================================
INSERT INTO `universe_life_trade_order`
(`id`,`task_id`,`publisher_user_id`,`worker_user_id`,`amount`,`status`,`apply_time`,`approve_time`,`submit_time`,`complete_time`,`deleted`,`version`)
VALUES
  -- Quality Assurance orders
  (4601,3601,2101,2102,450.0000,5,'2026-02-20 09:00:00','2026-02-20 09:30:00','2026-02-22 18:00:00','2026-02-23 10:00:00',0,0),
  (4602,3602,2102,2103,380.0000,2,'2026-02-21 10:00:00','2026-02-21 10:15:00',NULL,NULL,0,0),
  
  -- Customer Support orders
  (4701,3701,2103,2104,320.0000,3,'2026-02-18 14:00:00','2026-02-18 14:30:00','2026-02-19 20:00:00',NULL,0,0),
  (4702,3702,2104,2101,400.0000,0,'2026-02-22 11:00:00',NULL,NULL,NULL,0,0),
  
  -- Data Analysis orders
  (4801,3801,2101,2105,650.0000,4,'2026-02-15 13:00:00','2026-02-15 13:20:00','2026-02-17 19:00:00',NULL,0,0),
  (4802,3802,2105,2102,550.0000,6,'2026-02-19 09:30:00','2026-02-19 09:45:00','2026-02-20 21:00:00',NULL,0,0),
  
  -- Content Review orders
  (4901,3901,2102,2103,480.0000,5,'2026-02-14 16:00:00','2026-02-14 16:30:00','2026-02-16 18:00:00','2026-02-17 09:00:00',0,0),
  (4902,3902,2103,2104,420.0000,7,'2026-02-23 10:00:00',NULL,NULL,NULL,0,0),
  
  -- Technical Support orders
  (5001,4001,2104,2105,750.0000,2,'2026-02-16 15:00:00','2026-02-16 15:30:00',NULL,NULL,0,0),
  (5002,4002,2105,2101,500.0000,3,'2026-02-24 11:30:00','2026-02-24 11:45:00','2026-02-25 20:00:00',NULL,0,0),
  
  -- Financial Audit orders (admin level)
  (4603,4101,1101,1102,600.0000,4,'2026-02-12 10:00:00','2026-02-12 10:20:00','2026-02-14 17:00:00',NULL,0,0),
  (4604,4102,1102,1103,680.0000,1,'2026-02-25 14:00:00','2026-02-25 14:30:00',NULL,NULL,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `apply_time`=VALUES(`apply_time`),
  `approve_time`=VALUES(`approve_time`),
  `submit_time`=VALUES(`submit_time`),
  `complete_time`=VALUES(`complete_time`),
  `deleted`=0;

-- ============================================
-- 15. ADDITIONAL PAYMENTS FOR SUB-DEPARTMENT MEMBERS
-- 为三级部门成员创建额外的支付记录
-- ============================================
INSERT INTO `universe_life_payment_record`
(`id`,`user_id`,`order_id`,`payment_type`,`biz_type`,`amount`,`status`,`deleted`,`version`)
VALUES
  -- Quality Assurance payments
  (6201,2101,4601,'WECHAT','DEPOSIT_OR_BALANCE',225.0000,'SUCCESS',0,0),
  (6202,2102,4601,'WECHAT','WORKER_INCOME',450.0000,'SUCCESS',0,0),
  (6203,2102,4602,'BALANCE','DEPOSIT_OR_BALANCE',190.0000,'PROCESSING',0,0),
  
  -- Customer Support payments
  (6204,2103,4701,'ALIPAY','DEPOSIT_OR_BALANCE',160.0000,'SUCCESS',0,0),
  (6205,2104,4701,'WECHAT','WORKER_INCOME',320.0000,'PENDING',0,0),
  (6206,2104,4702,'BALANCE','DEPOSIT_OR_BALANCE',200.0000,'FAILED',0,0),
  
  -- Data Analysis payments
  (6207,2101,4801,'WECHAT','DEPOSIT_OR_BALANCE',325.0000,'SUCCESS',0,0),
  (6208,2105,4801,'ALIPAY','WORKER_INCOME',650.0000,'SUCCESS',0,0),
  (6209,2105,4802,'WECHAT','DEPOSIT_OR_BALANCE',275.0000,'CANCELED',0,0),
  
  -- Content Review payments
  (6210,2102,4901,'BALANCE','DEPOSIT_OR_BALANCE',240.0000,'SUCCESS',0,0),
  (6211,2103,4901,'ALIPAY','WORKER_INCOME',480.0000,'SUCCESS',0,0),
  (6212,2103,4902,'WECHAT','REFUND',210.0000,'REFUNDED',0,0),
  
  -- Technical Support payments
  (6213,2104,5001,'WECHAT','DEPOSIT_OR_BALANCE',375.0000,'PROCESSING',0,0),
  (6214,2105,5001,'ALIPAY','DEPOSIT_OR_BALANCE',375.0000,'PENDING',0,0),
  (6215,2105,5002,'BALANCE','DEPOSIT_OR_BALANCE',250.0000,'SUCCESS',0,0),
  (6216,2101,5002,'WECHAT','WORKER_INCOME',500.0000,'SUCCESS',0,0),
  
  -- Financial Audit payments (admin level)
  (6217,1101,4603,'BALANCE','DEPOSIT_OR_BALANCE',300.0000,'SUCCESS',0,0),
  (6218,1102,4603,'WECHAT','WORKER_INCOME',600.0000,'SUCCESS',0,0),
  (6219,1102,4604,'ALIPAY','DEPOSIT_OR_BALANCE',340.0000,'FAILED',0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `amount`=VALUES(`amount`),
  `deleted`=0;

-- ============================================
-- 16. ADDITIONAL FILE ASSETS FOR SUB-DEPARTMENT MEMBERS
-- 为三级部门成员创建额外的资源文件记录
-- ============================================
INSERT INTO `universe_life_chat_file_asset`
(`id`,`session_id`,`uploader_user_id`,`temp_bucket`,`temp_object_key`,`formal_bucket`,`formal_object_key`,`original_file_name`,`content_type`,`file_size`,`status`,`commit_time`,`create_by`,`update_by`,`deleted`,`version`)
VALUES
  -- Quality Assurance files
  (8011,'task_3601',2101,'temp-bucket','temp/2101/qa_test_cases_001.xlsx','formal-bucket','files/task_3601/qa_test_cases_001.xlsx','qa_test_cases.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',1536000,'COMMITTED','2026-02-21 10:00:00',2101,2101,0,0),
  (8012,'task_3602',2102,'temp-bucket','temp/2102/bug_analysis_001.pdf',NULL,NULL,'bug_analysis.pdf','application/pdf',768000,'UPLOADING',NULL,2102,2102,0,0),
  
  -- Customer Support files
  (8013,'task_3701',2103,'temp-bucket','temp/2103/faq_document_001.docx','formal-bucket','files/task_3701/faq_document_001.docx','faq_document.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document',1024000,'COMMITTED','2026-02-19 14:00:00',2103,2103,0,0),
  (8014,'task_3702',2104,'temp-bucket','temp/2104/ticket_analysis_001.xlsx',NULL,NULL,'ticket_analysis.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',NULL,'FAILED',NULL,2104,2104,0,0),
  
  -- Data Analysis files
  (8015,'task_3801',2101,'temp-bucket','temp/2101/sales_dashboard_001.pbix','formal-bucket','files/task_3801/sales_dashboard_001.pbix','sales_dashboard.pbix','application/octet-stream',4096000,'COMMITTED','2026-02-16 15:00:00',2101,2101,0,0),
  (8016,'task_3802',2105,'temp-bucket','temp/2105/user_behavior_001.pdf','formal-bucket','files/task_3802/user_behavior_001.pdf','user_behavior_report.pdf','application/pdf',2048000,'COMMITTED','2026-02-20 11:00:00',2105,2105,0,0),
  
  -- Content Review files
  (8017,'task_3901',2102,'temp-bucket','temp/2102/moderation_guide_001.pdf','formal-bucket','files/task_3901/moderation_guide_001.pdf','moderation_guide.pdf','application/pdf',1280000,'COMMITTED','2026-02-15 16:00:00',2102,2102,0,0),
  (8018,'task_3902',2103,'temp-bucket','temp/2103/review_workflow_001.vsdx',NULL,NULL,'review_workflow.vsdx','application/vnd.ms-visio.drawing.main+xml',1792000,'UPLOADING',NULL,2103,2103,0,0),
  
  -- Technical Support files
  (8019,'task_4001',2104,'temp-bucket','temp/2104/api_docs_001.yaml','formal-bucket','files/task_4001/api_docs_001.yaml','api_documentation.yaml','application/x-yaml',512000,'COMMITTED','2026-02-17 16:00:00',2104,2104,0,0),
  (8020,'task_4002',2105,'temp-bucket','temp/2105/troubleshooting_001.md','formal-bucket','files/task_4002/troubleshooting_001.md','troubleshooting_guide.md','text/markdown',256000,'COMMITTED','2026-02-24 14:00:00',2105,2105,0,0),
  
  -- Financial Audit files
  (8021,'task_4101',1101,'temp-bucket','temp/1101/expense_audit_001.xlsx','formal-bucket','files/task_4101/expense_audit_001.xlsx','expense_audit.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',2048000,'COMMITTED','2026-02-13 10:00:00',1101,1101,0,0),
  (8022,'task_4102',1102,'temp-bucket','temp/1102/budget_analysis_001.pdf',NULL,NULL,'budget_analysis.pdf','application/pdf',1536000,'UPLOADING',NULL,1102,1102,0,0)
ON DUPLICATE KEY UPDATE
  `status`=VALUES(`status`),
  `formal_bucket`=VALUES(`formal_bucket`),
  `formal_object_key`=VALUES(`formal_object_key`),
  `commit_time`=VALUES(`commit_time`),
  `deleted`=0;

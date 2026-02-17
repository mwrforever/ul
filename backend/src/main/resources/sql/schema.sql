CREATE TABLE IF NOT EXISTS `universe_life_user_account` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `username` varchar(64) NOT NULL COMMENT 'username',
  `password_hash` varchar(255) NOT NULL COMMENT 'bcrypt password hash',
  `email` varchar(255) DEFAULT NULL COMMENT 'email',
  `phone` varchar(32) DEFAULT NULL COMMENT 'phone',
  `wechat_open_id` varchar(128) DEFAULT NULL COMMENT 'wechat open id',
  `avatar_url` varchar(255) DEFAULT NULL COMMENT 'avatar url',
  `credit_score` int NOT NULL DEFAULT '100' COMMENT 'credit score',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_user_account_username` (`username`),
  UNIQUE KEY `idx_universe_life_user_account_email` (`email`),
  UNIQUE KEY `idx_universe_life_user_account_wechat_open_id` (`wechat_open_id`),
  KEY `idx_universe_life_user_account_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='user account';

SET @wechat_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_user_account'
    AND COLUMN_NAME = 'wechat_open_id'
);
SET @wechat_col_sql := IF(
  @wechat_col_exists = 0,
  'ALTER TABLE `universe_life_user_account` ADD COLUMN `wechat_open_id` varchar(128) DEFAULT NULL COMMENT ''wechat open id''',
  'SELECT 1'
);
PREPARE stmt_wechat_col FROM @wechat_col_sql;
EXECUTE stmt_wechat_col;
DEALLOCATE PREPARE stmt_wechat_col;

CREATE TABLE IF NOT EXISTS `universe_life_task_info` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `publisher_user_id` bigint unsigned NOT NULL COMMENT 'publisher user id',
  `title` varchar(64) NOT NULL COMMENT 'task title',
  `description` text NOT NULL COMMENT 'task description',
  `category` varchar(64) NOT NULL COMMENT 'task category',
  `reward_amount` decimal(19,4) NOT NULL COMMENT 'reward amount',
  `deposit_amount` decimal(19,4) NOT NULL COMMENT 'deposit amount',
  `deadline` datetime NOT NULL COMMENT 'task deadline',
  `max_apply_count` int NOT NULL COMMENT 'max apply count',
  `current_apply_count` int NOT NULL DEFAULT '0' COMMENT 'current apply count',
  `status` int NOT NULL COMMENT 'task status',
  `extra_info` json DEFAULT NULL COMMENT 'extra json info',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_task_info_publisher_user_id` (`publisher_user_id`),
  KEY `idx_universe_life_task_info_status` (`status`),
  KEY `idx_universe_life_task_info_deadline` (`deadline`),
  KEY `idx_universe_life_task_info_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='task info';

CREATE TABLE IF NOT EXISTS `universe_life_trade_order` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `task_id` bigint unsigned NOT NULL COMMENT 'task id',
  `publisher_user_id` bigint unsigned NOT NULL COMMENT 'publisher user id',
  `worker_user_id` bigint unsigned NOT NULL COMMENT 'worker user id',
  `amount` decimal(19,4) NOT NULL COMMENT 'order amount',
  `status` int NOT NULL COMMENT 'order status',
  `apply_time` datetime DEFAULT NULL COMMENT 'apply time',
  `approve_time` datetime DEFAULT NULL COMMENT 'approve time',
  `submit_time` datetime DEFAULT NULL COMMENT 'submit time',
  `complete_time` datetime DEFAULT NULL COMMENT 'complete time',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_trade_order_task_id` (`task_id`),
  KEY `idx_universe_life_trade_order_worker_user_id` (`worker_user_id`),
  KEY `idx_universe_life_trade_order_status` (`status`),
  KEY `idx_universe_life_trade_order_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='trade order';

CREATE TABLE IF NOT EXISTS `universe_life_trade_order_execution` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `order_id` bigint unsigned NOT NULL COMMENT 'order id',
  `operator_user_id` bigint unsigned NOT NULL COMMENT 'operator user id',
  `execution_type` varchar(32) NOT NULL COMMENT 'execution type(PROGRESS/DELIVERY)',
  `content` text NOT NULL COMMENT 'execution content',
  `attachment_url` varchar(255) DEFAULT NULL COMMENT 'attachment url',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_trade_order_execution_order_id` (`order_id`),
  KEY `idx_universe_life_trade_order_execution_operator_user_id` (`operator_user_id`),
  KEY `idx_universe_life_trade_order_execution_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='trade order execution log';

CREATE TABLE IF NOT EXISTS `universe_life_trade_appeal` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `order_id` bigint unsigned NOT NULL COMMENT 'order id',
  `applicant_user_id` bigint unsigned NOT NULL COMMENT 'applicant user id',
  `appeal_type` varchar(64) NOT NULL COMMENT 'appeal type',
  `reason` text NOT NULL COMMENT 'appeal reason',
  `evidence_urls` text COMMENT 'evidence urls',
  `status` int NOT NULL COMMENT 'appeal status',
  `process_result` varchar(64) DEFAULT NULL COMMENT 'process result',
  `process_note` text COMMENT 'process note',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_trade_appeal_order_id` (`order_id`),
  KEY `idx_universe_life_trade_appeal_applicant_user_id` (`applicant_user_id`),
  KEY `idx_universe_life_trade_appeal_status` (`status`),
  KEY `idx_universe_life_trade_appeal_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='trade appeal';

CREATE TABLE IF NOT EXISTS `universe_life_payment_record` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `user_id` bigint unsigned NOT NULL COMMENT 'user id',
  `order_id` bigint unsigned NOT NULL COMMENT 'order id',
  `payment_type` varchar(32) NOT NULL COMMENT 'payment type',
  `biz_type` varchar(32) NOT NULL COMMENT 'business type',
  `amount` decimal(19,4) NOT NULL COMMENT 'payment amount',
  `status` varchar(32) NOT NULL COMMENT 'payment status',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_payment_record_user_id` (`user_id`),
  KEY `idx_universe_life_payment_record_order_id` (`order_id`),
  KEY `idx_universe_life_payment_record_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='payment record';

CREATE TABLE IF NOT EXISTS `universe_life_chat_message` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `session_id` varchar(64) NOT NULL COMMENT 'session id',
  `sender_id` bigint unsigned NOT NULL COMMENT 'sender id',
  `content` text NOT NULL COMMENT 'message content',
  `seq` bigint unsigned NOT NULL COMMENT 'session sequence',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_chat_message_session_id` (`session_id`),
  KEY `idx_universe_life_chat_message_sender_id` (`sender_id`),
  KEY `idx_universe_life_chat_message_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='chat message';

CREATE TABLE IF NOT EXISTS `universe_life_chat_session_view` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `session_id` varchar(64) NOT NULL COMMENT 'session id',
  `user_id` bigint unsigned NOT NULL COMMENT 'user id',
  `top_flag` tinyint NOT NULL DEFAULT '0' COMMENT 'top flag(0 no,1 yes)',
  `mute_flag` tinyint NOT NULL DEFAULT '0' COMMENT 'mute flag(0 no,1 yes)',
  `last_read_seq` bigint unsigned NOT NULL DEFAULT '0' COMMENT 'last read seq',
  `last_message` text COMMENT 'last message summary',
  `last_message_time` datetime DEFAULT NULL COMMENT 'last message time',
  `deleted_view` tinyint NOT NULL DEFAULT '0' COMMENT 'view deleted flag(0 no,1 yes)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_chat_session_view_unique` (`session_id`,`user_id`),
  KEY `idx_universe_life_chat_session_view_user_id` (`user_id`),
  KEY `idx_universe_life_chat_session_view_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='chat session user view';

CREATE TABLE IF NOT EXISTS `universe_life_common_notification` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `user_id` bigint unsigned NOT NULL COMMENT 'user id',
  `title` varchar(128) NOT NULL COMMENT 'notification title',
  `content` text NOT NULL COMMENT 'notification content',
  `read_flag` tinyint NOT NULL DEFAULT '0' COMMENT 'read flag(0 unread,1 read)',
  `read_time` datetime DEFAULT NULL COMMENT 'read time',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_common_notification_user_id` (`user_id`),
  KEY `idx_universe_life_common_notification_read_flag` (`read_flag`),
  KEY `idx_universe_life_common_notification_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='site notification';

CREATE TABLE IF NOT EXISTS `universe_life_org_department` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `parent_id` bigint unsigned NOT NULL DEFAULT '0' COMMENT 'parent department id',
  `department_name` varchar(128) NOT NULL COMMENT 'department name',
  `leader_user_id` bigint unsigned DEFAULT NULL COMMENT 'leader user id',
  `sort_no` int NOT NULL DEFAULT '0' COMMENT 'sort number',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_org_department_parent_id` (`parent_id`),
  KEY `idx_universe_life_org_department_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='organization department';

CREATE TABLE IF NOT EXISTS `universe_life_org_department_user_rel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `department_id` bigint unsigned NOT NULL COMMENT 'department id',
  `user_id` bigint unsigned NOT NULL COMMENT 'user id',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_org_department_user_unique` (`department_id`,`user_id`),
  KEY `idx_universe_life_org_department_user_rel_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='department user relation';

CREATE TABLE IF NOT EXISTS `universe_life_org_department_role_rel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `department_id` bigint unsigned NOT NULL COMMENT 'department id',
  `role_code` varchar(64) NOT NULL COMMENT 'role code',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_org_department_role_unique` (`department_id`,`role_code`),
  KEY `idx_universe_life_org_department_role_rel_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='department role relation';

CREATE TABLE IF NOT EXISTS `universe_life_sys_role` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `role_code` varchar(64) NOT NULL COMMENT 'role code',
  `role_name` varchar(128) NOT NULL COMMENT 'role name',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_sys_role_code` (`role_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='rbac role';

CREATE TABLE IF NOT EXISTS `universe_life_sys_permission` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `permission_code` varchar(128) NOT NULL COMMENT 'permission code',
  `permission_name` varchar(128) NOT NULL COMMENT 'permission name',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_sys_permission_code` (`permission_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='rbac permission';

CREATE TABLE IF NOT EXISTS `universe_life_sys_user_role_rel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `user_id` bigint unsigned NOT NULL COMMENT 'user id',
  `role_id` bigint unsigned NOT NULL COMMENT 'role id',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_sys_user_role` (`user_id`,`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='rbac user role relation';

CREATE TABLE IF NOT EXISTS `universe_life_sys_role_permission_rel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `role_id` bigint unsigned NOT NULL COMMENT 'role id',
  `permission_id` bigint unsigned NOT NULL COMMENT 'permission id',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_sys_role_permission` (`role_id`,`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='rbac role permission relation';

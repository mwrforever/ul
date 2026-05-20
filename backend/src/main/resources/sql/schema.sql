

CREATE TABLE IF NOT EXISTS `universe_life_user_account` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `username` varchar(64) NOT NULL COMMENT 'username',
  `password_hash` varchar(255) NOT NULL COMMENT 'bcrypt password hash',
  `pay_password_hash` varchar(255) DEFAULT NULL COMMENT 'bcrypt pay password hash',
  `email` varchar(255) DEFAULT NULL COMMENT 'email',
  `phone` varchar(32) DEFAULT NULL COMMENT 'phone',
  `wechat_open_id` varchar(128) DEFAULT NULL COMMENT 'wechat open id',
  `avatar_url` varchar(255) DEFAULT NULL COMMENT 'avatar url',
  `credit_score` int NOT NULL DEFAULT '100' COMMENT 'credit score',
  `balance_amount` decimal(19,4) NOT NULL DEFAULT '0.0000' COMMENT 'wallet balance amount',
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

SET @user_balance_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_user_account'
    AND COLUMN_NAME = 'balance_amount'
);
SET @user_balance_col_sql := IF(
  @user_balance_col_exists = 0,
  'ALTER TABLE `universe_life_user_account` ADD COLUMN `balance_amount` decimal(19,4) NOT NULL DEFAULT ''0.0000'' COMMENT ''wallet balance amount'' AFTER `credit_score`',
  'SELECT 1'
);
PREPARE stmt_user_balance_col FROM @user_balance_col_sql;
EXECUTE stmt_user_balance_col;
DEALLOCATE PREPARE stmt_user_balance_col;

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
  `assigned_staff_user_id` bigint unsigned DEFAULT NULL COMMENT 'assigned staff user id',
  `requirement_amount` decimal(19,4) DEFAULT NULL COMMENT 'requirement amount at creation',
  `actual_paid_amount` decimal(19,4) DEFAULT NULL COMMENT 'actual paid amount for settlement',
  `process_result` varchar(64) DEFAULT NULL COMMENT 'process result',
  `process_note` text COMMENT 'process note',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_trade_appeal_order_id` (`order_id`),
  KEY `idx_universe_life_trade_appeal_applicant_user_id` (`applicant_user_id`),
  KEY `idx_universe_life_trade_appeal_assigned_staff_user_id` (`assigned_staff_user_id`),
  KEY `idx_universe_life_trade_appeal_status` (`status`),
  KEY `idx_universe_life_trade_appeal_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='trade appeal';

-- Backward-compatible patches for existing databases (kept in one schema file).
SET @appeal_assigned_staff_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_trade_appeal'
    AND COLUMN_NAME = 'assigned_staff_user_id'
);
SET @appeal_assigned_staff_col_sql := IF(
  @appeal_assigned_staff_col_exists = 0,
  'ALTER TABLE `universe_life_trade_appeal` ADD COLUMN `assigned_staff_user_id` bigint unsigned DEFAULT NULL COMMENT ''assigned staff user id'' AFTER `status`',
  'SELECT 1'
);
PREPARE stmt_appeal_assigned_staff_col FROM @appeal_assigned_staff_col_sql;
EXECUTE stmt_appeal_assigned_staff_col;
DEALLOCATE PREPARE stmt_appeal_assigned_staff_col;

SET @appeal_requirement_amount_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_trade_appeal'
    AND COLUMN_NAME = 'requirement_amount'
);
SET @appeal_requirement_amount_col_sql := IF(
  @appeal_requirement_amount_col_exists = 0,
  'ALTER TABLE `universe_life_trade_appeal` ADD COLUMN `requirement_amount` decimal(19,4) DEFAULT NULL COMMENT ''requirement amount at creation''',
  'SELECT 1'
);
PREPARE stmt_appeal_requirement_amount_col FROM @appeal_requirement_amount_col_sql;
EXECUTE stmt_appeal_requirement_amount_col;
DEALLOCATE PREPARE stmt_appeal_requirement_amount_col;

SET @appeal_actual_paid_amount_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_trade_appeal'
    AND COLUMN_NAME = 'actual_paid_amount'
);
SET @appeal_actual_paid_amount_col_sql := IF(
  @appeal_actual_paid_amount_col_exists = 0,
  'ALTER TABLE `universe_life_trade_appeal` ADD COLUMN `actual_paid_amount` decimal(19,4) DEFAULT NULL COMMENT ''actual paid amount for settlement''',
  'SELECT 1'
);
PREPARE stmt_appeal_actual_paid_amount_col FROM @appeal_actual_paid_amount_col_sql;
EXECUTE stmt_appeal_actual_paid_amount_col;
DEALLOCATE PREPARE stmt_appeal_actual_paid_amount_col;

SET @appeal_assigned_staff_idx_exists := (
  SELECT COUNT(1)
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_trade_appeal'
    AND INDEX_NAME = 'idx_universe_life_trade_appeal_assigned_staff_user_id'
);
SET @appeal_assigned_staff_idx_sql := IF(
  @appeal_assigned_staff_idx_exists = 0,
  'ALTER TABLE `universe_life_trade_appeal` ADD KEY `idx_universe_life_trade_appeal_assigned_staff_user_id` (`assigned_staff_user_id`)',
  'SELECT 1'
);
PREPARE stmt_appeal_assigned_staff_idx FROM @appeal_assigned_staff_idx_sql;
EXECUTE stmt_appeal_assigned_staff_idx;
DEALLOCATE PREPARE stmt_appeal_assigned_staff_idx;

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
  UNIQUE KEY `idx_universe_life_chat_message_session_seq` (`session_id`,`seq`),
  KEY `idx_universe_life_chat_message_session_id` (`session_id`),
  KEY `idx_universe_life_chat_message_sender_id` (`sender_id`),
  KEY `idx_universe_life_chat_message_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='chat message';

SET @chat_message_session_seq_idx_exists := (
  SELECT COUNT(1)
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_chat_message'
    AND INDEX_NAME = 'idx_universe_life_chat_message_session_seq'
);
SET @chat_message_session_seq_dup_count := (
  SELECT COUNT(1)
  FROM (
    SELECT `session_id`, `seq`
    FROM `universe_life_chat_message`
    GROUP BY `session_id`, `seq`
    HAVING COUNT(1) > 1
  ) AS t
);
SET @chat_message_session_seq_idx_sql := IF(
  @chat_message_session_seq_idx_exists = 0 AND @chat_message_session_seq_dup_count = 0,
  'ALTER TABLE `universe_life_chat_message` ADD UNIQUE KEY `idx_universe_life_chat_message_session_seq` (`session_id`,`seq`)',
  'SELECT 1'
);
PREPARE stmt_chat_message_session_seq_idx FROM @chat_message_session_seq_idx_sql;
EXECUTE stmt_chat_message_session_seq_idx;
DEALLOCATE PREPARE stmt_chat_message_session_seq_idx;

CREATE TABLE IF NOT EXISTS `universe_life_chat_file_asset` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `session_id` varchar(64) NOT NULL COMMENT 'chat session id',
  `uploader_user_id` bigint unsigned NOT NULL COMMENT 'uploader user id',
  `temp_bucket` varchar(128) NOT NULL COMMENT 'temporary bucket',
  `temp_object_key` varchar(1024) NOT NULL COMMENT 'temporary object key',
  `formal_bucket` varchar(128) DEFAULT NULL COMMENT 'formal bucket',
  `formal_object_key` varchar(768) DEFAULT NULL COMMENT 'formal object key',
  `original_file_name` varchar(256) NOT NULL COMMENT 'original file name',
  `content_type` varchar(128) DEFAULT NULL COMMENT 'file content type',
  `file_size` bigint unsigned DEFAULT NULL COMMENT 'file size bytes',
  `status` varchar(32) NOT NULL COMMENT 'asset status',
  `commit_time` datetime DEFAULT NULL COMMENT 'commit success time',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `create_by` bigint unsigned DEFAULT NULL COMMENT 'create user id',
  `update_by` bigint unsigned DEFAULT NULL COMMENT 'update user id',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_universe_life_chat_file_asset_formal_object_key` (`formal_object_key`),
  KEY `idx_universe_life_chat_file_asset_session_id` (`session_id`),
  KEY `idx_universe_life_chat_file_asset_uploader_user_id` (`uploader_user_id`),
  KEY `idx_universe_life_chat_file_asset_status` (`status`),
  KEY `idx_universe_life_chat_file_asset_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='chat file asset';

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
  `custom_name` varchar(128) DEFAULT NULL COMMENT 'custom session name',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_universe_life_chat_session_view_unique` (`session_id`,`user_id`),
  KEY `idx_universe_life_chat_session_view_user_id` (`user_id`),
  KEY `idx_universe_life_chat_session_view_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='chat session user view';

-- Backward-compatible patch for custom_name column in existing databases
SET @chat_session_custom_name_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_chat_session_view'
    AND COLUMN_NAME = 'custom_name'
);
SET @chat_session_custom_name_col_sql := IF(
  @chat_session_custom_name_col_exists = 0,
  'ALTER TABLE `universe_life_chat_session_view` ADD COLUMN `custom_name` varchar(128) DEFAULT NULL COMMENT ''custom session name'' AFTER `deleted_view`',
  'SELECT 1'
);
PREPARE stmt_chat_session_custom_name_col FROM @chat_session_custom_name_col_sql;
EXECUTE stmt_chat_session_custom_name_col;
DEALLOCATE PREPARE stmt_chat_session_custom_name_col;

CREATE TABLE IF NOT EXISTS `universe_life_common_notification` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'primary id',
  `user_id` bigint unsigned NOT NULL COMMENT 'user id',
  `target_type` varchar(32) NOT NULL DEFAULT 'USER' COMMENT 'target type',
  `target_id` bigint unsigned DEFAULT NULL COMMENT 'target object id',
  `client_type` varchar(16) NOT NULL DEFAULT 'USER' COMMENT 'client type(USER/ADMIN)',
  `title` varchar(128) NOT NULL COMMENT 'notification title',
  `content` text NOT NULL COMMENT 'notification content',
  `popup_flag` tinyint NOT NULL DEFAULT '0' COMMENT 'popup flag(0 no,1 yes)',
  `expire_time` datetime DEFAULT NULL COMMENT 'announcement expire time',
  `read_flag` tinyint NOT NULL DEFAULT '0' COMMENT 'read flag(0 unread,1 read)',
  `read_time` datetime DEFAULT NULL COMMENT 'read time',
  `dismissed_flag` tinyint NOT NULL DEFAULT '0' COMMENT 'dismissed by user(0 no,1 yes)',
  `dismissed_time` datetime DEFAULT NULL COMMENT 'dismissed time',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create time',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'update time',
  `deleted` tinyint NOT NULL DEFAULT '0' COMMENT 'logic delete flag',
  `version` int NOT NULL DEFAULT '0' COMMENT 'optimistic lock version',
  PRIMARY KEY (`id`),
  KEY `idx_universe_life_common_notification_user_id` (`user_id`),
  KEY `idx_universe_life_common_notification_target` (`target_type`,`target_id`),
  KEY `idx_universe_life_common_notification_client_type` (`client_type`),
  KEY `idx_universe_life_common_notification_read_flag` (`read_flag`),
  KEY `idx_universe_life_common_notification_update_time` (`update_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='site notification';

SET @notification_target_type_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'target_type'
);
SET @notification_target_type_col_sql := IF(
  @notification_target_type_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `target_type` varchar(32) NOT NULL DEFAULT ''USER'' COMMENT ''target type'' AFTER `user_id`',
  'SELECT 1'
);
PREPARE stmt_notification_target_type_col FROM @notification_target_type_col_sql;
EXECUTE stmt_notification_target_type_col;
DEALLOCATE PREPARE stmt_notification_target_type_col;

SET @notification_target_id_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'target_id'
);
SET @notification_target_id_col_sql := IF(
  @notification_target_id_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `target_id` bigint unsigned DEFAULT NULL COMMENT ''target object id'' AFTER `target_type`',
  'SELECT 1'
);
PREPARE stmt_notification_target_id_col FROM @notification_target_id_col_sql;
EXECUTE stmt_notification_target_id_col;
DEALLOCATE PREPARE stmt_notification_target_id_col;

SET @notification_client_type_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'client_type'
);
SET @notification_client_type_col_sql := IF(
  @notification_client_type_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `client_type` varchar(16) NOT NULL DEFAULT ''USER'' COMMENT ''client type(USER/ADMIN)'' AFTER `target_id`',
  'SELECT 1'
);
PREPARE stmt_notification_client_type_col FROM @notification_client_type_col_sql;
EXECUTE stmt_notification_client_type_col;
DEALLOCATE PREPARE stmt_notification_client_type_col;

SET @notification_popup_flag_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'popup_flag'
);
SET @notification_popup_flag_col_sql := IF(
  @notification_popup_flag_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `popup_flag` tinyint NOT NULL DEFAULT ''0'' COMMENT ''popup flag(0 no,1 yes)'' AFTER `content`',
  'SELECT 1'
);
PREPARE stmt_notification_popup_flag_col FROM @notification_popup_flag_col_sql;
EXECUTE stmt_notification_popup_flag_col;
DEALLOCATE PREPARE stmt_notification_popup_flag_col;

SET @notification_expire_time_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'expire_time'
);
SET @notification_expire_time_col_sql := IF(
  @notification_expire_time_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `expire_time` datetime DEFAULT NULL COMMENT ''announcement expire time'' AFTER `popup_flag`',
  'SELECT 1'
);
PREPARE stmt_notification_expire_time_col FROM @notification_expire_time_col_sql;
EXECUTE stmt_notification_expire_time_col;
DEALLOCATE PREPARE stmt_notification_expire_time_col;

SET @notification_dismissed_flag_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'dismissed_flag'
);
SET @notification_dismissed_flag_col_sql := IF(
  @notification_dismissed_flag_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `dismissed_flag` tinyint NOT NULL DEFAULT ''0'' COMMENT ''dismissed by user(0 no,1 yes)'' AFTER `read_time`',
  'SELECT 1'
);
PREPARE stmt_notification_dismissed_flag_col FROM @notification_dismissed_flag_col_sql;
EXECUTE stmt_notification_dismissed_flag_col;
DEALLOCATE PREPARE stmt_notification_dismissed_flag_col;

SET @notification_dismissed_time_col_exists := (
  SELECT COUNT(1)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'universe_life_common_notification'
    AND COLUMN_NAME = 'dismissed_time'
);
SET @notification_dismissed_time_col_sql := IF(
  @notification_dismissed_time_col_exists = 0,
  'ALTER TABLE `universe_life_common_notification` ADD COLUMN `dismissed_time` datetime DEFAULT NULL COMMENT ''dismissed time'' AFTER `dismissed_flag`',
  'SELECT 1'
);
PREPARE stmt_notification_dismissed_time_col FROM @notification_dismissed_time_col_sql;
EXECUTE stmt_notification_dismissed_time_col;
DEALLOCATE PREPARE stmt_notification_dismissed_time_col;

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

-- 万象生活平台数据库初始化脚本

-- 创建数据库
CREATE DATABASE IF NOT EXISTS ut DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ut;

-- ==================== 用户中心模块 ====================

-- 用户表
CREATE TABLE IF NOT EXISTS `universe_life_user` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `username` varchar(64) NOT NULL COMMENT '用户名',
    `password` varchar(255) NOT NULL COMMENT '密码',
    `nickname` varchar(64) DEFAULT NULL COMMENT '昵称',
    `email` varchar(255) DEFAULT NULL COMMENT '邮箱',
    `phone` varchar(32) DEFAULT NULL COMMENT '手机号',
    `avatar` varchar(500) DEFAULT NULL COMMENT '头像URL',
    `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0禁用,1正常)',
    `credit_score` int NOT NULL DEFAULT '100' COMMENT '信用分',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`),
    UNIQUE KEY `uk_phone` (`phone`),
    UNIQUE KEY `uk_email` (`email`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 角色表
CREATE TABLE IF NOT EXISTS `universe_life_role` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `role_name` varchar(64) NOT NULL COMMENT '角色名称',
    `role_key` varchar(64) NOT NULL COMMENT '角色标识',
    `description` varchar(255) DEFAULT NULL COMMENT '角色描述',
    `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0禁用,1正常)',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_role_key` (`role_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 权限表
CREATE TABLE IF NOT EXISTS `universe_life_permission` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `permission_name` varchar(64) NOT NULL COMMENT '权限名称',
    `permission_key` varchar(64) NOT NULL COMMENT '权限标识',
    `resource_type` varchar(32) NOT NULL COMMENT '资源类型(menu,button,api)',
    `parent_id` bigint unsigned DEFAULT '0' COMMENT '父权限ID',
    `path` varchar(255) DEFAULT NULL COMMENT '路由路径',
    `component` varchar(255) DEFAULT NULL COMMENT '组件路径',
    `icon` varchar(64) DEFAULT NULL COMMENT '图标',
    `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
    `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0禁用,1正常)',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限表';

-- 用户角色关联表
CREATE TABLE IF NOT EXISTS `universe_life_user_role` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `role_id` bigint unsigned NOT NULL COMMENT '角色ID',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_role_id` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 角色权限关联表
CREATE TABLE IF NOT EXISTS `universe_life_role_permission` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `role_id` bigint unsigned NOT NULL COMMENT '角色ID',
    `permission_id` bigint unsigned NOT NULL COMMENT '权限ID',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_role_id` (`role_id`),
    KEY `idx_permission_id` (`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限关联表';

-- 组织架构表
CREATE TABLE IF NOT EXISTS `universe_life_department` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `parent_id` bigint unsigned DEFAULT '0' COMMENT '父部门ID',
    `department_name` varchar(64) NOT NULL COMMENT '部门名称',
    `leader` varchar(64) DEFAULT NULL COMMENT '负责人',
    `phone` varchar(32) DEFAULT NULL COMMENT '联系电话',
    `email` varchar(255) DEFAULT NULL COMMENT '邮箱',
    `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
    `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0禁用,1正常)',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='组织架构表';

-- ==================== 任务管理模块 ====================

-- 任务分类表
CREATE TABLE IF NOT EXISTS `universe_life_task_category` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `parent_id` bigint unsigned DEFAULT '0' COMMENT '父分类ID',
    `category_name` varchar(64) NOT NULL COMMENT '分类名称',
    `icon` varchar(64) DEFAULT NULL COMMENT '图标',
    `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
    `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态(0禁用,1正常)',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务分类表';

-- 任务表
CREATE TABLE IF NOT EXISTS `universe_life_task` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `title` varchar(255) NOT NULL COMMENT '任务标题',
    `description` text COMMENT '任务描述',
    `category_id` bigint unsigned NOT NULL COMMENT '分类ID',
    `publisher_id` bigint unsigned NOT NULL COMMENT '发布者ID',
    `reward_amount` decimal(19,4) NOT NULL COMMENT '悬赏金额',
    `deposit_amount` decimal(19,4) NOT NULL COMMENT '保证金金额',
    `deadline` datetime NOT NULL COMMENT '截止时间',
    `max_acceptors` int NOT NULL DEFAULT '1' COMMENT '最大接单人数',
    `current_acceptors` int NOT NULL DEFAULT '0' COMMENT '当前接单人数',
    `status` varchar(32) NOT NULL DEFAULT 'pending' COMMENT '状态(pending待审核,paid待支付,recruiting招募中,ongoing进行中,confirming待确认,completed已完成,cancelled已取消)',
    `reject_reason` varchar(500) DEFAULT NULL COMMENT '拒绝原因',
    `view_count` int NOT NULL DEFAULT '0' COMMENT '浏览次数',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_publisher_id` (`publisher_id`),
    KEY `idx_category_id` (`category_id`),
    KEY `idx_status` (`status`),
    KEY `idx_deadline` (`deadline`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表';

-- 任务申请接单表
CREATE TABLE IF NOT EXISTS `universe_life_task_apply` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `task_id` bigint unsigned NOT NULL COMMENT '任务ID',
    `applicant_id` bigint unsigned NOT NULL COMMENT '申请人ID',
    `status` varchar(32) NOT NULL DEFAULT 'pending' COMMENT '状态(pending待审批,approved已通过,rejected已拒绝)',
    `reject_reason` varchar(500) DEFAULT NULL COMMENT '拒绝原因',
    `apply_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
    `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_task_applicant` (`task_id`, `applicant_id`),
    KEY `idx_task_id` (`task_id`),
    KEY `idx_applicant_id` (`applicant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务申请接单表';

-- 任务进度表
CREATE TABLE IF NOT EXISTS `universe_life_task_progress` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `task_id` bigint unsigned NOT NULL COMMENT '任务ID',
    `user_id` bigint unsigned NOT NULL COMMENT '提交人ID',
    `content` text COMMENT '进度内容',
    `attachments` json DEFAULT NULL COMMENT '附件列表',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_task_id` (`task_id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务进度表';

-- ==================== 交易管理模块 ====================

-- 订单表
CREATE TABLE IF NOT EXISTS `universe_life_order` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_no` varchar(64) NOT NULL COMMENT '订单号',
    `task_id` bigint unsigned NOT NULL COMMENT '任务ID',
    `publisher_id` bigint unsigned NOT NULL COMMENT '发布者ID',
    `acceptor_id` bigint unsigned NOT NULL COMMENT '接单者ID',
    `amount` decimal(19,4) NOT NULL COMMENT '订单金额',
    `status` varchar(32) NOT NULL DEFAULT 'pending' COMMENT '状态(pending待审批,rejected已拒绝,ongoing进行中,abandoned已放弃,confirming待确认,disputing争议中,completed待收款,finished已完成,cancelled已取消)',
    `apply_time` datetime DEFAULT NULL COMMENT '申请时间',
    `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
    `submit_time` datetime DEFAULT NULL COMMENT '提交时间',
    `confirm_time` datetime DEFAULT NULL COMMENT '确认时间',
    `finish_time` datetime DEFAULT NULL COMMENT '完成时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_task_id` (`task_id`),
    KEY `idx_publisher_id` (`publisher_id`),
    KEY `idx_acceptor_id` (`acceptor_id`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 申诉表
CREATE TABLE IF NOT EXISTS `universe_life_complaint` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_id` bigint unsigned NOT NULL COMMENT '订单ID',
    `complainant_id` bigint unsigned NOT NULL COMMENT '申诉人ID',
    `respondent_id` bigint unsigned NOT NULL COMMENT '被申诉人ID',
    `complaint_type` varchar(32) NOT NULL COMMENT '申诉类型(failure未完成作品,quality作品质量问题,other其他)',
    `reason` varchar(1000) NOT NULL COMMENT '申诉原因',
    `evidence` json DEFAULT NULL COMMENT '证据图片列表',
    `status` varchar(32) NOT NULL DEFAULT 'pending' COMMENT '状态(pending待处理,processing处理中,completed已完成)',
    `result` varchar(500) DEFAULT NULL COMMENT '处理结果',
    `result_time` datetime DEFAULT NULL COMMENT '处理时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_order_id` (`order_id`),
    KEY `idx_complainant_id` (`complainant_id`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='申诉表';

-- ==================== 支付管理模块 ====================

-- 账户表
CREATE TABLE IF NOT EXISTS `universe_life_account` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `balance` decimal(19,4) NOT NULL DEFAULT '0.0000' COMMENT '账户余额',
    `frozen_balance` decimal(19,4) NOT NULL DEFAULT '0.0000' COMMENT '冻结金额',
    `total_income` decimal(19,4) NOT NULL DEFAULT '0.0000' COMMENT '累计收入',
    `total_expense` decimal(19,4) NOT NULL DEFAULT '0.0000' COMMENT '累计支出',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账户表';

-- 资金流水表
CREATE TABLE IF NOT EXISTS `universe_life_transaction` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `transaction_no` varchar(64) NOT NULL COMMENT '流水号',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `type` varchar(32) NOT NULL COMMENT '类型(recharge充值,payment支付,freeze冻结,unfreeze解冻,income收入,withdraw提现)',
    `amount` decimal(19,4) NOT NULL COMMENT '金额',
    `before_balance` decimal(19,4) NOT NULL COMMENT '变动前余额',
    `after_balance` decimal(19,4) NOT NULL COMMENT '变动后余额',
    `order_id` bigint unsigned DEFAULT NULL COMMENT '关联订单ID',
    `status` varchar(32) NOT NULL DEFAULT 'pending' COMMENT '状态(pending待处理,success成功,failed失败)',
    `remark` varchar(500) DEFAULT NULL COMMENT '备注',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_transaction_no` (`transaction_no`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_type` (`type`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资金流水表';

-- 支付订单表
CREATE TABLE IF NOT EXISTS `universe_life_payment` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `payment_no` varchar(64) NOT NULL COMMENT '支付单号',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `amount` decimal(19,4) NOT NULL COMMENT '支付金额',
    `payment_method` varchar(32) NOT NULL COMMENT '支付方式(wechat微信,alipay支付宝,bank银行卡)',
    `payment_type` varchar(32) NOT NULL COMMENT '支付类型(deposit保证金,recharge充值,withdraw提现)',
    `status` varchar(32) NOT NULL DEFAULT 'pending' COMMENT '状态(pending待支付,success成功,failed失败,cancelled已取消)',
    `trade_no` varchar(128) DEFAULT NULL COMMENT '第三方交易号',
    `notify_data` json DEFAULT NULL COMMENT '回调数据',
    `notify_time` datetime DEFAULT NULL COMMENT '回调时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_payment_no` (`payment_no`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='支付订单表';

-- ==================== 即时通讯模块 ====================

-- 会话表
CREATE TABLE IF NOT EXISTS `universe_life_chat_session` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `session_type` varchar(32) NOT NULL COMMENT '会话类型(private私聊,group群聊,customer_service客服)',
    `name` varchar(128) DEFAULT NULL COMMENT '会话名称(群聊/客服)',
    `avatar` varchar(500) DEFAULT NULL COMMENT '会话头像',
    `last_message` varchar(255) DEFAULT NULL COMMENT '最后消息摘要',
    `last_message_time` datetime DEFAULT NULL COMMENT '最后消息时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话表';

-- 会话成员表
CREATE TABLE IF NOT EXISTS `universe_life_chat_session_member` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `session_id` bigint unsigned NOT NULL COMMENT '会话ID',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `role` varchar(32) DEFAULT NULL COMMENT '角色(owner群主,admin管理员,member成员)',
    `is_muted` tinyint NOT NULL DEFAULT '0' COMMENT '是否禁言(0否,1是)',
    `is_pinned` tinyint NOT NULL DEFAULT '0' COMMENT '是否置顶(0否,1是)',
    `is_not_disturb` tinyint NOT NULL DEFAULT '0' COMMENT '是否免打扰(0否,1是)',
    `last_read_time` datetime DEFAULT NULL COMMENT '最后已读时间',
    `unread_count` int NOT NULL DEFAULT '0' COMMENT '未读数',
    `join_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_session_user` (`session_id`, `user_id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话成员表';

-- 消息表
CREATE TABLE IF NOT EXISTS `universe_life_chat_message` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `session_id` bigint unsigned NOT NULL COMMENT '会话ID',
    `sender_id` bigint unsigned NOT NULL COMMENT '发送者ID',
    `message_type` varchar(32) NOT NULL COMMENT '消息类型(text文本,image图片,file文件,system系统)',
    `content` text COMMENT '消息内容',
    `attachments` json DEFAULT NULL COMMENT '附件列表',
    `seq` bigint NOT NULL COMMENT '消息序号',
    `is_recalled` tinyint NOT NULL DEFAULT '0' COMMENT '是否撤回(0否,1是)',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_session_id` (`session_id`),
    KEY `idx_sender_id` (`sender_id`),
    KEY `idx_seq` (`seq`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

-- 消息已读表
CREATE TABLE IF NOT EXISTS `universe_life_chat_message_read` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `message_id` bigint unsigned NOT NULL COMMENT '消息ID',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `read_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '阅读时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_message_user` (`message_id`, `user_id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息已读表';

-- ==================== 公共模块 ====================

-- 站内消息通知表
CREATE TABLE IF NOT EXISTS `universe_life_notice` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` bigint unsigned NOT NULL COMMENT '接收用户ID',
    `title` varchar(128) NOT NULL COMMENT '通知标题',
    `content` text COMMENT '通知内容',
    `type` varchar(32) NOT NULL COMMENT '通知类型(task任务,trade交易,system系统)',
    `related_id` bigint unsigned DEFAULT NULL COMMENT '关联ID',
    `is_read` tinyint NOT NULL DEFAULT '0' COMMENT '是否已读(0否,1是)',
    `read_time` datetime DEFAULT NULL COMMENT '阅读时间',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_is_read` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站内消息通知表';

-- 验证码表
CREATE TABLE IF NOT EXISTS `universe_life_verify_code` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `biz_type` varchar(32) NOT NULL COMMENT '业务类型(register注册,login登录,reset_password找回密码,bind_phone绑定手机)',
    `target` varchar(128) NOT NULL COMMENT '目标(手机号/邮箱)',
    `code` varchar(16) NOT NULL COMMENT '验证码',
    `expire_time` datetime NOT NULL COMMENT '过期时间',
    `status` varchar(32) NOT NULL DEFAULT 'unused' COMMENT '状态(unused未使用,used已使用,expired已过期)',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_target` (`target`),
    KEY `idx_expire_time` (`expire_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='验证码表';

-- 文件表
CREATE TABLE IF NOT EXISTS `universe_life_file` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `file_name` varchar(255) NOT NULL COMMENT '文件名称',
    `file_url` varchar(500) NOT NULL COMMENT '文件URL',
    `file_size` bigint unsigned NOT NULL COMMENT '文件大小(字节)',
    `file_type` varchar(64) DEFAULT NULL COMMENT '文件类型',
    `upload_type` varchar(32) NOT NULL COMMENT '上传类型(avatar头像,attachment附件,task_task任务附件,chat消息)',
    `uploader_id` bigint unsigned NOT NULL COMMENT '上传者ID',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    KEY `idx_uploader_id` (`uploader_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文件表';

-- 初始化默认角色数据
INSERT INTO `universe_life_role` (`role_name`, `role_key`, `description`, `status`) VALUES
('系统管理员', 'admin', '系统管理员，拥有所有权限', 1),
('审核员', 'auditor', '负责任务审核', 1),
('普通用户', 'user', '普通用户', 1);

-- 初始化默认权限数据
INSERT INTO `universe_life_permission` (`permission_name`, `permission_key`, `resource_type`, `parent_id`, `path`, `component`, `sort`) VALUES
('系统管理', 'system', 'menu', 0, '/system', 'Layout', 100),
('用户管理', 'system:user', 'menu', 0, '/system/user', 'system/User', 1),
('角色管理', 'system:role', 'menu', 0, '/system/role', 'system/Role', 2),
('任务管理', 'task', 'menu', 0, '/task', 'Layout', 50),
('任务列表', 'task:list', 'menu', 0, '/task/list', 'task/TaskList', 1),
('任务发布', 'task:publish', 'menu', 0, '/task/publish', 'task/TaskPublish', 2),
('任务审核', 'task:audit', 'menu', 0, '/task/audit', 'task/TaskAudit', 3),
('交易管理', 'trade', 'menu', 0, '/trade', 'Layout', 60),
('订单列表', 'trade:order', 'menu', 0, '/trade/order', 'trade/OrderList', 1),
('申诉处理', 'trade:complaint', 'menu', 0, '/trade/complaint', 'trade/ComplaintList', 2),
('支付管理', 'payment', 'menu', 0, '/payment', 'Layout', 70),
('充值', 'payment:recharge', 'menu', 0, '/payment/recharge', 'payment/Recharge', 1),
('提现', 'payment:withdraw', 'menu', 0, '/payment/withdraw', 'payment/Withdraw', 2),
('消息中心', 'chat', 'menu', 0, '/chat', 'Layout', 80),
('消息列表', 'chat:list', 'menu', 0, '/chat/list', 'chat/ChatList', 1),
('个人中心', 'profile', 'menu', 0, '/profile', 'Layout', 90),
('我的信息', 'profile:info', 'menu', 0, '/profile/info', 'profile/Info', 1),
('账号设置', 'profile:setting', 'menu', 0, '/profile/setting', 'profile/Setting', 2);

-- 初始化默认管理员用户 (密码: admin123)
-- 密码使用BCrypt加密: $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO
INSERT INTO `universe_life_user` (`username`, `password`, `nickname`, `email`, `phone`, `status`, `credit_score`) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '系统管理员', 'admin@universe.life', '13800138000', 1, 100),
('user', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '测试用户', 'user@universe.life', '13800138001', 1, 100);

-- 关联用户角色
INSERT INTO `universe_life_user_role` (`user_id`, `role_id`) VALUES
(1, 1),  -- admin -> admin角色
(2, 3);  -- user -> user角色

-- 用户收藏表
CREATE TABLE IF NOT EXISTS `universe_life_favorite` (
    `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
    `task_id` bigint unsigned NOT NULL COMMENT '任务ID',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
    `version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_task` (`user_id`, `task_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_task_id` (`task_id`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户收藏表';

-- 初始化默认任务分类数据
INSERT INTO `universe_life_task_category` (`category_name`, `icon`, `sort`) VALUES
('游戏服务', 'game', 1),
('企业服务', 'enterprise', 2),
('校园服务', 'school', 3),
('设计创意', 'design', 4),
('生活服务', 'life', 5),
('其他', 'other', 99);

-- ==================== 初始化测试数据 ====================

-- 初始化测试任务数据
INSERT INTO `universe_life_task` (`title`, `description`, `category_id`, `publisher_id`, `reward_amount`, `deposit_amount`, `deadline`, `max_acceptors`, `current_acceptors`, `status`, `view_count`) VALUES
('Python数据分析代写 | 完整报告+代码', '需要完成一份数据分析报告，包含数据清洗、可视化和结论分析。数据已提供，需要专业的Python技能。', 2, 1, 399.0000, 199.5000, '2026-03-15 23:59:59', 1, 0, 'recruiting', 2340),
('专业Logo设计 | 原创品牌设计 | VI系统', '为新创公司设计品牌Logo，需要包含VI基础系统设计，要求原创、可商用。', 4, 1, 168.0000, 84.0000, '2026-03-20 23:59:59', 2, 1, 'ongoing', 1850),
('校园快递代取 | 当天送达 | 免手续费', '需要代取快递，地址在XX大学XX校区，要求当天送达。', 3, 2, 5.0000, 2.5000, '2026-02-20 23:59:59', 5, 3, 'recruiting', 8960),
('毕业论文查重 | 知网/维普/万方 | 快速出结果', '需要查重服务，要求使用正规渠道，保证论文安全不泄露。', 3, 2, 58.0000, 29.0000, '2026-02-28 23:59:59', 10, 8, 'completed', 5680),
('小程序开发 | 微信/支付宝小程序', '需要开发一个电商类小程序，包含商品展示、购物车、订单管理等功能。', 2, 1, 1888.0000, 944.0000, '2026-04-01 23:59:59', 1, 0, 'recruiting', 980),
('游戏代练 | 王者荣耀上王者', '帮忙代练王者荣耀，从星耀上到王者段位，要求手打不封号。', 1, 2, 299.0000, 149.5000, '2026-03-10 23:59:59', 3, 1, 'ongoing', 3200),
('PPT制作 | 商务汇报PPT', '需要制作一份商务汇报PPT，约20页，要求设计精美、逻辑清晰。', 2, 1, 128.0000, 64.0000, '2026-03-05 23:59:59', 2, 0, 'recruiting', 1560),
('视频剪辑 | 短视频剪辑', '需要剪辑一条3-5分钟的短视频，包含字幕、配乐、特效。', 4, 2, 88.0000, 44.0000, '2026-02-25 23:59:59', 3, 2, 'completed', 2100),
('文案撰写 | 产品介绍文案', '撰写一篇产品介绍文案，约500字，要求吸引人、有创意。', 2, 1, 68.0000, 34.0000, '2026-03-08 23:59:59', 2, 0, 'recruiting', 890),
('照片修图 | 人像精修', '需要精修10张人像照片，要求自然美观、不失真。', 4, 2, 38.0000, 19.0000, '2026-02-22 23:59:59', 5, 4, 'recruiting', 1450);

-- 初始化测试收藏数据（用户2收藏了任务1、3、5、7、9）
INSERT INTO `universe_life_favorite` (`user_id`, `task_id`, `create_time`) VALUES
(2, 1, '2026-02-14 10:30:00'),
(2, 3, '2026-02-13 15:20:00'),
(2, 5, '2026-02-14 09:15:00'),
(2, 7, '2026-02-12 18:45:00'),
(2, 9, '2026-02-14 14:00:00');

-- 初始化用户账户数据
INSERT INTO `universe_life_account` (`user_id`, `balance`, `frozen_balance`, `total_income`, `total_expense`) VALUES
(1, 10000.0000, 0.0000, 5000.0000, 2000.0000),
(2, 5000.0000, 500.0000, 2000.0000, 1500.0000);

package com.universe.life.common.exception;

public final class ErrorMessageConstants {

    private ErrorMessageConstants() {
    }

    public static final String SERVICE_ERROR = "服务异常";
    public static final String VALIDATION_FAILED = "参数校验失败";
    public static final String BAD_CREDENTIALS = "用户名或密码错误";
    public static final String ACCOUNT_TEMPORARILY_LOCKED = "账号已被临时锁定，请稍后再试";
    public static final String TASK_NOT_FOUND = "任务不存在";
    public static final String TASK_ALREADY_EXPIRED = "任务已过期";
    public static final String TASK_FULL = "任务报名人数已满";
    public static final String TASK_NOT_OPEN_FOR_APPLY = "任务当前不可接单";
    public static final String ORDER_NOT_FOUND = "订单不存在";
    public static final String ORDER_NOT_READY_FOR_PAYMENT = "订单当前不可支付";
    public static final String ORDER_STATUS_INVALID = "订单状态不正确";
    public static final String ORDER_STATUS_INVALID_FOR_PROGRESS = "当前订单状态不可提交进度";
    public static final String ORDER_STATUS_INVALID_FOR_DELIVERY = "当前订单状态不可交付";
    public static final String ORDER_PERMISSION_DENIED = "订单权限不足";
    public static final String PAYMENT_NOT_FOUND = "支付记录不存在";
    public static final String PAYMENT_PERMISSION_DENIED = "支付权限不足";
    public static final String PAYMENT_STATUS_INVALID = "支付状态不正确";
    public static final String PAYMENT_TYPE_NOT_SUPPORTED = "支付方式不支持";
    public static final String PAYMENT_CHANNEL_CREATE_FAILED = "支付渠道下单失败";
    public static final String AMOUNT_INVALID = "金额不合法";
    public static final String WITHDRAW_ACCOUNT_REQUIRED = "提现账户不能为空";
    public static final String UNAUTHORIZED = "未登录或登录已失效";
    public static final String INVALID_TOKEN = "登录凭证无效";
    public static final String INVALID_TOKEN_TYPE = "令牌类型错误";
    public static final String REFRESH_TOKEN_REVOKED = "刷新令牌已失效";
    public static final String CAPTCHA_INVALID = "验证码错误或已失效";
    public static final String CAPTCHA_SEND_TOO_FREQUENT = "验证码发送过于频繁，请稍后再试";
    public static final String CAPTCHA_EMAIL_SEND_FAILED = "验证码邮件发送失败";
    public static final String USER_NOT_FOUND = "用户不存在";
    public static final String EMAIL_USER_NOT_FOUND = "邮箱账号不存在";
    public static final String EMAIL_ALREADY_EXISTS = "邮箱已存在";
    public static final String USERNAME_ALREADY_EXISTS = "用户名已存在";
    public static final String OLD_PASSWORD_INVALID = "旧密码错误";
    public static final String BIND_TICKET_INVALID = "绑定凭证无效或已过期";
    public static final String WECHAT_ALREADY_BOUND = "微信已被绑定";
    public static final String WECHAT_AUTH_REQUIRED = "需要先完成微信授权";
    public static final String WECHAT_STATE_INVALID = "微信授权状态无效";
    public static final String REDIRECT_URI_REQUIRED = "回调地址不能为空";
    public static final String REDIRECT_URI_INVALID = "回调地址不合法";
    public static final String WECHAT_OAUTH_REQUEST_FAILED = "微信授权请求失败";
    public static final String WECHAT_OAUTH_NOT_CONFIGURED = "微信授权配置未完成";
    public static final String WECHAT_CALLBACK_TOKEN_NOT_CONFIGURED = "微信回调令牌未配置";
    public static final String SHA1_UNAVAILABLE = "系统签名能力不可用";
    public static final String APPEAL_NOT_FOUND = "申诉记录不存在";
    public static final String APPEAL_PERMISSION_DENIED = "申诉权限不足";
    public static final String APPEAL_ALREADY_COMPLETED = "申诉已处理完成";
    public static final String USER_ID_OR_ORDER_ID_REQUIRED = "userId 或 orderId 至少填写一个";
    public static final String NOTIFICATION_NOT_FOUND = "通知不存在";
    public static final String ONLY_WORKER_CAN_SUBMIT_PROGRESS = "仅接单人可提交进度";
    public static final String ONLY_WORKER_CAN_DELIVER_ORDER = "仅接单人可提交交付";
    public static final String AVATAR_UPLOAD_FAILED = "头像上传失败";
    public static final String AVATAR_NOT_FOUND = "头像不存在";
    public static final String AVATAR_FILE_EMPTY = "头像文件不能为空";
    public static final String AVATAR_FILE_TOO_LARGE = "头像文件过大";
    public static final String AVATAR_FILE_TYPE_NOT_SUPPORTED = "头像文件类型不支持";
    public static final String PARENT_DEPARTMENT_NOT_FOUND = "上级部门不存在";
    public static final String LEADER_USER_NOT_FOUND = "负责人用户不存在";
    public static final String DEPARTMENT_NOT_FOUND = "部门不存在";
    public static final String WECHAT_PAY_CREATE_ORDER_FAILED = "微信支付下单失败";
    public static final String WECHAT_PRIVATE_KEY_FILE_NOT_FOUND = "微信支付私钥文件不存在";
    public static final String WECHAT_PAY_CONFIG_INVALID = "微信支付配置不完整";
    public static final String NOTIFICATION_RECIPIENT_REQUIRED = "通知接收人不能为空";
    public static final String NOTIFICATION_PERMISSION_DENIED = "通知权限不足";
    public static final String NOTIFICATION_TARGET_USER_ID_REQUIRED = "用户通知需要目标用户ID";
    public static final String NOTIFICATION_TARGET_STAFF_ID_REQUIRED = "员工通知需要员工ID";
    public static final String NOTIFICATION_TARGET_DEPARTMENT_ID_REQUIRED = "部门通知需要部门ID";
    public static final String NOTIFICATION_TARGET_TYPE_UNSUPPORTED = "不支持的通知目标类型";
}
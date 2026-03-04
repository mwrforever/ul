# 需求
## 实现文件上传功能，下载，核心流程如下：
1. 上传文件，前端到后端拿凭证，凭证基于环境变量配置的内容生成，redis缓存
2. 前端拿到凭证后上传文件（前端只能操作临时桶，并且需要将临时凭证缓存到前端）
3. 上传成功后告诉后端将这个文件转移到正式桶(后端直接使用密钥将临时桶中文件迁移到正式桶)
4. 转移成功拿到key，到对应的签名接口进行链接签名（数据库存储key，签名接口有单签名以及批量签名，批量最多50个）
5. 使用签名链接访问


## 其他配置
1. 环境配置如下：COS_SECRET_ID COS_SECRET_KEY TEMP_COS_BUCKET FORMAL_COS_BUCKET COS_STS_EXTERNAL_ID COS_CHAT_SIGN_EXPIRE_MINUTES COS_STS_DURATION_SECONDS TEMP_COS_ASSENBLE_ROLE

# 宪法要求：必须包含中文注释








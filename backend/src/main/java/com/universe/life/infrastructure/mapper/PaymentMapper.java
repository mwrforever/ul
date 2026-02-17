package com.universe.life.infrastructure.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.universe.life.infrastructure.po.PaymentPO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PaymentMapper extends BaseMapper<PaymentPO> {
}

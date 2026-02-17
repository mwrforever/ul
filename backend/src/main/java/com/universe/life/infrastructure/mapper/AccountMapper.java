package com.universe.life.infrastructure.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.universe.life.infrastructure.po.AccountPO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AccountMapper extends BaseMapper<AccountPO> {
}

package com.universe.life.infrastructure.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.universe.life.infrastructure.po.FavoritePO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * 收藏Mapper接口
 * 遵循阿里云DDD规范：基础设施层数据访问
 */
@Mapper
public interface FavoriteMapper extends BaseMapper<FavoritePO> {

    /**
     * 根据用户ID和任务ID查询收藏
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     * @return 收藏PO
     */
    @Select("SELECT * FROM universe_life_favorite WHERE user_id = #{userId} AND task_id = #{taskId} AND deleted = 0")
    FavoritePO selectByUserIdAndTaskId(@Param("userId") Long userId, @Param("taskId") Long taskId);

    /**
     * 检查用户是否已收藏指定任务
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM universe_life_favorite WHERE user_id = #{userId} AND task_id = #{taskId} AND deleted = 0")
    Long countByUserIdAndTaskId(@Param("userId") Long userId, @Param("taskId") Long taskId);

    /**
     * 查询用户收藏总数
     *
     * @param userId 用户ID
     * @return 收藏数量
     */
    @Select("SELECT COUNT(*) FROM universe_life_favorite WHERE user_id = #{userId} AND deleted = 0")
    Long countByUserId(@Param("userId") Long userId);
}

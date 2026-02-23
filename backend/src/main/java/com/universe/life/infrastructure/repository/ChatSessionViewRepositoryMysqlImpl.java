package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.ChatSessionViewEntity;
import com.universe.life.domain.repository.ChatSessionViewRepository;
import com.universe.life.infrastructure.persistence.mapper.ChatSessionViewMapper;
import com.universe.life.infrastructure.persistence.po.ChatSessionViewPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class ChatSessionViewRepositoryMysqlImpl implements ChatSessionViewRepository {

    private final ChatSessionViewMapper chatSessionViewMapper;

    public ChatSessionViewRepositoryMysqlImpl(ChatSessionViewMapper chatSessionViewMapper) {
        this.chatSessionViewMapper = chatSessionViewMapper;
    }

    @Override
    public ChatSessionViewEntity saveSessionView(ChatSessionViewEntity chatSessionViewEntity) {
        ChatSessionViewPO po = toPO(chatSessionViewEntity);
        if (po.getId() == null) {
            try {
                chatSessionViewMapper.insert(po);
                chatSessionViewEntity.setId(po.getId());
                return chatSessionViewEntity;
            } catch (DuplicateKeyException duplicateKeyException) {
                Optional<ChatSessionViewEntity> existing = findBySessionIdAndUserId(po.getSessionId(), po.getUserId());
                if (existing.isEmpty() || existing.get().getId() == null) {
                    throw duplicateKeyException;
                }
                po.setId(existing.get().getId());
            }
        }
        chatSessionViewMapper.updateById(po);
        chatSessionViewEntity.setId(po.getId());
        return chatSessionViewEntity;
    }

    @Override
    public Optional<ChatSessionViewEntity> findBySessionIdAndUserId(String sessionId, Long userId) {
        LambdaQueryWrapper<ChatSessionViewPO> wrapper = new LambdaQueryWrapper<ChatSessionViewPO>()
                .eq(ChatSessionViewPO::getSessionId, sessionId)
                .eq(ChatSessionViewPO::getUserId, userId)
                .last("limit 1");
        return Optional.ofNullable(toEntity(chatSessionViewMapper.selectOne(wrapper)));
    }

    @Override
    public List<ChatSessionViewEntity> queryByUserId(Long userId) {
        LambdaQueryWrapper<ChatSessionViewPO> wrapper = new LambdaQueryWrapper<ChatSessionViewPO>()
                .eq(ChatSessionViewPO::getUserId, userId)
                .orderByDesc(ChatSessionViewPO::getTopFlag)
                .orderByDesc(ChatSessionViewPO::getLastMessageTime);
        List<ChatSessionViewPO> poList = chatSessionViewMapper.selectList(wrapper);
        List<ChatSessionViewEntity> result = new ArrayList<>(poList.size());
        for (ChatSessionViewPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    @Override
    public List<ChatSessionViewEntity> queryBySessionId(String sessionId) {
        LambdaQueryWrapper<ChatSessionViewPO> wrapper = new LambdaQueryWrapper<ChatSessionViewPO>()
                .eq(ChatSessionViewPO::getSessionId, sessionId);
        List<ChatSessionViewPO> poList = chatSessionViewMapper.selectList(wrapper);
        List<ChatSessionViewEntity> result = new ArrayList<>(poList.size());
        for (ChatSessionViewPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private ChatSessionViewPO toPO(ChatSessionViewEntity entity) {
        ChatSessionViewPO po = new ChatSessionViewPO();
        po.setId(entity.getId());
        po.setSessionId(entity.getSessionId());
        po.setUserId(entity.getUserId());
        po.setTopFlag(entity.getTopFlag());
        po.setMuteFlag(entity.getMuteFlag());
        po.setLastReadSeq(entity.getLastReadSeq());
        po.setLastMessage(entity.getLastMessage());
        po.setLastMessageTime(entity.getLastMessageTime());
        po.setDeletedView(entity.getDeletedView());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private ChatSessionViewEntity toEntity(ChatSessionViewPO po) {
        if (po == null) {
            return null;
        }
        ChatSessionViewEntity entity = new ChatSessionViewEntity();
        entity.setId(po.getId());
        entity.setSessionId(po.getSessionId());
        entity.setUserId(po.getUserId());
        entity.setTopFlag(po.getTopFlag());
        entity.setMuteFlag(po.getMuteFlag());
        entity.setLastReadSeq(po.getLastReadSeq());
        entity.setLastMessage(po.getLastMessage());
        entity.setLastMessageTime(po.getLastMessageTime());
        entity.setDeletedView(po.getDeletedView());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

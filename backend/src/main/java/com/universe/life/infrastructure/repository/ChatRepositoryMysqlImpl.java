package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.domain.repository.ChatRepository;
import com.universe.life.infrastructure.persistence.mapper.ChatMessageMapper;
import com.universe.life.infrastructure.persistence.po.ChatMessagePO;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class ChatRepositoryMysqlImpl implements ChatRepository {

    private final ChatMessageMapper chatMessageMapper;

    public ChatRepositoryMysqlImpl(ChatMessageMapper chatMessageMapper) {
        this.chatMessageMapper = chatMessageMapper;
    }

    @Override
    public ChatMessageEntity saveMessage(ChatMessageEntity chatMessageEntity) {
        ChatMessagePO chatMessagePO = toChatMessagePO(chatMessageEntity);
        if (chatMessagePO.getId() == null) {
            chatMessageMapper.insert(chatMessagePO);
            chatMessageEntity.setId(chatMessagePO.getId());
            return chatMessageEntity;
        }
        chatMessageMapper.updateById(chatMessagePO);
        return chatMessageEntity;
    }

    @Override
    public List<ChatMessageEntity> queryBySessionId(String sessionId, int pageNo, int pageSize) {
        Page<ChatMessagePO> page = new Page<>(pageNo, pageSize);
        LambdaQueryWrapper<ChatMessagePO> wrapper = new LambdaQueryWrapper<ChatMessagePO>()
                .eq(ChatMessagePO::getSessionId, sessionId)
                .orderByAsc(ChatMessagePO::getSeq);
        Page<ChatMessagePO> resultPage = chatMessageMapper.selectPage(page, wrapper);
        List<ChatMessageEntity> result = new ArrayList<>((int) resultPage.getRecords().size());
        for (ChatMessagePO item : resultPage.getRecords()) {
            result.add(toChatMessageEntity(item));
        }
        return result;
    }

    @Override
    public long queryLastSeq(String sessionId) {
        LambdaQueryWrapper<ChatMessagePO> wrapper = new LambdaQueryWrapper<ChatMessagePO>()
                .eq(ChatMessagePO::getSessionId, sessionId)
                .orderByDesc(ChatMessagePO::getSeq)
                .last("limit 1");
        ChatMessagePO po = chatMessageMapper.selectOne(wrapper);
        if (po == null || po.getSeq() == null) {
            return 0L;
        }
        return po.getSeq();
    }

    @Override
    public int countBySessionAfterSeq(String sessionId, long seq) {
        LambdaQueryWrapper<ChatMessagePO> wrapper = new LambdaQueryWrapper<ChatMessagePO>()
                .eq(ChatMessagePO::getSessionId, sessionId)
                .gt(ChatMessagePO::getSeq, seq);
        Long count = chatMessageMapper.selectCount(wrapper);
        return count == null ? 0 : count.intValue();
    }

    private ChatMessagePO toChatMessagePO(ChatMessageEntity entity) {
        ChatMessagePO po = new ChatMessagePO();
        po.setId(entity.getId());
        po.setSessionId(entity.getSessionId());
        po.setSenderId(entity.getSenderId());
        po.setContent(entity.getContent());
        po.setSeq(entity.getSeq());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getCreateTime());
        po.setDeleted(0);
        po.setVersion(0);
        return po;
    }

    private ChatMessageEntity toChatMessageEntity(ChatMessagePO po) {
        ChatMessageEntity entity = new ChatMessageEntity();
        entity.setId(po.getId());
        entity.setSessionId(po.getSessionId());
        entity.setSenderId(po.getSenderId());
        entity.setContent(po.getContent());
        entity.setSeq(po.getSeq());
        entity.setCreateTime(po.getCreateTime());
        return entity;
    }
}

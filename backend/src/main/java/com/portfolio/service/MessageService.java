package com.portfolio.service;

import com.portfolio.config.AppProperties;
import com.portfolio.dto.Dtos.MessageRequest;
import com.portfolio.exception.ApiException;
import com.portfolio.model.Message;
import com.portfolio.repository.MessageRepository;
import com.portfolio.util.Ids;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MessageService {
  private final MessageRepository repo;
  private final AppProperties props;
  private final NotifyService notify;

  public MessageService(MessageRepository repo, AppProperties props, NotifyService notify) {
    this.repo = repo;
    this.props = props;
    this.notify = notify;
  }

  /** Honeypot hits get the same success response but are not stored. */
  public void create(MessageRequest in, String ip) {
    if (in.website() != null && !in.website().isBlank()) return;
    Message m = new Message();
    m.setName(in.name().trim());
    m.setEmail(in.email().trim());
    m.setMessage(in.message().trim());
    m.setIpHash(hashIp(ip));
    repo.save(m);
    notify.newMessage(m.getName(), m.getEmail(), m.getMessage());
  }

  @Transactional(readOnly = true)
  public List<Message> list(String status) {
    return status == null || status.isBlank() ? repo.findTop500ByOrderByIdDesc() : repo.findTop500ByStatusOrderByIdDesc(status);
  }

  public Message setStatus(String id, String status) {
    Message m = repo.findById(Ids.parse(id)).orElseThrow(ApiException::notFoundDefault);
    m.setStatus(status);
    return m;
  }

  /** Salted hash: lets you spot repeat senders without storing raw IPs. */
  private String hashIp(String ip) {
    try {
      byte[] d = MessageDigest.getInstance("SHA-256").digest((props.ipHashSalt() + ip).getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(d).substring(0, 32);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}

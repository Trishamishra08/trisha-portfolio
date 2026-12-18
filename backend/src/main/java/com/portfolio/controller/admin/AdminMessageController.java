package com.portfolio.controller.admin;

import com.portfolio.dto.Dtos.MessageStatusRequest;
import com.portfolio.dto.Dtos.MessageView;
import com.portfolio.service.MessageService;
import com.portfolio.util.Api;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/messages")
public class AdminMessageController {
  private final MessageService messages;

  public AdminMessageController(MessageService messages) {
    this.messages = messages;
  }

  @GetMapping
  public ResponseEntity<?> list(@RequestParam(required = false) String status) {
    return Api.ok(messages.list(status).stream().map(MessageView::of).toList());
  }

  @PatchMapping("/{id}")
  public ResponseEntity<?> setStatus(@PathVariable String id, @Valid @RequestBody MessageStatusRequest body) {
    return Api.ok(MessageView.of(messages.setStatus(id, body.status())));
  }
}

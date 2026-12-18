package com.portfolio.controller;

import com.portfolio.dto.Dtos.MessageRequest;
import com.portfolio.service.MessageService;
import com.portfolio.util.Api;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/messages")
public class PublicMessageController {
  private final MessageService messages;

  public PublicMessageController(MessageService messages) {
    this.messages = messages;
  }

  @PostMapping
  public ResponseEntity<?> create(@Valid @RequestBody MessageRequest body, HttpServletRequest req) {
    messages.create(body, req.getRemoteAddr());
    return Api.created(null); // same answer for honeypot hits, so bots learn nothing
  }
}

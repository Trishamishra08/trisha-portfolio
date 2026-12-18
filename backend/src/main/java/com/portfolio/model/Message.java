package com.portfolio.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "messages")
@Getter
@Setter
public class Message extends BaseEntity {
  private String name;
  private String email;
  private String message;
  /** new | read | archived */
  private String status = "new";
  /** Salted hash: lets you spot repeat senders without storing raw IPs. */
  private String ipHash;
}

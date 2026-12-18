package com.portfolio.security;

/** The signed-in admin, as proven by a valid access cookie. */
public record AdminPrincipal(long id, String email) {}

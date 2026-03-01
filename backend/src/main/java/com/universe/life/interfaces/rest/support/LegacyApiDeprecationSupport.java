package com.universe.life.interfaces.rest.support;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;

public final class LegacyApiDeprecationSupport {

    private LegacyApiDeprecationSupport() {
    }

    public static void markDeprecated(HttpServletResponse response, String successorPath) {
        response.setHeader("Deprecation", "true");
        response.setHeader("Sunset", "Mon, 16 Mar 2026 00:00:00 GMT");
        response.setHeader(HttpHeaders.LINK, "<" + successorPath + ">; rel=\"successor-version\"");
    }
}


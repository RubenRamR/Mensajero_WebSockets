package com.demo.websocketserver.model;

public record Mensaje(
        String tipo,
        String remitente,
        String destinatario,
        String contenido,
        Producto producto
) {
}
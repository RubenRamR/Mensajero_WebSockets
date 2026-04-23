package com.demo.websocketserver.controller;

import com.demo.websocketserver.model.Mensaje;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Controller
public class MensajeController {

    private final SimpMessagingTemplate messagingTemplate;
    private final Set<String> usuariosConectados = ConcurrentHashMap.newKeySet();

    public MensajeController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat")
    public void procesarMensaje(Mensaje mensaje) {

        switch (mensaje.tipo()) {
            case "CONECTAR":
                usuariosConectados.add(mensaje.remitente());
                messagingTemplate.convertAndSend("/tema/usuarios", usuariosConectados);
                break;

            case "CHAT":
            case "PRODUCTO":
                if (mensaje.destinatario() == null || mensaje.destinatario().isEmpty() || mensaje.destinatario().equals("Todos")) {
                    messagingTemplate.convertAndSend("/tema/publico", mensaje);
                } else {
                    messagingTemplate.convertAndSend("/tema/privado/" + mensaje.destinatario(), mensaje);
                    messagingTemplate.convertAndSend("/tema/privado/" + mensaje.remitente(), mensaje);
                }
                break;
        }
    }
}
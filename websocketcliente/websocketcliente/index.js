let stompCliente = null;
let miNombre = "";

const conectarWS = () => {
  miNombre = document.getElementById("txtMiNombre").value.trim();
  if (!miNombre) {
    alert("Escribe un nombre para conectarte");
    return;
  }

  stompCliente = new StompJs.Client({
    webSocketFactory: () => new WebSocket("ws://localhost:8080/websocket"),
  });

  stompCliente.onConnect = () => {
    document.getElementById("seccion-login").style.display = "none";
    document.getElementById("seccion-chat").style.display = "block";

    stompCliente.subscribe("/tema/usuarios", (mensaje) =>
      actualizarListaUsuarios(JSON.parse(mensaje.body)),
    );

    stompCliente.subscribe("/tema/publico", (mensaje) =>
      procesarMensajeEntrante(JSON.parse(mensaje.body)),
    );

    stompCliente.subscribe("/tema/privado/" + miNombre, (mensaje) =>
      procesarMensajeEntrante(JSON.parse(mensaje.body)),
    );

    enviarAlServidor("CONECTAR", null, null);
  };

  stompCliente.activate();
};

const enviarAlServidor = (tipo, destinatario, contenido, producto) => {
  const payload = {
    tipo: tipo,
    remitente: miNombre,
    destinatario: destinatario,
    contenido: contenido,
    producto: producto,
  };

  stompCliente.publish({
    destination: "/app/chat",
    body: JSON.stringify(payload),
  });
};

const procesarMensajeEntrante = (mensajeObj) => {
  if (mensajeObj.tipo === "CHAT") {
    const ul = document.getElementById("ULMensajes");
    const li = document.createElement("li");
    li.classList.add("list-group-item");

    const etiquetaPrivada =
      mensajeObj.destinatario !== "Todos"
        ? "<span class='badge badge-danger'>Privado</span>"
        : "<span class='badge badge-info'>Público</span>";
    li.innerHTML = `${etiquetaPrivada} <strong>${mensajeObj.remitente}:</strong> ${mensajeObj.contenido}`;

    ul.appendChild(li);
  } else if (mensajeObj.tipo === "PRODUCTO") {
    const tbody = document.getElementById("tablaProductosBody");
    const tr = document.createElement("tr");

    tr.innerHTML = `
            <td>${mensajeObj.producto.id}</td>
            <td>${mensajeObj.producto.nombre}</td>
            <td>${mensajeObj.producto.marca}</td>
            <td>$${mensajeObj.producto.precio}</td>
            <td><small>${mensajeObj.remitente}</small></td>
        `;
    tbody.appendChild(tr);
  }
};

const actualizarListaUsuarios = (usuariosArray) => {
  const selectMsg = document.getElementById("destinatarioMensaje");
  const selectProd = document.getElementById("destinatarioProducto");

  selectMsg.innerHTML = '<option value="Todos">Todos (Público)</option>';
  selectProd.innerHTML = '<option value="Todos">Todos (Público)</option>';

  usuariosArray.forEach((user) => {
    if (user !== miNombre) {
      selectMsg.appendChild(new Option(user, user));
      selectProd.appendChild(new Option(user, user));
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnConectar").addEventListener("click", conectarWS);

  document.getElementById("btnEnviarMensaje").addEventListener("click", () => {
    const contenido = document.getElementById("txtMensaje").value;
    const destinatario = document.getElementById("destinatarioMensaje").value;

    if (contenido.trim() !== "") {
      enviarAlServidor("CHAT", destinatario, contenido, null);
      document.getElementById("txtMensaje").value = "";
    }
  });

  document.getElementById("btnEnviarProducto").addEventListener("click", () => {
    const destinatario = document.getElementById("destinatarioProducto").value;

    const prodObj = {
      id: document.getElementById("prodId").value,
      nombre: document.getElementById("prodNombre").value,
      marca: document.getElementById("prodMarca").value,
      precio: parseFloat(document.getElementById("prodPrecio").value) || 0.0,
    };

    enviarAlServidor("PRODUCTO", destinatario, null, prodObj);

    document.getElementById("prodId").value = "";
    document.getElementById("prodNombre").value = "";
    document.getElementById("prodMarca").value = "";
    document.getElementById("prodPrecio").value = "";
  });
});

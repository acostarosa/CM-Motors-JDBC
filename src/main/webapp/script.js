
// C&M MOTORS - SCRIPT PRINCIPAL
// Clientes: MySQL mediante ClienteServlet
// Vehículos: localStorage
// Inicio de sesión: LoginServlet y SesionServlet
// ======================================================


// ======================================================
// 1. FUNCIONES GENERALES
// ======================================================

function obtenerElemento(id) {
    return document.getElementById(id);
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, function(caracter) {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];
    });
}

function guardarDatos(clave, datos) {
    try {
        localStorage.setItem(clave, JSON.stringify(datos));
        return true;
    } catch (error) {
        console.error("Error al guardar los datos:", error);
        return false;
    }
}

function cargarDatos(clave) {
    try {
        return JSON.parse(localStorage.getItem(clave) || "[]");
    } catch (error) {
        console.error("Error al cargar los datos:", error);
        return [];
    }
}

function mostrarMensaje(id, mensaje, tipo = "") {
    const elemento = obtenerElemento(id);

    if (!elemento) return;

    elemento.textContent = mensaje;
    elemento.className = "mensaje";

    if (tipo) {
        elemento.classList.add(tipo);
    }
}

async function leerRespuestaJSON(respuesta) {
    const texto = await respuesta.text();

    try {
        return texto ? JSON.parse(texto) : {};
    } catch (error) {
        return { mensaje: texto };
    }
}


// ======================================================
// 2. VARIABLES GENERALES
// ======================================================

let clientesRegistrados = [];
let vehiculosRegistrados = cargarDatos("cmMotorsVehiculos");

let clienteSeleccionado = null;
let placaVehiculoEnEdicion = null;
let rolActual = "";


// ======================================================
// 3. CONTROL DE VISTAS
// ======================================================

function mostrarVista(nombre, boton) {

    // Compatibilidad con el nombre anterior "panel".
    if (nombre === "panel") {
        nombre = "principal";
    }

    const permisos = obtenerPermisosRol(rolActual);

    // Evitar que se abra una pantalla no autorizada.
    if (rolActual && !permisos.includes(nombre)) {
        return;
    }

    document.querySelectorAll(".vista").forEach(function(vista) {
        vista.classList.remove("activa");
    });

    const pantalla = obtenerElemento("pantalla-" + nombre);

    if (pantalla) {
        pantalla.classList.add("activa");
    }

    document.querySelectorAll(".sidebar button").forEach(function(item) {
        item.classList.remove("activo");
    });

    if (boton) {
        boton.classList.add("activo");
    } else {
        const nombreMenu = nombre === "principal" ? "panel" : nombre;

        const botonMenu = document.querySelector(
            '.sidebar button[data-pantalla="' + nombreMenu + '"]'
        );

        if (botonMenu) {
            botonMenu.classList.add("activo");
        }
    }
}


// ======================================================
// 4. PERMISOS SEGÚN EL ROL
// ======================================================

function obtenerPermisosRol(rol) {

    if (rol === "Administrador" || rol === "Recepcionista") {
        return [
            "principal",
            "cliente",
            "vehiculo",
            "servicio",
            "orden",
            "inventario",
            "proveedor",
            "facturacion"
        ];
    }

    if (rol === "Mecánico") {
        return [
            "principal",
            "vehiculo",
            "servicio",
            "orden",
            "inventario"
        ];
    }

    return [];
}


function aplicarPermisos(rol) {

    rolActual = rol;

    const permisos = obtenerPermisosRol(rol);

    // Mostrar u ocultar botones del menú lateral.
    document.querySelectorAll(".sidebar button").forEach(function(boton) {

        const pantalla = boton.dataset.pantalla;

        if (pantalla === "usuario") {
            boton.hidden = true;
            return;
        }

        const nombreVista = pantalla === "panel" ? "principal" : pantalla;

        boton.hidden = !permisos.includes(nombreVista);
    });

    // Mostrar u ocultar tarjetas del panel principal.
    document.querySelectorAll(".tarjeta").forEach(function(tarjeta) {

        const boton = tarjeta.querySelector("button");

        if (!boton) {
            tarjeta.hidden = true;
            return;
        }

        const accion = boton.getAttribute("onclick") || "";
        const coincidencia = accion.match(/mostrarVista\('([^']+)'/);

        if (!coincidencia) {
            tarjeta.hidden = true;
            return;
        }

        const nombreVista = coincidencia[1];

        tarjeta.hidden = !permisos.includes(nombreVista);
    });

    // El mecánico consulta repuestos, no administra inventario.
    const menuInventario = document.querySelector(
        '.sidebar button[data-pantalla="inventario"]'
    );

    const tarjetaInventario = Array.from(
        document.querySelectorAll(".tarjeta")
    ).find(function(tarjeta) {
        return tarjeta.querySelector("button")?.getAttribute("onclick")
            ?.includes("mostrarVista('inventario'");
    });

    const tituloInventario = obtenerElemento("pantalla-inventario")
        ?.querySelector("h2");

    const descripcionInventario = obtenerElemento("pantalla-inventario")
        ?.querySelector("p");

    if (rol === "Mecánico") {

        if (menuInventario) {
            menuInventario.textContent = "Repuestos";
        }

        if (tarjetaInventario) {
            const titulo = tarjetaInventario.querySelector("h3");
            const descripcion = tarjetaInventario.querySelector("p");

            if (titulo) titulo.textContent = "Consulta de repuestos";

            if (descripcion) {
                descripcion.textContent = "Consultar repuestos disponibles.";
            }
        }

        if (tituloInventario) {
            tituloInventario.textContent = "Consulta de repuestos";
        }

        if (descripcionInventario) {
            descripcionInventario.textContent =
                "Consulta de repuestos disponibles para el taller.";
        }

    } else {

        if (menuInventario) {
            menuInventario.textContent = "Inventario y repuestos";
        }

        if (tarjetaInventario) {
            const titulo = tarjetaInventario.querySelector("h3");
            const descripcion = tarjetaInventario.querySelector("p");

            if (titulo) titulo.textContent = "Inventario y repuestos";

            if (descripcion) {
                descripcion.textContent = "Controlar existencias.";
            }
        }

        if (tituloInventario) {
            tituloInventario.textContent = "Inventario y repuestos";
        }

        if (descripcionInventario) {
            descripcionInventario.textContent =
                "Control interno de repuestos y existencias del taller.";
        }
    }
}


// ======================================================
// 5. INICIO DE SESIÓN
// ======================================================

const formularioAcceso = obtenerElemento("formularioAcceso");

if (formularioAcceso) {

    formularioAcceso.addEventListener("submit", async function(event) {

        event.preventDefault();

        const correo = obtenerElemento("nombreUsuario").value.trim();
        const contrasena = obtenerElemento("contrasena").value;

        mostrarMensaje("mensajeAcceso", "Verificando datos...");

        const datos = new URLSearchParams();

        datos.append("correo", correo);
        datos.append("contrasena", contrasena);

        try {

            const respuesta = await fetch("login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
                },
                body: datos,
                credentials: "same-origin"
            });

            if (!respuesta.ok) {
                const mensaje = await respuesta.text();

                mostrarMensaje(
                    "mensajeAcceso",
                    mensaje || "Correo o contraseña incorrectos."
                );

                return;
            }

            // Consultar los datos del usuario que inició sesión.
            const respuestaSesion = await fetch("sesion", {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store"
            });

            if (!respuestaSesion.ok) {
                mostrarMensaje(
                    "mensajeAcceso",
                    "No se pudo consultar la sesión del usuario."
                );

                return;
            }

            const usuario = await respuestaSesion.json();

            if (!usuario.nombre || !usuario.rol) {
                mostrarMensaje(
                    "mensajeAcceso",
                    "No se encontraron los datos del usuario."
                );

                return;
            }

            // Mostrar nombre y rol.
            obtenerElemento("nombreUsuarioActivo").textContent = usuario.nombre;
            obtenerElemento("rolUsuarioActivo").textContent = usuario.rol;

            // Ocultar inicio de sesión y mostrar aplicación.
            obtenerElemento("pantallaAcceso").hidden = true;
            obtenerElemento("aplicacion").hidden = false;

            // Aplicar permisos del usuario.
            aplicarPermisos(usuario.rol);

            // Abrir correctamente el panel principal.
            mostrarVista("principal");

            // Cargar información de clientes y vehículos.
            await cargarClientes();

            vehiculosRegistrados = cargarDatos("cmMotorsVehiculos");

            mostrarVehiculos();
            actualizarSelectVehiculos();

            formularioAcceso.reset();

            mostrarMensaje("mensajeAcceso", "");

        } catch (error) {

            console.error("Error al iniciar sesión:", error);

            mostrarMensaje(
                "mensajeAcceso",
                "No fue posible conectar con el servidor."
            );
        }
    });
}


// ======================================================
// 6. MÓDULO DE CLIENTES - CONSULTAR
// ======================================================

async function cargarClientes() {

    try {

        const respuesta = await fetch("clientes", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar los clientes.");
        }

        clientesRegistrados = await respuesta.json();

        actualizarSelectClientes();

        const consultaCliente = obtenerElemento("consultaCliente");

        if (consultaCliente && consultaCliente.value) {

            const cliente = clientesRegistrados.find(function(item) {
                return String(item.id_cliente) === String(consultaCliente.value);
            });

            if (cliente) {
                mostrarDatosCliente(cliente.id_cliente);
            } else {
                limpiarConsultaCliente();
            }
        }

    } catch (error) {

        console.error("Error al cargar clientes:", error);

        mostrarMensaje(
            "mensajeCliente",
            "No se pudieron cargar los clientes."
        );
    }
}


function actualizarSelectClientes() {

    const consultaCliente = obtenerElemento("consultaCliente");
    const propietarioVehiculo = obtenerElemento("propietarioVehiculo");

    const clienteAnterior = consultaCliente?.value || "";
    const propietarioAnterior = propietarioVehiculo?.value || "";

    if (consultaCliente) {

        consultaCliente.innerHTML =
            '<option value="">Seleccionar cliente</option>';

        clientesRegistrados.forEach(function(cliente) {

            const opcion = document.createElement("option");

            opcion.value = cliente.id_cliente;
            opcion.textContent =
                cliente.nombre + " - " + cliente.documento;

            consultaCliente.appendChild(opcion);
        });

        if (clientesRegistrados.some(function(cliente) {
            return String(cliente.id_cliente) === clienteAnterior;
        })) {
            consultaCliente.value = clienteAnterior;
        }
    }

    if (propietarioVehiculo) {

        propietarioVehiculo.innerHTML =
            '<option value="">Seleccionar cliente</option>';

        clientesRegistrados.forEach(function(cliente) {

            const opcion = document.createElement("option");

            // Se guarda el documento para relacionar el vehículo.
            opcion.value = cliente.documento;

            opcion.textContent =
                cliente.nombre + " - " + cliente.documento;

            propietarioVehiculo.appendChild(opcion);
        });

        if (clientesRegistrados.some(function(cliente) {
            return cliente.documento === propietarioAnterior;
        })) {
            propietarioVehiculo.value = propietarioAnterior;
        }
    }
}


// ======================================================
// 7. MÓDULO DE CLIENTES - REGISTRAR
// ======================================================

const formularioCliente = obtenerElemento("formularioCliente");

if (formularioCliente) {

    formularioCliente.addEventListener("submit", async function(event) {

        event.preventDefault();

        const datos = new URLSearchParams();

        datos.append("accion", "registrar");
        datos.append("nombre", obtenerElemento("nombreCliente").value.trim());
        datos.append("tipoDocumento", obtenerElemento("tipoDocumento").value);
        datos.append("documento", obtenerElemento("documentoCliente").value.trim());
        datos.append("telefono", obtenerElemento("telefonoCliente").value.trim());
        datos.append("correo", obtenerElemento("correoCliente").value.trim());
        datos.append("direccion", obtenerElemento("direccionCliente").value.trim());

        try {

            const respuesta = await fetch("clientes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
                },
                body: datos,
                credentials: "same-origin"
            });

            const resultado = await leerRespuestaJSON(respuesta);

            if (!respuesta.ok) {
                mostrarMensaje(
                    "mensajeCliente",
                    resultado.mensaje || "No se pudo registrar el cliente."
                );

                return;
            }

            mostrarMensaje(
                "mensajeCliente",
                resultado.mensaje || "Cliente registrado correctamente."
            );

            formularioCliente.reset();

            await cargarClientes();

        } catch (error) {

            console.error("Error al registrar cliente:", error);

            mostrarMensaje(
                "mensajeCliente",
                "Error de conexión al registrar el cliente."
            );
        }
    });
}


// ======================================================
// 8. MÓDULO DE CLIENTES - MOSTRAR INFORMACIÓN
// ======================================================

function mostrarDatosCliente(id) {

    const cliente = clientesRegistrados.find(function(item) {
        return String(item.id_cliente) === String(id);
    });

    if (!cliente) {
        limpiarConsultaCliente();
        return;
    }

    clienteSeleccionado = cliente;

    const contenedor = obtenerElemento("datosClienteSeleccionado");

    if (!contenedor) return;

    const tiposDocumento = ["CC", "CE", "NIT", "Pasaporte"];

    if (!tiposDocumento.includes(cliente.tipo_documento)) {
        tiposDocumento.push(cliente.tipo_documento);
    }

    const opcionesDocumento = tiposDocumento.map(function(tipo) {
        return `
            <option value="${escaparHTML(tipo)}"
                ${tipo === cliente.tipo_documento ? "selected" : ""}>
                ${escaparHTML(tipo)}
            </option>
        `;
    }).join("");

    contenedor.innerHTML = `
        <h3>Datos del cliente</h3>

        <div class="campo">
            <label>Nombre completo</label>
            <input type="text" id="editarNombreCliente"
                value="${escaparHTML(cliente.nombre)}" disabled>
        </div>

        <div class="campo">
            <label>Tipo de documento</label>
            <select id="editarTipoDocumento" disabled>
                ${opcionesDocumento}
            </select>
        </div>

        <div class="campo">
            <label>Número de documento</label>
            <input type="text" id="editarDocumentoCliente"
                value="${escaparHTML(cliente.documento)}" disabled>
        </div>

        <div class="campo">
            <label>Teléfono</label>
            <input type="tel" id="editarTelefonoCliente"
                value="${escaparHTML(cliente.telefono)}" disabled>
        </div>

        <div class="campo">
            <label>Correo electrónico</label>
            <input type="email" id="editarCorreoCliente"
                value="${escaparHTML(cliente.correo)}" disabled>
        </div>

        <div class="campo">
            <label>Dirección</label>
            <input type="text" id="editarDireccionCliente"
                value="${escaparHTML(cliente.direccion)}" disabled>
        </div>
    `;

    obtenerElemento("btnGuardarCambiosCliente").disabled = true;

    mostrarMensaje("mensajeEdicionCliente", "");

    mostrarVehiculosDelCliente(cliente.documento);
}


function limpiarConsultaCliente() {

    clienteSeleccionado = null;

    const contenedor = obtenerElemento("datosClienteSeleccionado");

    if (contenedor) {
        contenedor.innerHTML = "";
    }

    const vehiculos = obtenerElemento("vehiculosDelCliente");

    if (vehiculos) {
        vehiculos.innerHTML = "";
    }

    obtenerElemento("btnGuardarCambiosCliente").disabled = true;

    mostrarMensaje("mensajeEdicionCliente", "");
}


// ======================================================
// 9. MÓDULO DE CLIENTES - SELECCIONAR
// ======================================================

const consultaCliente = obtenerElemento("consultaCliente");

if (consultaCliente) {

    consultaCliente.addEventListener("change", function() {

        if (!this.value) {
            limpiarConsultaCliente();
            return;
        }

        mostrarDatosCliente(this.value);
    });
}


// ======================================================
// 10. MÓDULO DE CLIENTES - ACTIVAR EDICIÓN
// ======================================================

const btnEditarCliente = obtenerElemento("btnEditarCliente");

if (btnEditarCliente) {

    btnEditarCliente.addEventListener("click", function() {

        if (!clienteSeleccionado) {
            mostrarMensaje(
                "mensajeEdicionCliente",
                "Primero selecciona un cliente."
            );

            return;
        }

        const campos = [
            "editarNombreCliente",
            "editarTipoDocumento",
            "editarDocumentoCliente",
            "editarTelefonoCliente",
            "editarCorreoCliente",
            "editarDireccionCliente"
        ];

        campos.forEach(function(id) {
            const campo = obtenerElemento(id);

            if (campo) {
                campo.disabled = false;
            }
        });

        obtenerElemento("btnGuardarCambiosCliente").disabled = false;

        mostrarMensaje(
            "mensajeEdicionCliente",
            "Puedes modificar los datos del cliente."
        );
    });
}


// ======================================================
// 11. MÓDULO DE CLIENTES - GUARDAR CAMBIOS
// ======================================================

const btnGuardarCambiosCliente = obtenerElemento(
    "btnGuardarCambiosCliente"
);

if (btnGuardarCambiosCliente) {

    btnGuardarCambiosCliente.addEventListener("click", guardarCambiosCliente);
}


async function guardarCambiosCliente() {

    if (!clienteSeleccionado) {
        mostrarMensaje(
            "mensajeEdicionCliente",
            "Primero selecciona un cliente."
        );

        return;
    }

    const datos = new URLSearchParams();

    datos.append("accion", "actualizar");
    datos.append("id_cliente", clienteSeleccionado.id_cliente);
    datos.append("nombre", obtenerElemento("editarNombreCliente").value.trim());
    datos.append("tipoDocumento", obtenerElemento("editarTipoDocumento").value);
    datos.append("documento", obtenerElemento("editarDocumentoCliente").value.trim());
    datos.append("telefono", obtenerElemento("editarTelefonoCliente").value.trim());
    datos.append("correo", obtenerElemento("editarCorreoCliente").value.trim());
    datos.append("direccion", obtenerElemento("editarDireccionCliente").value.trim());

    if (!datos.get("nombre") || !datos.get("documento")) {
        mostrarMensaje(
            "mensajeEdicionCliente",
            "El nombre y el documento son obligatorios."
        );

        return;
    }

    try {

        const respuesta = await fetch("clientes", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
            },
            body: datos,
            credentials: "same-origin"
        });

        const resultado = await leerRespuestaJSON(respuesta);

        if (!respuesta.ok) {
            mostrarMensaje(
                "mensajeEdicionCliente",
                resultado.mensaje || "No se pudo actualizar el cliente."
            );

            return;
        }

        const idActual = clienteSeleccionado.id_cliente;

        await cargarClientes();

        const consulta = obtenerElemento("consultaCliente");

        if (consulta) {
            consulta.value = idActual;
        }

        mostrarDatosCliente(idActual);

        mostrarMensaje(
            "mensajeEdicionCliente",
            resultado.mensaje || "Cliente actualizado correctamente."
        );

    } catch (error) {

        console.error("Error al actualizar cliente:", error);

        mostrarMensaje(
            "mensajeEdicionCliente",
            "Error de conexión al actualizar el cliente."
        );
    }
}


// ======================================================
// 12. MÓDULO DE CLIENTES - ELIMINAR
// ======================================================

const btnEliminarCliente = obtenerElemento("btnEliminarCliente");

if (btnEliminarCliente) {

    btnEliminarCliente.addEventListener("click", eliminarCliente);
}


async function eliminarCliente() {

    if (!clienteSeleccionado) {
        mostrarMensaje(
            "mensajeEdicionCliente",
            "Primero selecciona un cliente."
        );

        return;
    }

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar este cliente?"
    );

    if (!confirmar) return;

    const datos = new URLSearchParams();

    datos.append("accion", "eliminar");
    datos.append("id_cliente", clienteSeleccionado.id_cliente);

    try {

        const respuesta = await fetch("clientes", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
            },
            body: datos,
            credentials: "same-origin"
        });

        const resultado = await leerRespuestaJSON(respuesta);

        if (!respuesta.ok) {
            mostrarMensaje(
                "mensajeEdicionCliente",
                resultado.mensaje || "No se pudo eliminar el cliente."
            );

            return;
        }

        limpiarConsultaCliente();

        await cargarClientes();

        mostrarMensaje(
            "mensajeEdicionCliente",
            resultado.mensaje || "Cliente eliminado correctamente."
        );

    } catch (error) {

        console.error("Error al eliminar cliente:", error);

        mostrarMensaje(
            "mensajeEdicionCliente",
            "Error de conexión al eliminar el cliente."
        );
    }
}


// ======================================================
// 13. MÓDULO DE VEHÍCULOS - CONSULTAR Y MOSTRAR
// ======================================================

function mostrarVehiculos() {

    const contenedor = obtenerElemento("listaVehiculos");

    if (!contenedor) return;

    if (vehiculosRegistrados.length === 0) {
        contenedor.innerHTML = "<p>No hay vehículos registrados.</p>";
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Placa</th>
                    <th>Marca</th>
                    <th>Modelo</th>
                    <th>Año</th>
                    <th>Propietario</th>
                </tr>
            </thead>
            <tbody>
    `;

    vehiculosRegistrados.forEach(function(vehiculo) {

        html += `
            <tr>
                <td>${escaparHTML(vehiculo.placa)}</td>
                <td>${escaparHTML(vehiculo.marca)}</td>
                <td>${escaparHTML(vehiculo.modelo)}</td>
                <td>${escaparHTML(vehiculo.anio)}</td>
                <td>${escaparHTML(vehiculo.propietario)}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    contenedor.innerHTML = html;
}


function actualizarSelectVehiculos() {

    const selector = obtenerElemento("consultaVehiculo");

    if (!selector) return;

    const placaAnterior = selector.value;

    selector.innerHTML =
        '<option value="">Seleccionar vehículo</option>';

    vehiculosRegistrados.forEach(function(vehiculo) {

        const opcion = document.createElement("option");

        opcion.value = vehiculo.placa;
        opcion.textContent =
            vehiculo.placa + " - " + vehiculo.marca + " " + vehiculo.modelo;

        selector.appendChild(opcion);
    });

    if (vehiculosRegistrados.some(function(vehiculo) {
        return vehiculo.placa === placaAnterior;
    })) {
        selector.value = placaAnterior;
    }
}


// ======================================================
// 14. VEHÍCULOS ASOCIADOS A CADA CLIENTE
// ======================================================

function mostrarVehiculosDelCliente(documentoCliente) {

    const contenedor = obtenerElemento("vehiculosDelCliente");

    if (!contenedor) return;

    const vehiculosCliente = vehiculosRegistrados.filter(function(vehiculo) {
        return vehiculo.documentoPropietario === documentoCliente;
    });

    if (vehiculosCliente.length === 0) {
        contenedor.innerHTML = "<h3>Vehículos asociados</h3><p>Este cliente no tiene vehículos registrados.</p>";
        return;
    }

    let html = `
        <h3>Vehículos asociados</h3>
        <table>
            <thead>
                <tr>
                    <th>Placa</th>
                    <th>Marca</th>
                    <th>Modelo</th>
                    <th>Color</th>
                </tr>
            </thead>
            <tbody>
    `;

    vehiculosCliente.forEach(function(vehiculo) {

        html += `
            <tr>
                <td>${escaparHTML(vehiculo.placa)}</td>
                <td>${escaparHTML(vehiculo.marca)}</td>
                <td>${escaparHTML(vehiculo.modelo)}</td>
                <td>${escaparHTML(vehiculo.color)}</td>
            </tr>
        `;
    });

    html += "</tbody></table>";

    contenedor.innerHTML = html;
}


// ======================================================
// 15. MÓDULO DE VEHÍCULOS - REGISTRAR Y ACTUALIZAR
// ======================================================

const formularioVehiculo = obtenerElemento("formularioVehiculo");

if (formularioVehiculo) {

    formularioVehiculo.addEventListener("submit", guardarVehiculo);
}


async function guardarVehiculo(event) {

    event.preventDefault();

    const placa = obtenerElemento("placaVehiculo").value.trim().toUpperCase();
    const marca = obtenerElemento("marcaVehiculo").value.trim();
    const modelo = obtenerElemento("modeloVehiculo").value.trim();
    const anio = obtenerElemento("anioVehiculo").value.trim();
    const color = obtenerElemento("colorVehiculo").value.trim();
    const kilometraje = obtenerElemento("kilometrajeVehiculo").value.trim();
    const documentoPropietario = obtenerElemento("propietarioVehiculo").value;

    const cliente = clientesRegistrados.find(function(item) {
        return item.documento === documentoPropietario;
    });

    if (!cliente) {
        mostrarMensaje(
            "mensajeVehiculo",
            "Debes seleccionar un propietario válido."
        );

        return;
    }

    const placaExistente = vehiculosRegistrados.some(function(vehiculo) {
        return vehiculo.placa === placa &&
            vehiculo.placa !== placaVehiculoEnEdicion;
    });

    if (placaExistente) {
        mostrarMensaje(
            "mensajeVehiculo",
            "Ya existe un vehículo registrado con esa placa."
        );

        return;
    }

    const vehiculo = {
        placa: placa,
        marca: marca,
        modelo: modelo,
        anio: anio,
        color: color,
        kilometraje: kilometraje,
        documentoPropietario: cliente.documento,
        propietario: cliente.nombre
    };

    if (placaVehiculoEnEdicion) {

        const indice = vehiculosRegistrados.findIndex(function(item) {
            return item.placa === placaVehiculoEnEdicion;
        });

        if (indice === -1) {
            mostrarMensaje(
                "mensajeVehiculo",
                "No se encontró el vehículo que deseas actualizar."
            );

            return;
        }

        vehiculosRegistrados[indice] = vehiculo;

    } else {

        vehiculosRegistrados.push(vehiculo);
    }

    if (!guardarDatos("cmMotorsVehiculos", vehiculosRegistrados)) {
        mostrarMensaje(
            "mensajeVehiculo",
            "No se pudieron guardar los datos del vehículo."
        );

        return;
    }

    const estabaEditando = Boolean(placaVehiculoEnEdicion);

    resetearFormularioVehiculo();

    mostrarVehiculos();
    actualizarSelectVehiculos();

    if (clienteSeleccionado) {
        mostrarVehiculosDelCliente(clienteSeleccionado.documento);
    }

    mostrarMensaje(
        "mensajeVehiculo",
        estabaEditando
            ? "Vehículo actualizado correctamente."
            : "Vehículo registrado correctamente."
    );
}


// ======================================================
// 16. MÓDULO DE VEHÍCULOS - PREPARAR ACTUALIZACIÓN
// ======================================================

const btnActualizarVehiculo = obtenerElemento("btnActualizarVehiculo");

if (btnActualizarVehiculo) {

    btnActualizarVehiculo.addEventListener("click", prepararActualizacionVehiculo);
}


function prepararActualizacionVehiculo() {

    const selector = obtenerElemento("consultaVehiculo");
    const placa = selector.value;

    if (!placa) {
        mostrarMensaje(
            "mensajeVehiculo",
            "Primero selecciona un vehículo."
        );

        return;
    }

    const vehiculo = vehiculosRegistrados.find(function(item) {
        return item.placa === placa;
    });

    if (!vehiculo) {
        mostrarMensaje(
            "mensajeVehiculo",
            "No se encontró el vehículo seleccionado."
        );

        return;
    }

    obtenerElemento("placaVehiculo").value = vehiculo.placa;
    obtenerElemento("marcaVehiculo").value = vehiculo.marca;
    obtenerElemento("modeloVehiculo").value = vehiculo.modelo;
    obtenerElemento("anioVehiculo").value = vehiculo.anio;
    obtenerElemento("colorVehiculo").value = vehiculo.color;
    obtenerElemento("kilometrajeVehiculo").value = vehiculo.kilometraje;
    obtenerElemento("propietarioVehiculo").value = vehiculo.documentoPropietario;

    // No permitir cambiar la placa durante la edición.
    obtenerElemento("placaVehiculo").readOnly = true;

    placaVehiculoEnEdicion = vehiculo.placa;

    const botonGuardar = formularioVehiculo.querySelector(
        'button[type="submit"]'
    );

    if (botonGuardar) {
        botonGuardar.textContent = "Guardar cambios";
    }

    mostrarMensaje(
        "mensajeVehiculo",
        "Modifica los datos y pulsa Guardar cambios."
    );

    formularioVehiculo.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ======================================================
// 17. MÓDULO DE VEHÍCULOS - CANCELAR EDICIÓN / LIMPIAR
// ======================================================

function resetearFormularioVehiculo() {

    formularioVehiculo.reset();

    obtenerElemento("placaVehiculo").readOnly = false;

    placaVehiculoEnEdicion = null;

    const botonGuardar = formularioVehiculo.querySelector(
        'button[type="submit"]'
    );

    if (botonGuardar) {
        botonGuardar.textContent = "Registrar vehículo";
    }
}


// ======================================================
// 18. MÓDULO DE VEHÍCULOS - ELIMINAR
// ======================================================

const btnEliminarVehiculo = obtenerElemento("btnEliminarVehiculo");

if (btnEliminarVehiculo) {

    btnEliminarVehiculo.addEventListener("click", eliminarVehiculo);
}


function eliminarVehiculo() {

    const selector = obtenerElemento("consultaVehiculo");
    const placa = selector.value;

    if (!placa) {
        mostrarMensaje(
            "mensajeVehiculo",
            "Primero selecciona un vehículo."
        );

        return;
    }

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar este vehículo?"
    );

    if (!confirmar) return;

    vehiculosRegistrados = vehiculosRegistrados.filter(function(vehiculo) {
        return vehiculo.placa !== placa;
    });

    if (!guardarDatos("cmMotorsVehiculos", vehiculosRegistrados)) {
        mostrarMensaje(
            "mensajeVehiculo",
            "No se pudo eliminar el vehículo."
        );

        return;
    }

    if (placaVehiculoEnEdicion === placa) {
        resetearFormularioVehiculo();
    }

    mostrarVehiculos();
    actualizarSelectVehiculos();

    if (clienteSeleccionado) {
        mostrarVehiculosDelCliente(clienteSeleccionado.documento);
    }

    mostrarMensaje(
        "mensajeVehiculo",
        "Vehículo eliminado correctamente."
    );
}


// ======================================================
// 19. CONSULTA DE VEHÍCULOS
// ======================================================

const consultaVehiculo = obtenerElemento("consultaVehiculo");

if (consultaVehiculo) {

    consultaVehiculo.addEventListener("change", function() {

        const placa = this.value;

        if (!placa) {
            return;
        }

        const vehiculo = vehiculosRegistrados.find(function(item) {
            return item.placa === placa;
        });

        if (vehiculo) {
            mostrarMensaje(
                "mensajeVehiculo",
                "Vehículo seleccionado: " + vehiculo.placa
            );
        }
    });
}


// ======================================================
// 20. INICIALIZACIÓN
// ======================================================

// Cargar los vehículos guardados en el navegador.
vehiculosRegistrados = cargarDatos("cmMotorsVehiculos");
mostrarVehiculos();
actualizarSelectVehiculos();
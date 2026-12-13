package controlador;

import dao.ClienteDAO;
import modelo.Cliente;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.List;

@WebServlet("/clientes")
public class ClienteServlet extends HttpServlet {

    private final ClienteDAO clienteDAO = new ClienteDAO();

    // CONSULTAR CLIENTES
    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json;charset=UTF-8");

        List<Cliente> clientes = clienteDAO.listar();

        StringBuilder json = new StringBuilder("[");

        for (int i = 0; i < clientes.size(); i++) {

            Cliente c = clientes.get(i);

            if (i > 0) {
                json.append(",");
            }

            json.append("{")
                .append("\"id_cliente\":").append(c.getIdCliente()).append(",")
                .append("\"nombre\":\"").append(escapar(c.getNombre())).append("\",")
                .append("\"tipo_documento\":\"").append(escapar(c.getTipoDocumento())).append("\",")
                .append("\"documento\":\"").append(escapar(c.getDocumento())).append("\",")
                .append("\"telefono\":\"").append(escapar(c.getTelefono())).append("\",")
                .append("\"correo\":\"").append(escapar(c.getCorreo())).append("\",")
                .append("\"direccion\":\"").append(escapar(c.getDireccion())).append("\"")
                .append("}");
        }

        json.append("]");
        response.getWriter().write(json.toString());
    }

    // REGISTRAR, ACTUALIZAR Y ELIMINAR
    @Override
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");

        String accion = request.getParameter("accion");

        try {

            if ("registrar".equals(accion)) {

                Cliente cliente = obtenerCliente(request);

                if (cliente.getNombre().isBlank()
                        || cliente.getDocumento().isBlank()) {
                    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                    responder(response, "El nombre y el documento son obligatorios.");
                    return;
                }

                boolean resultado = clienteDAO.registrar(cliente);

                responderResultado(response, resultado, "Cliente registrado correctamente.");

            } else if ("actualizar".equals(accion)) {

                Cliente cliente = obtenerCliente(request);
                cliente.setIdCliente(Integer.parseInt(
                        request.getParameter("id_cliente")));

                boolean resultado = clienteDAO.actualizar(cliente);

                responderResultado(response, resultado, "Cliente actualizado correctamente.");

            } else if ("eliminar".equals(accion)) {

                int id = Integer.parseInt(request.getParameter("id_cliente"));

                boolean resultado = clienteDAO.eliminar(id);

                responderResultado(response, resultado, "Cliente eliminado correctamente.");

            } else {

                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                responder(response, "Acción no válida.");

            }

        } catch (NumberFormatException e) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            responder(response, "El identificador del cliente no es válido.");

        }
    }

    private Cliente obtenerCliente(HttpServletRequest request) {

    return new Cliente(
            0,
            valor(request, "nombre"),
            valor(request, "tipoDocumento"),
            valor(request, "documento"),
            valor(request, "telefono"),
            valor(request, "correo"),
            valor(request, "direccion")
    );
}

    private String valor(HttpServletRequest request, String campo) {

        String dato = request.getParameter(campo);
        return dato == null ? "" : dato.trim();
    }

    private void responderResultado(
            HttpServletResponse response,
            boolean resultado,
            String mensaje) throws IOException {

        if (resultado) {
            responder(response, mensaje);
        } else {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            responder(response, "No se pudo completar la operación.");
        }
    }

    private void responder(
            HttpServletResponse response,
            String mensaje) throws IOException {

        response.getWriter().write(
                "{\"mensaje\":\"" + escapar(mensaje) + "\"}"
        );
    }

    private String escapar(String texto) {

        if (texto == null) {
            return "";
        }

        return texto.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r");
    }
}

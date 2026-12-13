package controlador;

import modelo.Usuario;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;

@WebServlet("/sesion")
public class SesionServlet extends HttpServlet {

    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json;charset=UTF-8");

        HttpSession sesion = request.getSession(false);

        if (sesion == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write(
                "{\"error\":\"No hay una sesión activa.\"}"
            );
            return;
        }

        Usuario usuario = (Usuario) sesion.getAttribute("usuario");

        if (usuario == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write(
                "{\"error\":\"No se encontró el usuario de la sesión.\"}"
            );
            return;
        }

        String nombre = escaparJson(usuario.getNombre());
        String rol = escaparJson(usuario.getRol());

        response.setStatus(HttpServletResponse.SC_OK);

        response.getWriter().write(
            "{\"nombre\":\"" + nombre + "\",\"rol\":\"" + rol + "\"}"
        );
    }

    private String escaparJson(String texto) {

        if (texto == null) {
            return "";
        }

        return texto
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\n", "\\n")
            .replace("\r", "\\r");
    }
}

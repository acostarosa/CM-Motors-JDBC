package controlador;

import dao.UsuarioDAO;
import modelo.Usuario;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;

@WebServlet("/usuarios")
public class UsuarioServlet extends HttpServlet {

    private final UsuarioDAO usuarioDAO = new UsuarioDAO();

    @Override
    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("text/plain;charset=UTF-8");

        // Verificar que exista una sesión activa.
        HttpSession sesion = request.getSession(false);

        if (sesion == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Debes iniciar sesión.");
            return;
        }

        // Solo el administrador puede registrar usuarios.
        Usuario administrador =
                (Usuario) sesion.getAttribute("usuario");

        if (administrador == null
                || administrador.getRol() == null
                || !administrador.getRol().equalsIgnoreCase("Administrador")) {

            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write(
                    "No tienes permiso para registrar usuarios."
            );
            return;
        }

        // Recibir los datos del formulario.
        String nombre = request.getParameter("nombre");
        String correo = request.getParameter("correo");
        String correoRecuperacion =
                request.getParameter("correoRecuperacion");
        String contrasena = request.getParameter("contrasena");
        String rol = request.getParameter("rol");

        // Validar que los campos estén completos.
        if (nombre == null || correo == null
                || correoRecuperacion == null
                || contrasena == null || rol == null
                || nombre.trim().isEmpty()
                || correo.trim().isEmpty()
                || correoRecuperacion.trim().isEmpty()
                || contrasena.isEmpty()
                || rol.trim().isEmpty()) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write(
                    "Completa todos los campos del formulario."
            );
            return;
        }

        correo = correo.trim();
        correoRecuperacion = correoRecuperacion.trim();

        // Los dos correos deben ser diferentes.
        if (correo.equalsIgnoreCase(correoRecuperacion)) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write(
                    "El correo de recuperación debe ser diferente "
                    + "al correo de inicio de sesión."
            );
            return;
        }

        // Validar los roles permitidos.
        if (!rol.equals("Administrador")
                && !rol.equals("Recepcionista")
                && !rol.equals("Mecánico")) {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("El rol seleccionado no es válido.");
            return;
        }

        // Crear el usuario.
        Usuario usuario = new Usuario();

        usuario.setNombre(nombre.trim());
        usuario.setCorreo(correo);
        usuario.setCorreoRecuperacion(correoRecuperacion);
        usuario.setContrasena(contrasena);
        usuario.setRol(rol);
        usuario.setEstado(true);

        // Guardar en MySQL.
        boolean registrado = usuarioDAO.registrar(usuario);

        if (registrado) {

            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(
                    "Usuario registrado correctamente."
            );

        } else {

            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write(
                    "No se pudo registrar el usuario. "
                    + "Verifica que el correo no esté registrado."
            );
        }
    }
}

package principal;

import dao.UsuarioDAO;
import modelo.Usuario;

public class PruebaUsuario {

    public static void main(String[] args) {

        UsuarioDAO usuarioDAO = new UsuarioDAO();

        Usuario usuario = new Usuario(
                0,
                "Carlos Andrés Ramírez",
                "carlos.ramirez@cymmotors.com",
                "Carlos2026*",
                "Administrador",
                true
        );

        boolean registrado = usuarioDAO.registrar(usuario);

        if (registrado) {
            System.out.println("Usuario registrado correctamente.");
        } else {
            System.out.println("No se pudo registrar el usuario.");
        }

        System.out.println("\nLISTA DE USUARIOS:");

        for (Usuario u : usuarioDAO.listar()) {

            System.out.println(
                    "ID: " + u.getIdUsuario()
                    + " | Nombre: " + u.getNombre()
                    + " | Correo: " + u.getCorreo()
                    + " | Rol: " + u.getRol()
                    + " | Estado: " + u.isEstado()
            );
        }
    }
}


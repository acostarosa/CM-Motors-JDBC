package dao;

import modelo.Usuario;
import java.util.UUID;

public class PruebaEliminar {

    public static void main(String[] args) {

        UsuarioDAO dao = new UsuarioDAO();

        String correo = "prueba"
                + UUID.randomUUID()
                + "@cymmotors.com";

        Usuario usuario = new Usuario(
                0,
                "Usuario de prueba",
                correo,
                "ClavePrueba2026*",
                "Administrador",
                true
        );

        // REGISTRAR USUARIO DE PRUEBA
        if (dao.registrar(usuario)) {

            System.out.println("Usuario de prueba registrado.");

            // BUSCAR EL USUARIO CREADO
            for (Usuario u : dao.listar()) {

                if (u.getCorreo().equals(correo)) {

                    // ELIMINAR USUARIO
                    if (dao.eliminar(u.getIdUsuario())) {
                        System.out.println(
                                "Usuario eliminado correctamente."
                        );
                    } else {
                        System.out.println(
                                "No se pudo eliminar el usuario."
                        );
                    }

                    break;
                }
            }

        } else {
            System.out.println("Error al registrar la prueba.");
        }
    }
}

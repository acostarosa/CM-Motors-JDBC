package dao;

import modelo.Usuario;
import java.util.List;

public class PruebaListarUsuarios {

    public static void main(String[] args) {

        UsuarioDAO usuarioDAO = new UsuarioDAO();

        List<Usuario> usuarios = usuarioDAO.listar();

        if (usuarios.isEmpty()) {

            System.out.println("NO HAY USUARIOS REGISTRADOS");

        } else {

            System.out.println("LISTA DE USUARIOS DE C&M MOTORS");

            for (Usuario usuario : usuarios) {

                System.out.println("-------------------------");
                System.out.println("ID: " + usuario.getIdUsuario());
                System.out.println("Nombre: " + usuario.getNombre());
                System.out.println("Correo: " + usuario.getCorreo());
                System.out.println("Rol: " + usuario.getRol());
                System.out.println("Estado: " + usuario.isEstado());
            }
        }
    }
}

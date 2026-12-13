package dao;

import modelo.Usuario;

public class PruebaUsuarioDAO {

    public static void main(String[] args) {

      UsuarioDAO usuarioDAO = new UsuarioDAO();

       Usuario usuario = new Usuario(
        2,
        "Carlos Andrés Ramírez",
        "carlos.ramirez@cymmotors.com",
        "NuevaClave2026*",
        "Administrador",
        true
);

        boolean resultado = usuarioDAO.actualizar(usuario);

        if (resultado) {

            System.out.println("USUARIO ACTUALIZADO CORRECTAMENTE");

        } else {

            System.out.println("ERROR AL ACTUALIZAR USUARIO");
        }
    }
}
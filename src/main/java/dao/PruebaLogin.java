package dao;

import modelo.Usuario;

public class PruebaLogin {

    public static void main(String[] args) {

        LoginDAO loginDAO = new LoginDAO();

        String correo = "carlos.ramirez@cymmotors.com";
      String contrasena = "NuevaClave2026*";
        Usuario usuario = loginDAO.iniciarSesion(
                correo,
                contrasena
        );

        if (usuario != null) {

            System.out.println("INICIO DE SESIÓN EXITOSO");
            System.out.println("Bienvenido: " + usuario.getNombre());
            System.out.println("Rol: " + usuario.getRol());

        } else {

            System.out.println("Correo o contraseña incorrectos.");
        }
    }
}

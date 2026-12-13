package principal;

import dao.PasswordUtil;

public class GenerarContrasena {

    public static void main(String[] args) {

        String nuevaContrasena = "Car2026+";

        String contrasenaEncriptada =
                PasswordUtil.encriptar(nuevaContrasena);

        System.out.println("Contraseña encriptada:");
        System.out.println(contrasenaEncriptada);
    }
}

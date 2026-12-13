package dao;

public class PruebaPassword {

    public static void main(String[] args) {

        String contrasena = "CMMotors123";

        // Encriptar contraseña
        String hash = PasswordUtil.encriptar(contrasena);

        System.out.println("Contraseña protegida: " + hash);

        // Verificar contraseña
        boolean resultado = PasswordUtil.verificar(
                contrasena,
                hash
        );

        System.out.println("¿Contraseña correcta?: " + resultado);
    }
}
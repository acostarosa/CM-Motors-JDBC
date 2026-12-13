package dao;

import conexion.Conexion;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class ActualizarPassword {

    public static void main(String[] args) {

        String correo = "carlos.ramirez@cymmotors.com";
        String contrasena = "Carlos2026*";

        String hash = PasswordUtil.encriptar(contrasena);

        String sql = "UPDATE usuarios SET contrasena = ? WHERE correo = ?";

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, hash);
            ps.setString(2, correo);

            int resultado = ps.executeUpdate();

            if (resultado > 0) {
                System.out.println("Contraseña protegida correctamente.");
            } else {
                System.out.println("No se encontró el usuario.");
            }

        } catch (SQLException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}

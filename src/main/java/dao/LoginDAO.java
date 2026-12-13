package dao;

import conexion.Conexion;
import modelo.Usuario;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class LoginDAO {

    // INICIAR SESIÓN
    public Usuario iniciarSesion(String correo, String contrasena) {

        String sql = "SELECT * FROM usuarios WHERE correo=? AND estado=true";

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, correo);

            try (ResultSet rs = ps.executeQuery()) {

                if (rs.next()) {

                    String contrasenaHash = rs.getString("contrasena");

                    if (PasswordUtil.verificar(contrasena, contrasenaHash)) {

                        return new Usuario(
                                rs.getInt("id_usuario"),
                                rs.getString("nombre"),
                                rs.getString("correo"),
                                contrasenaHash,
                                rs.getString("rol"),
                                rs.getBoolean("estado")
                        );
                    }
                }
            }

        } catch (SQLException e) {

            System.out.println("Error al iniciar sesión: "
                    + e.getMessage());
        }

        return null;
    }
}
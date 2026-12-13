package dao;

import conexion.Conexion;
import modelo.Usuario;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class UsuarioDAO {

    // REGISTRAR USUARIO
    public boolean registrar(Usuario usuario) {

        String sql = "INSERT INTO usuarios "
                + "(nombre, correo, correo_recuperacion, "
                + "contrasena, rol, estado) "
                + "VALUES (?, ?, ?, ?, ?, ?)";

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, usuario.getNombre());
            ps.setString(2, usuario.getCorreo());
            ps.setString(3, usuario.getCorreoRecuperacion());
            ps.setString(4,
                    PasswordUtil.encriptar(usuario.getContrasena()));
            ps.setString(5, usuario.getRol());
            ps.setBoolean(6, usuario.isEstado());

            return ps.executeUpdate() > 0;

        } catch (SQLException e) {
            System.out.println("Error al registrar usuario: "
                    + e.getMessage());
            return false;
        }
    }

    // CONSULTAR TODOS LOS USUARIOS
    public List<Usuario> listar() {

        List<Usuario> lista = new ArrayList<>();

        String sql = "SELECT * FROM usuarios";

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {

                Usuario usuario = new Usuario(
                        rs.getInt("id_usuario"),
                        rs.getString("nombre"),
                        rs.getString("correo"),
                        rs.getString("correo_recuperacion"),
                        rs.getString("contrasena"),
                        rs.getString("rol"),
                        rs.getBoolean("estado")
                );

                lista.add(usuario);
            }

        } catch (SQLException e) {
            System.out.println("Error al consultar usuarios: "
                    + e.getMessage());
        }

        return lista;
    }

    // ACTUALIZAR USUARIO
    public boolean actualizar(Usuario usuario) {

        boolean cambiarContrasena =
                usuario.getContrasena() != null
                && !usuario.getContrasena().trim().isEmpty();

        String sql;

        if (cambiarContrasena) {

            sql = "UPDATE usuarios SET nombre=?, correo=?, "
                    + "correo_recuperacion=?, contrasena=?, "
                    + "rol=?, estado=? WHERE id_usuario=?";

        } else {

            sql = "UPDATE usuarios SET nombre=?, correo=?, "
                    + "correo_recuperacion=?, rol=?, estado=? "
                    + "WHERE id_usuario=?";
        }

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, usuario.getNombre());
            ps.setString(2, usuario.getCorreo());
            ps.setString(3, usuario.getCorreoRecuperacion());

            if (cambiarContrasena) {

                ps.setString(4,
                        PasswordUtil.encriptar(usuario.getContrasena()));
                ps.setString(5, usuario.getRol());
                ps.setBoolean(6, usuario.isEstado());
                ps.setInt(7, usuario.getIdUsuario());

            } else {

                ps.setString(4, usuario.getRol());
                ps.setBoolean(5, usuario.isEstado());
                ps.setInt(6, usuario.getIdUsuario());
            }

            return ps.executeUpdate() > 0;

        } catch (SQLException e) {
            System.out.println("Error al actualizar usuario: "
                    + e.getMessage());
            return false;
        }
    }

    // ELIMINAR USUARIO
    public boolean eliminar(int idUsuario) {

        String sql = "DELETE FROM usuarios WHERE id_usuario=?";

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, idUsuario);

            return ps.executeUpdate() > 0;

        } catch (SQLException e) {
            System.out.println("Error al eliminar usuario: "
                    + e.getMessage());
            return false;
        }
    }

    // INICIAR SESIÓN
    public Usuario iniciarSesion(String correo, String contrasena) {

        String sql = "SELECT * FROM usuarios WHERE correo = ?";

        try (Connection con = Conexion.conectar();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, correo);

            try (ResultSet rs = ps.executeQuery()) {

                if (rs.next()) {

                    String hash = rs.getString("contrasena");

                    boolean coincide = PasswordUtil.verificar(
                            contrasena, hash
                    );

                    boolean activo = rs.getBoolean("estado");

                    if (coincide && activo) {

                        return new Usuario(
                                rs.getInt("id_usuario"),
                                rs.getString("nombre"),
                                rs.getString("correo"),
                                rs.getString("correo_recuperacion"),
                                hash,
                                rs.getString("rol"),
                                activo
                        );
                    }
                }
            }

        } catch (SQLException e) {
            System.out.println("Error al iniciar sesion: "
                    + e.getMessage());
        }

        return null;
    }
}
package conexion;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Conexion {

    private static final String URL =
            "jdbc:mysql://localhost:3306/cm_motors_jdbc";

    private static final String USUARIO = "root";

    private static final String CONTRASENA = "";

    public static Connection conectar() {

        Connection conexion = null;

        try {

            Class.forName("com.mysql.cj.jdbc.Driver");

            conexion = DriverManager.getConnection(
                    URL,
                    USUARIO,
                    CONTRASENA
            );

            System.out.println(
                    "Conexion exitosa con la base de datos C&M Motors"
            );

        } catch (ClassNotFoundException e) {

            System.out.println(
                    "No se encontro el controlador de MySQL: " + e.getMessage()
            );

        } catch (SQLException e) {

            System.out.println(
                    "Error al conectar con MySQL: " + e.getMessage()
            );
        }

        return conexion;
    }
}
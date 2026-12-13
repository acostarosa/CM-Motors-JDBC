package principal;

import conexion.Conexion;
import java.sql.Connection;

public class Principal {

    public static void main(String[] args) {

        Connection conexion = Conexion.conectar();

        if (conexion != null) {

            System.out.println("C&M Motors funciona correctamente.");

            try {

                conexion.close();

                System.out.println("Conexion cerrada correctamente.");

            } catch (Exception e) {

                System.out.println("Error al cerrar la conexion: "
                        + e.getMessage());
            }

        } else {

            System.out.println(
                    "No fue posible conectar con la base de datos."
            );
        }
    }
}
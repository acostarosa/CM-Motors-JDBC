package dao;

import org.mindrot.jbcrypt.BCrypt;

public class PasswordUtil {

    // PROTEGER CONTRASEÑA
    public static String encriptar(String contrasena) {

        return BCrypt.hashpw(
                contrasena,
                BCrypt.gensalt(12)
        );
    }

    // VERIFICAR CONTRASEÑA
    public static boolean verificar(
            String contrasena,
            String contrasenaHash) {

        return BCrypt.checkpw(
                contrasena,
                contrasenaHash
        );
    }
}

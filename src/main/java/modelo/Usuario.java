package modelo;

public class Usuario {

    private int idUsuario;
    private String nombre;
    private String correo;
    private String correoRecuperacion;
    private String contrasena;
    private String rol;
    private boolean estado;

    public Usuario() {
    }

    // Constructor anterior, se conserva para no afectar el código existente.
    public Usuario(int idUsuario, String nombre, String correo,
            String contrasena, String rol, boolean estado) {

        this.idUsuario = idUsuario;
        this.nombre = nombre;
        this.correo = correo;
        this.contrasena = contrasena;
        this.rol = rol;
        this.estado = estado;
    }

    // Constructor con correo de recuperación.
    public Usuario(int idUsuario, String nombre, String correo,
            String correoRecuperacion, String contrasena,
            String rol, boolean estado) {

        this.idUsuario = idUsuario;
        this.nombre = nombre;
        this.correo = correo;
        this.correoRecuperacion = correoRecuperacion;
        this.contrasena = contrasena;
        this.rol = rol;
        this.estado = estado;
    }

    public int getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(int idUsuario) {
        this.idUsuario = idUsuario;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getCorreoRecuperacion() {
        return correoRecuperacion;
    }

    public void setCorreoRecuperacion(String correoRecuperacion) {
        this.correoRecuperacion = correoRecuperacion;
    }

    public String getContrasena() {
        return contrasena;
    }

    public void setContrasena(String contrasena) {
        this.contrasena = contrasena;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public boolean isEstado() {
        return estado;
    }

    public void setEstado(boolean estado) {
        this.estado = estado;
    }
}


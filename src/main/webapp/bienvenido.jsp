<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ page import="java.time.LocalDateTime" %>
<%@ page import="java.time.format.DateTimeFormatter" %>

<%
    String fecha = LocalDateTime.now().format(
        DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
    );
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>C&M Motors | Bienvenida</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            min-height: 100vh;
            font-family: Arial, sans-serif;
            background: linear-gradient(135deg, #101d30, #294766);
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .bienvenida {
            width: 100%;
            max-width: 750px;
            background: #ffffff;
            text-align: center;
            padding: 65px 40px;
            border-radius: 18px;
            border-top: 7px solid #d6aa48;
            box-shadow: 0 12px 35px rgba(0, 0, 0, 0.30);
        }

        .logo {
            color: #d6aa48;
            font-size: 20px;
            font-weight: bold;
            letter-spacing: 5px;
        }
.imagen-bienvenida {
    width: 100%;
    max-width: 550px;
    height: 230px;
    object-fit: cover;
    border-radius: 12px;
    margin: 20px auto;
    display: block;
}
 h1 {
            color: #172b45;
            font-size: 38px;
            margin: 25px 0;
        }

        .mensaje {
            color: #566477;
            font-size: 18px;
            line-height: 1.7;
        }

        .linea {
            width: 75px;
            height: 4px;
            background: #d6aa48;
            margin: 25px auto;
            border-radius: 5px;
        }

        .detalle {
            color: #172b45;
            font-size: 17px;
            font-weight: bold;
        }

        .boton {
            display: inline-block;
            margin-top: 25px;
            padding: 14px 30px;
            background: #172b45;
            color: white;
            text-decoration: none;
            font-weight: bold;
            border-radius: 7px;
            border: 2px solid #d6aa48;
        }

        .boton:hover {
            background: #d6aa48;
            color: #172b45;
        }

        .fecha {
            color: #8792a1;
            font-size: 13px;
            margin-top: 35px;
        }
    </style>
</head>

<body>
    <main class="bienvenida">

      <div class="logo">C&M MOTORS</div>

<img src="imagen/85795175-c69a-4e30-9d7d-6243b5ce29ec.png"
     alt="Taller automotriz C&M Motors"
     class="imagen-bienvenida">

        <div class="linea"></div>

        <h1>¡Bienvenido a C&M Motors!</h1>

        <p class="mensaje">
            Nos complace darte la bienvenida a nuestro taller automotriz.
        </p>

        <p class="mensaje">
            Un espacio diseñado para brindar organización,
            eficiencia y calidad en el servicio de vehículos.
        </p>

        <div class="linea"></div>

        <p class="detalle">Tu vehículo, en buenas manos.</p>

        <a href="index.html" class="boton">
            INGRESAR AL SISTEMA
        </a>

        <p class="fecha">
            Fecha y hora de acceso: <%= fecha %>
        </p>

    </main>
</body>
</html>
import "dotenv/config";
import express from "express";
import { prisma } from "./lib/prisma.js";
import { User } from "../generated/prisma/client.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
  });

  const rows = users
    .map(
      (user:User) => `
        <tr>
          <td>${user.id}</td>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td>
            <form method="post" action="/users/${user.id}/delete" style="display:inline;">
              <button type="submit">Eliminar</button>
            </form>
          </td>
        </tr>
      `,
    )
    .join("");

  res.send(`
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>CRUD Usuarios</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 0 16px;
          }
          form {
            margin-bottom: 20px;
          }
          input {
            padding: 8px;
            margin-right: 8px;
            margin-bottom: 8px;
          }
          button {
            padding: 8px 12px;
            cursor: pointer;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #ccc;
            padding: 10px;
            text-align: left;
          }
          h1, h2 {
            margin-top: 28px;
          }
          .card {
            border: 1px solid #ddd;
            padding: 16px;
            border-radius: 10px;
            margin-bottom: 20px;
          }
        </style>
      </head>
      <body>
        <h1>CRUD de Usuarios</h1>

        <div class="card">
          <h2>Crear usuario</h2>
          <form method="post" action="/users">
            <input type="text" name="name" placeholder="Nombre" required />
            <input type="email" name="email" placeholder="Correo" required />
            <button type="submit">Crear</button>
          </form>
        </div>

        <div class="card">
          <h2>Actualizar usuario</h2>
          <form method="post" action="/users/update">
            <input type="number" name="id" placeholder="ID" required />
            <input type="text" name="name" placeholder="Nuevo nombre" />
            <input type="email" name="email" placeholder="Nuevo correo" />
            <button type="submit">Actualizar</button>
          </form>
        </div>

        <div class="card">
          <h2>Lista de usuarios</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="4">No hay usuarios</td></tr>'}
            </tbody>
          </table>
        </div>
      </body>
    </html>
  `);
});

app.post("/users", async (req, res) => {
  try {
    const name = String(req.body.name ?? "").trim();
    const email = String(req.body.email ?? "").trim();

    if (!name || !email) {
      return res.status(400).send("Nombre y correo son obligatorios");
    }

    await prisma.user.create({
      data: { name, email },
    });

    return res.redirect("/");
  } catch (error) {
    return res.status(500).send("Error creando usuario");
  }
});

app.post("/users/update", async (req, res) => {
  try {
    const id = Number(req.body.id);
    const name = String(req.body.name ?? "").trim();
    const email = String(req.body.email ?? "").trim();

    if (!id || Number.isNaN(id)) {
      return res.status(400).send("ID inválido");
    }

    const data: { name?: string; email?: string } = {};

    if (name) data.name = name;
    if (email) data.email = email;

    if (Object.keys(data).length === 0) {
      return res.status(400).send("Debes enviar al menos un campo para actualizar");
    }

    await prisma.user.update({
      where: { id },
      data,
    });

    return res.redirect("/");
  } catch (error) {
    return res.status(500).send("Error actualizando usuario");
  }
});

app.post("/users/:id/delete", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).send("ID inválido");
    }

    await prisma.user.delete({
      where: { id },
    });

    return res.redirect("/");
  } catch (error) {
    return res.status(500).send("Error eliminando usuario");
  }
});

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
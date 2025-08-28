require('dotenv').config();
const express = require('express');
const pool = require('./db'); // conexión a BD

const app = express();
app.use(express.json());

const port = process.env.PORT || 3000;

// Middleware de error
const handDbError = (res, error) => {
  console.error('Error en la base de datos: ', error);
  res.status(500).json({ error: 'Error interno en el servicio' });
};

//VERBOS

// GET - Listar todas las mascotas
app.get('/mascotas', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nombre, tipo, raza, color, peso, genero FROM Mascota'
    );
    res.status(200).json(rows);
  } catch (error) {
    handDbError(res, error);
  }
});

// POST - Crear nueva mascota
app.post('/mascotas', async (req, res) => {
  const { nombre, tipo, raza, color, peso, genero } = req.body;

  if (!nombre || !tipo || !raza || !color || !peso || !genero) {
    return res.status(400).json({ error: "Todos los campos son obligatorios" });
  }

  if (tipo.toLowerCase() !== "perro" && tipo.toLowerCase() !== "gato") {
    return res.status(400).json({ error: "Solo se permiten perros o gatos" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO Mascota (nombre, tipo, raza, color, peso, genero) VALUES (?,?,?,?,?,?)",
      [nombre, tipo, raza, color, peso, genero]
    );

    res.status(201).json({ id: result.insertId, nombre, tipo, raza, color, peso, genero });
  } catch (error) {
    handDbError(res, error);
  }
});

// PUT - Actualizar mascota
app.put('/mascotas/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, tipo, raza, color, peso, genero } = req.body;

  if (!nombre || !tipo || !raza || !color || !peso || !genero) {
    return res.status(400).json({ error: "Todos los campos son obligatorios" });
  }

  if (tipo.toLowerCase() !== "perro" && tipo.toLowerCase() !== "gato") {
    return res.status(400).json({ error: "Solo se permiten perros o gatos" });
  }

  try {
    const [result] = await pool.query(
      "UPDATE Mascota SET nombre = ?, tipo = ?, raza = ?, color = ?, peso = ?, genero = ? WHERE id = ?",
      [nombre, tipo, raza, color, peso, genero, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Mascota no encontrada" });
    }

    res.status(200).json({ message: "Mascota actualizada correctamente" });
  } catch (error) {
    handDbError(res, error);
  }
});

// DELETE - Eliminar mascota
app.delete('/mascotas/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM Mascota WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Mascota no encontrada para eliminar" });
    }

    res.status(200).json({ message: "Mascota eliminada correctamente" });
  } catch (error) {
    handDbError(res, error);
  }
});


// Ejecutar servidor
app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});
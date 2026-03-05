const express = require("express");
const router = express.Router();
const { promisePool } = require("../config/database");

// GET /api/mahasiswa - Get all mahasiswa
router.get("/", async (req, res) => {
  try {
    const [rows] = await promisePool.execute(
      "SELECT * FROM mahasiswa ORDER BY nama ASC",
    );
    res.json({
      success: true,
      data: rows,
      count: rows.length,
    });
  } catch (error) {
    console.error("Error fetching mahasiswa:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch mahasiswa",
      error: error.message,
    });
  }
});

// GET /api/mahasiswa/:id - Get mahasiswa by ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await promisePool.execute(
      "SELECT * FROM mahasiswa WHERE id = ?",
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching mahasiswa:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch mahasiswa",
      error: error.message,
    });
  }
});

// GET /api/mahasiswa/npm/:npm - Get mahasiswa by NPM
router.get("/npm/:npm", async (req, res) => {
  const { npm } = req.params;

  try {
    const [rows] = await promisePool.execute(
      "SELECT * FROM mahasiswa WHERE npm = ?",
      [npm],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching mahasiswa by NPM:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch mahasiswa",
      error: error.message,
    });
  }
});

// POST /api/mahasiswa - Create new mahasiswa
router.post("/", async (req, res) => {
  const { nama, npm, kelas, jurusan } = req.body;

  // Basic validation
  if (!nama || !npm || !kelas || !jurusan) {
    return res.status(400).json({
      success: false,
      message: "Nama, NPM, kelas, and jurusan are required",
    });
  }

  // Validate NPM format (assuming 12 characters)
  if (npm.length !== 12) {
    return res.status(400).json({
      success: false,
      message: "NPM must be exactly 12 characters",
    });
  }

  try {
    // Check if NPM already exists
    const [existingMahasiswa] = await promisePool.execute(
      "SELECT id FROM mahasiswa WHERE npm = ?",
      [npm],
    );

    if (existingMahasiswa.length > 0) {
      return res.status(409).json({
        success: false,
        message: "NPM already exists",
      });
    }

    // Insert new mahasiswa
    const [result] = await promisePool.execute(
      "INSERT INTO mahasiswa (nama, npm, kelas, jurusan) VALUES (?, ?, ?, ?)",
      [nama, npm, kelas, jurusan],
    );

    res.status(201).json({
      success: true,
      message: "Mahasiswa created successfully",
      data: {
        id: result.insertId,
        nama,
        npm,
        kelas,
        jurusan,
      },
    });
  } catch (error) {
    console.error("Error creating mahasiswa:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create mahasiswa",
      error: error.message,
    });
  }
});

// PUT /api/mahasiswa/:id - Update mahasiswa
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nama, npm, kelas, jurusan } = req.body;

  if (!nama && !npm && !kelas && !jurusan) {
    return res.status(400).json({
      success: false,
      message: "At least one field (nama, npm, kelas, or jurusan) is required",
    });
  }

  try {
    // Check if mahasiswa exists
    const [existingMahasiswa] = await promisePool.execute(
      "SELECT id FROM mahasiswa WHERE id = ?",
      [id],
    );

    if (existingMahasiswa.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa not found",
      });
    }

    // If NPM is being updated, check if it already exists for other students
    if (npm) {
      if (npm.length !== 12) {
        return res.status(400).json({
          success: false,
          message: "NPM must be exactly 12 characters",
        });
      }

      const [npmExists] = await promisePool.execute(
        "SELECT id FROM mahasiswa WHERE npm = ? AND id != ?",
        [npm, id],
      );
      if (npmExists.length > 0) {
        return res.status(409).json({
          success: false,
          message: "NPM already exists for another student",
        });
      }
    }

    // Build dynamic update query
    let updateFields = [];
    let updateValues = [];

    if (nama) {
      updateFields.push("nama = ?");
      updateValues.push(nama);
    }

    if (npm) {
      updateFields.push("npm = ?");
      updateValues.push(npm);
    }

    if (kelas) {
      updateFields.push("kelas = ?");
      updateValues.push(kelas);
    }

    if (jurusan) {
      updateFields.push("jurusan = ?");
      updateValues.push(jurusan);
    }

    updateValues.push(id);

    const updateQuery = `UPDATE mahasiswa SET ${updateFields.join(", ")} WHERE id = ?`;

    await promisePool.execute(updateQuery, updateValues);

    // Fetch updated mahasiswa
    const [updatedMahasiswa] = await promisePool.execute(
      "SELECT * FROM mahasiswa WHERE id = ?",
      [id],
    );

    res.json({
      success: true,
      message: "Mahasiswa updated successfully",
      data: updatedMahasiswa[0],
    });
  } catch (error) {
    console.error("Error updating mahasiswa:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update mahasiswa",
      error: error.message,
    });
  }
});

// DELETE /api/mahasiswa/:id - Delete mahasiswa
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    // Check if mahasiswa exists
    const [existingMahasiswa] = await promisePool.execute(
      "SELECT id FROM mahasiswa WHERE id = ?",
      [id],
    );

    if (existingMahasiswa.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mahasiswa not found",
      });
    }

    // Delete mahasiswa
    await promisePool.execute("DELETE FROM mahasiswa WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Mahasiswa deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting mahasiswa:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete mahasiswa",
      error: error.message,
    });
  }
});

// GET /api/mahasiswa/search/:keyword - Search mahasiswa by nama, npm, kelas, or jurusan
router.get("/search/:keyword", async (req, res) => {
  const { keyword } = req.params;

  try {
    const searchPattern = `%${keyword}%`;
    const [rows] = await promisePool.execute(
      "SELECT * FROM mahasiswa WHERE nama LIKE ? OR npm LIKE ? OR kelas LIKE ? OR jurusan LIKE ? ORDER BY nama ASC",
      [searchPattern, searchPattern, searchPattern, searchPattern],
    );

    res.json({
      success: true,
      data: rows,
      count: rows.length,
      keyword: keyword,
    });
  } catch (error) {
    console.error("Error searching mahasiswa:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search mahasiswa",
      error: error.message,
    });
  }
});

// GET /api/mahasiswa/jurusan/:jurusan - Get mahasiswa by jurusan
router.get("/jurusan/:jurusan", async (req, res) => {
  const { jurusan } = req.params;

  try {
    const [rows] = await promisePool.execute(
      "SELECT * FROM mahasiswa WHERE jurusan = ? ORDER BY nama ASC",
      [jurusan],
    );

    res.json({
      success: true,
      data: rows,
      count: rows.length,
      jurusan: jurusan,
    });
  } catch (error) {
    console.error("Error fetching mahasiswa by jurusan:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch mahasiswa by jurusan",
      error: error.message,
    });
  }
});

// GET /api/mahasiswa/kelas/:kelas - Get mahasiswa by kelas
router.get("/kelas/:kelas", async (req, res) => {
  const { kelas } = req.params;

  try {
    const [rows] = await promisePool.execute(
      "SELECT * FROM mahasiswa WHERE kelas = ? ORDER BY nama ASC",
      [kelas],
    );

    res.json({
      success: true,
      data: rows,
      count: rows.length,
      kelas: kelas,
    });
  } catch (error) {
    console.error("Error fetching mahasiswa by kelas:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch mahasiswa by kelas",
      error: error.message,
    });
  }
});

module.exports = router;

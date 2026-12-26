
const express = require("express");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve portfolio website files
app.use(express.static(__dirname));

// MySQL Database Connection
const db = mysql.createPool({
    uri: process.env.MYSQL_PUBLIC_URL,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
// Home Route
app.get("/api", (req, res) => {
    res.json({
        message: "Renugadevi Portfolio Backend is Running!"
    });
});

// Contact Form Route
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                message: "Please fill all fields."
            });
        }

        const sql = `
            INSERT INTO contacts (name, email, message)
            VALUES (?, ?, ?)
        `;

        await db.execute(sql, [
            name.trim(),
            email.trim(),
            message.trim()
        ]);

        res.status(201).json({
            message: "Your message has been saved successfully!"
        });

    } catch (error) {
        console.error("Database Error:", error.message);

        res.status(500).json({
            message: "Unable to save your message."
        });
    }
});

// Start Server
app.listen(PORT, async () => {
    console.log(`Server running at http://localhost:${PORT}`);

    try {
        const connection = await db.getConnection();

        console.log("MySQL Database Connected Successfully!");

        connection.release();

    } catch (error) {
        console.error("MySQL Connection Failed:", error.message);
    }
});

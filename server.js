const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// --- ตั้งค่าเชื่อมต่อ Database (แบบ Hardcode เพื่อแก้ปัญหาของคุณ) ---
const pool = new Pool({
    user: 'postgres',           // ชื่อ user ของ pgAdmin
    password: '1234',           // รหัสผ่านที่คุณตั้งไว้
    host: 'localhost',
    port: 5432,
    database: 'School_project'  // ชื่อ Database ที่สร้างไว้
});

// --- API เข้าสู่ระบบ (Login) ---
app.post('/api/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;

        // 1. ค้นหา User
        const userQuery = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        if (userQuery.rows.length === 0) {
            return res.status(401).json({ success: false, message: "ไม่พบชื่อผู้ใช้งานนี้" });
        }

        const user = userQuery.rows[0];

        // 2. ตรวจสอบ Role (เช่น เป็นนักเรียนแต่มาเข้าช่องครู)
        if (user.role !== role) {
            return res.status(401).json({ success: false, message: "สิทธิ์การเข้าใช้งานไม่ถูกต้อง (เลือกประเภทผิด)" });
        }

        // 3. ตรวจสอบรหัสผ่าน
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ success: false, message: "รหัสผ่านไม่ถูกต้อง" });
        }

        // 4. สำเร็จ
        res.json({
            success: true,
            user: { username: user.username, role: user.role, fullName: user.full_name }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

// --- API สมัครสมาชิก (Register) ---
app.post('/api/register', async (req, res) => {
    try {
        const { username, password, role, fullName } = req.body;

        // 1. เช็คว่าชื่อซ้ำไหม
        const checkUser = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
        if (checkUser.rows.length > 0) {
            return res.status(400).json({ success: false, message: "Username นี้มีคนใช้แล้ว" });
        }

        // 2. เข้ารหัส Password และบันทึก
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        await pool.query(
            "INSERT INTO users (username, password_hash, role, full_name) VALUES ($1, $2, $3, $4)",
            [username, hash, role, fullName]
        );

        res.json({ success: true, message: "สมัครสมาชิกสำเร็จ" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
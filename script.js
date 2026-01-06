document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. Modal Logic ---
    const modal = document.getElementById('authModal');
    const openLoginBtn = document.getElementById('openLoginBtn');
    const closeBtn = document.querySelector('.close-btn');

    // หน้าจอ Login / Register
    const loginView = document.getElementById('loginView');
    const registerView = document.getElementById('registerView');
    const gotoRegister = document.getElementById('gotoRegister');
    const gotoLogin = document.getElementById('gotoLogin');

    // เปิด Modal
    openLoginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        // ถ้าล็อกอินแล้ว ไม่ต้องเปิด
        if(openLoginBtn.classList.contains('logged-in')) return;
        
        modal.style.display = 'flex';
        showLoginForm();
    });

    // ปิด Modal
    const closeModal = () => modal.style.display = 'none';
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    // --- 2. สลับหน้า Login <-> Register ---
    gotoRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginView.style.display = 'none';
        registerView.style.display = 'block';
    });

    gotoLogin.addEventListener('click', (e) => {
        e.preventDefault();
        showLoginForm();
    });

    function showLoginForm() {
        registerView.style.display = 'none';
        loginView.style.display = 'block';
    }

    // --- 3. Tab Logic (แบบใหม่) ---
    const typeOptions = document.querySelectorAll('.type-option');
    let currentRole = 'teacher'; // default ตามต้นฉบับ

    typeOptions.forEach(option => {
        option.addEventListener('click', function() {
            // ลบ active เก่า
            typeOptions.forEach(opt => opt.classList.remove('active'));
            // ใส่ active ใหม่
            this.classList.add('active');
            
            // อัปเดตตัวแปร role
            currentRole = this.getAttribute('data-type');
            console.log("Selected Role:", currentRole);
        });
    });

    // --- 4. Login Action (Backend) ---
   // --- 4. Login Action (Backend) ---
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('loginUser').value;
        const password = document.getElementById('loginPass').value;

        try {
            // (สมมติว่า Backend API ถูกตั้งค่าให้ส่ง user object ที่มี property ชื่อ 'role' กลับมา)
            const res = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role: currentRole })
            });

            const data = await res.json();
            
            if (data.success) {
                
                // === ส่วนที่ต้องเปลี่ยน: ตรวจสอบบทบาทและเปลี่ยนหน้า ===
                const userRole = data.user.role; 
                
                switch (userRole) {
                    case 'parent':
                        window.location.href = 'parent-dashboard.html';
                        break;
                    case 'teacher':
                        window.location.href = 'teacher-dashboard.html';
                        break;
                    case 'director':
                        window.location.href = 'director-dashboard.html';
                        break;
                    default:
                        // กรณีที่บทบาทไม่ตรงกับที่กำหนด
                        alert("ล็อกอินสำเร็จ แต่บทบาทผู้ใช้ไม่ถูกต้อง กรุณาติดต่อผู้ดูแลระบบ");
                        closeModal();
                        break;
                }
                // ===================================================

            } else {
                alert(data.message); // เช่น 'รหัสผ่านไม่ถูกต้อง'
            }
        } catch (err) {
            console.error(err);
            alert("เกิดข้อผิดพลาดในการเชื่อมต่อ Server");
        }
    });

    // --- 5. Register Action (Backend) ---
    const registerForm = document.getElementById('registerForm');
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const fullName = document.getElementById('regName').value;
        const role = document.getElementById('regRole').value;
        const username = document.getElementById('regUser').value;
        const password = document.getElementById('regPass').value;

        try {
            const res = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role, fullName })
            });

            const data = await res.json();
            if (data.success) {
                alert("สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ");
                showLoginForm();
            } else {
                alert("Error: " + data.message);
            }
        } catch (err) {
            alert("เชื่อมต่อ Server ไม่ได้");
        }
    });

});
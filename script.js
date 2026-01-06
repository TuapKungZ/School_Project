// script.js - เพิ่มการทำงานพื้นฐาน

document.addEventListener('DOMContentLoaded', function() {
    // Smooth Scrolling สำหรับลิงก์ใน Navbar
    // เมื่อคลิกที่ลิงก์ที่มีเครื่องหมาย # จะเลื่อนไปยังส่วนนั้นอย่างนุ่มนวล
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                // คำนวณตำแหน่งโดยหักความสูงของ Navbar ออก เพื่อไม่ให้ Navbar บังหัวข้อ
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    console.log("Website loaded successfully!");
});
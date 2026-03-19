// ตั้งค่า n8n Webhook URL และ LIFF ID ที่นี่
const N8N_WEBHOOK_URL = 'https://b79a-61-91-188-30.ngrok-free.app/webhook-test/542e8b97-accb-4248-a2b0-23f602e08139'; // เปลี่ยนเป็น URL ของ n8n webhook ของคุณ
const LIFF_ID = '2009532833-8xwy7yH1'; // เปลี่ยนเป็น LIFF ID ของคุณ

let userId = 'unknown'; // เปลี่ยนจาก 'ไม่พบรหัสผู้ใช้' เป็น 'unknown' เผื่อสำหรับรันบนเว็บปกติ (Vercel)

// กำหนดให้เริ่มต้น LIFF เมื่อโหลดหน้าเว็บเสร็จ
document.addEventListener('DOMContentLoaded', async () => {
  // เช็คก่อนว่าใส่ LIFF ID หรือยัง เพื่อไม่ให้ error เวลา build และเปิดบน Vercel
  if (typeof liff !== 'undefined' && LIFF_ID !== '2009532833-8xwy7yH1') {
    try {
      await liff.init({ liffId: LIFF_ID });
      if (liff.isLoggedIn()) {
        const profile = await liff.getProfile();
        userId = profile.userId;
      } else {
        // ถ้าไม่ได้เปิดผ่าน LINE
        console.warn("LIFF is not logged in");
      }
    } catch (error) {
      console.error('LIFF initialization failed', error);
    }
  } else {
    console.warn("LIFF SDK not ready or LIFF_ID not set. Running in normal browser mode.");
  }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const submitButton = e.target.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.innerHTML = 'กำลังบันทึกข้อมูล...';

  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  
  try {
    // ส่งข้อมูลไปยัง Backend (n8n webhook)
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: userId,
        ...data,
        registeredAt: new Date().toISOString()
      })
    });

    if (response.ok) {
      alert('✅ ลงทะเบียนสำเร็จ!');
      
      // ตรวจสอบว่าเปิดใน LIFF หรือไม่ เพื่อส่งข้อความและปิดหน้าต่าง
      if (typeof liff !== 'undefined' && liff.isInClient()) {
        await liff.sendMessages([{
          type: 'text',
          text: '✅ ลงทะเบียนสำเร็จ! พิมพ์ "เพิ่มสินค้า" เพื่อเริ่มใช้งาน'
        }]);
        liff.closeWindow();
      } else {
        // กรณีเปิดบนเบราว์เซอร์ปกติ
        e.target.reset();
        submitButton.disabled = false;
        submitButton.innerHTML = '<span class="emoji">✅</span> เริ่มใช้งาน';
      }
    } else {
      throw new Error(`Error: ${response.status}`);
    }
  } catch (error) {
    console.error('Submission failed', error);
    alert('❌ เกิดข้อผิดพลาดในการลงทะเบียน กรุณาลองใหม่อีกครั้ง');
    submitButton.disabled = false;
    submitButton.innerHTML = '<span class="emoji">✅</span> เริ่มใช้งาน';
  }
});

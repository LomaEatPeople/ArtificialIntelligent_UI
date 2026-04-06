const chat = document.getElementById('chat');
const input = document.getElementById('input');
let lastAiMsgDiv = null;
let currentBuffer = "";
let aiResponseTimeout = null;

function cleanFinalMessage(rawText) {
    if (!rawText) return "";

    return rawText
        // 1. ลบรหัส ANSI/Terminal Control (รหัสสีและรหัสขยับ Cursor)
        .replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '')
        .replace(/\x1b\].*?\x07/g, '')

        // 2. 🛡️ กรองขยะ Agent ขณะคิด (Blacklist คำสถานะทั้งหมด)
        // เพิ่มคำขยะที่คุณเจอ: Beaming, Galloping, Thinking, esctointerrupt ฯลฯ
        .replace(/(esctointerrupt|Beaming…|Galloping…|Levitating…|Cogitating…|Sk-hopping…|Generating…|Hyperspacing…|Thinking…|Pressing…|Waiting…)/gi, '')
        .replace(/Tip:.*?\n/gi, '') // ลบแถบแนะนำ Tip ทั้งบรรทัด
        .replace(/\? for shortcuts/gi, '')

        // 3. ฆ่าสัญลักษณ์ Spinner และเศษตัวอักษรที่หลุดจาก Animation (i... n g...)
        .replace(/[✢·*✶✻✽●✦█║╔╗╚╝╠╣═━─❯⎿⏊]/g, '')
        .replace(/\b[a-z]\b(?:\s+\b[a-z]\b)+/g, '') // ลบเศษตัวอักษรเดี่ยวที่เรียงกัน

        // 4. 🎯 แก้คำติดกัน (The Space Fix)
        // เปลี่ยน Newline ที่อยู่ระหว่าง "ตัวอักษร" ให้เป็น "ช่องว่าง" 
        // วิธีนี้จะทำให้ Based\nyour กลายเป็น Based your (ไม่ติดกันเป็น Basedyour)
        .replace(/([a-zA-Z0-9,])\n([a-zA-Z0-9])/g, '$1 $2')

        // 5. จัดระเบียบช่องว่าง (Whitespace Normalization)
        .replace(/[ \t]{2,}/g, ' ')   // หด Space ที่ติดกันเยอะๆ ให้เหลือ 1
        .replace(/\n\s*\n/g, '\n\n')  // ยุบบรรทัดว่างที่เยอะเกินไปให้เหลือแค่ 1 บรรทัดว่าง (เก็บย่อหน้าไว้)
        
        // 6. เคลียร์หัวท้ายและส่งกลับเฉพาะเนื้อ
        .trim();
}

function addMessage(text, type) {
    if (!text) return;

    if (type === 'ai') {
        currentBuffer += text;

        if (!lastAiMsgDiv) {
            lastAiMsgDiv = document.createElement('div');
            lastAiMsgDiv.className = 'msg ai loading';
            lastAiMsgDiv.innerText = "Thinking"; // ข้อความระหว่างรอ Clean
            chat.appendChild(lastAiMsgDiv);
        }

        clearTimeout(aiResponseTimeout);
        // เพิ่มเวลาเป็น 1.3s เพื่อให้แน่ใจว่า Agent พ่นขยะ "สถานะ" จบแล้วค่อยสรุปเนื้อ
        aiResponseTimeout = setTimeout(() => {
            const finalContent = cleanFinalMessage(currentBuffer);
            
            if (finalContent.length > 3) {
                lastAiMsgDiv.classList.remove('loading');
                lastAiMsgDiv.innerText = finalContent;
            } else {
                // ถ้ามีแต่ขยะจนคลีนแล้วไม่เหลือเนื้อเลย ให้เอา Bubble ออก
                lastAiMsgDiv.remove();
            }
            lastAiMsgDiv = null;
            currentBuffer = "";
        }, 1300);

    } else {
        const div = document.createElement('div');
        div.className = 'msg user';
        div.innerText = text;
        chat.appendChild(div);
        lastAiMsgDiv = null;
        currentBuffer = "";
    }
    chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
}

// ระบบส่งข้อความ
async function send() {
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    window.api.sendToAgent(text);
    input.value = '';
    input.style.height = 'auto';
}

// ดักจับ Enter
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send();
    }
    setTimeout(() => {
        input.style.height = 'auto';
        input.style.height = (input.scrollHeight) + 'px';
    }, 0);
});

window.api.onAgentResponse((data) => {
    addMessage(data, 'ai');
});

window.onload = () => { window.api.openAgent(); };
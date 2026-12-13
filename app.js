// ==========================================
// 1. DATA POLA 10 KOMBINASI 2 TANGAN (KIRI & KANAN)
// ==========================================
const PATTERNS = {
    bimanual_10: {
        badge: 'POLA 1: 10 KOMBINASI TETAP (9 FOTO + 1 ULANG)',
        title: '10 Kombinasi Tangan Kiri & Kanan Bersamaan',
        steps: [
            { left: 'FIST', right: 'FIST' }, // 1. Foto 1
            { left: 'EDGE', right: 'PALM' }, // 2. Foto 2
            { left: 'EDGE', right: 'EDGE' }, // 3. Foto 3
            { left: 'FIST', right: 'EDGE' }, // 4. Foto 4
            { left: 'FIST', right: 'PALM' }, // 5. Foto 5
            { left: 'EDGE', right: 'FIST' }, // 6. Foto 6
            { left: 'PALM', right: 'EDGE' }, // 7. Foto 7
            { left: 'PALM', right: 'PALM' }, // 8. Foto 8
            { left: 'PALM', right: 'FIST' }, // 9. Foto 9
            { left: 'EDGE', right: 'PALM' }  // 10. Tambahan berulang & tidak urut
        ]
    },
    bimanual_random: {
        badge: 'POLA 2: 10 KOMBINASI ACAK (TIDAK URUT)',
        title: '10 Kombinasi Acak Kiri & Kanan Bersamaan',
        steps: []
    }
};

// Pemetaan langsung ke nama asli file WhatsApp di folder images/
const WA_IMAGE_MAP = {
    'FIST_FIST': 'WhatsApp Image 2026-12-11 at 18.22.22 (1).jpeg',
    'EDGE_PALM': 'WhatsApp Image 2026-12-11 at 18.22.22 (2).jpeg',
    'EDGE_EDGE': 'WhatsApp Image 2026-12-11 at 18.22.22 (3).jpeg',
    'FIST_EDGE': 'WhatsApp Image 2026-12-11 at 18.22.22.jpeg',
    'FIST_PALM': 'WhatsApp Image 2026-12-11 at 18.22.23 (1).jpeg',
    'EDGE_FIST': 'WhatsApp Image 2026-12-11 at 18.22.23 (2).jpeg',
    'PALM_EDGE': 'WhatsApp Image 2026-12-11 at 18.22.23.jpeg',
    'PALM_PALM': 'WhatsApp Image 2026-12-11 at 18.22.24 (1).jpeg',
    'PALM_FIST': 'WhatsApp Image 2026-12-11 at 18.22.24.jpeg'
};

// ==========================================
// 2. STATUS SESI PEMERIKSAAN
// ==========================================
let currentMode = 'bimanual_10';
let sequence = [];
let results = [];
let currentIndex = 0;
let isRunning = false;
let isFinished = false;
let isTransitioning = false;
let isMirror = true;

let stepDurationSec = 8.0;
let sessionStartTime = 0;
let stepStartTime = 0;
let timerInterval = null;
let transitionTimeout = null;

// Stabilisasi deteksi 2 tangan (0.6 detik)
let candidateKey = null;
let candidateStartTime = 0;
const HOLD_DURATION_MS = 600;
let lastRenderedCombo = '';

// Kamera & MediaPipe
let handsDetector = null;
let cameraStream = null;
let isCameraActive = false;

// ==========================================
// 3. ILUSTRASI CADANGAN (SVG) & MEDIA TARGET
// ==========================================
function drawSingleHandShape(gesture, yOffset, hasBracelet) {
    let shape = '';
    if (gesture === 'PALM') {
        shape = `<path d="M280,${yOffset+28} L190,${yOffset+25} C178,${yOffset+14} 160,${yOffset+6} 145,${yOffset+4} L80,${yOffset+10} C72,${yOffset+11} 72,${yOffset+19} 81,${yOffset+19} L135,${yOffset+18} L68,${yOffset+25} C60,${yOffset+26} 60,${yOffset+34} 69,${yOffset+34} L135,${yOffset+30} L72,${yOffset+40} C64,${yOffset+41} 65,${yOffset+49} 74,${yOffset+48} L138,${yOffset+41} L92,${yOffset+52} C84,${yOffset+54} 86,${yOffset+61} 94,${yOffset+59} L152,${yOffset+48} C168,${yOffset+54} 178,${yOffset+64} 162,${yOffset+72} C155,${yOffset+75} 159,${yOffset+82} 168,${yOffset+78} C186,${yOffset+68} 194,${yOffset+56} 202,${yOffset+48} L280,${yOffset+52} Z" fill="#dfa478" stroke="#7c4722" stroke-width="1.6"/>`;
    } else if (gesture === 'EDGE') {
        shape = `<path d="M280,${yOffset+24} L195,${yOffset+22} C178,${yOffset+14} 156,${yOffset+14} 134,${yOffset+18} L62,${yOffset+24} C53,${yOffset+25} 53,${yOffset+34} 63,${yOffset+34} L136,${yOffset+32} L80,${yOffset+38} C72,${yOffset+39} 73,${yOffset+46} 82,${yOffset+45} L155,${yOffset+44} C176,${yOffset+44} 192,${yOffset+42} 205,${yOffset+46} L280,${yOffset+48} Z" fill="#dfa478" stroke="#7c4722" stroke-width="1.6"/><path d="M168,${yOffset+20} C148,${yOffset+12} 126,${yOffset+13} 114,${yOffset+18} C110,${yOffset+21} 114,${yOffset+26} 122,${yOffset+25} L156,${yOffset+24}" fill="#eab68d" stroke="#7c4722" stroke-width="1.5"/>`;
    } else {
        shape = `<path d="M280,${yOffset+22} L196,${yOffset+22} C182,${yOffset+10} 152,${yOffset+8} 124,${yOffset+14} C104,${yOffset+18} 96,${yOffset+32} 104,${yOffset+46} C112,${yOffset+58} 142,${yOffset+60} 174,${yOffset+52} L198,${yOffset+46} L280,${yOffset+48} Z" fill="#dfa478" stroke="#7c4722" stroke-width="1.6"/><path d="M164,${yOffset+22} C142,${yOffset+14} 114,${yOffset+16} 98,${yOffset+24} C92,${yOffset+27} 95,${yOffset+35} 105,${yOffset+34} L148,${yOffset+32}" fill="#eab68d" stroke="#7c4722" stroke-width="1.6"/>`;
    }
    const bracelet = hasBracelet
        ? `<line x1="204" y1="${yOffset+22}" x2="206" y2="${yOffset+48}" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="3,2"/>`
        : '';
    return shape + bracelet;
}

function getBimanualSVG(leftGesture, rightGesture) {
    return `
    <svg viewBox="0 0 280 190" class="w-full h-full">
        <rect width="280" height="190" fill="#d6b485" />
        <line x1="0" y1="95" x2="280" y2="95" stroke="rgba(120,80,40,0.22)" stroke-width="1.5" stroke-dasharray="6,4" />
        ${drawSingleHandShape(rightGesture, 10, false)}
        ${drawSingleHandShape(leftGesture, 98, true)}
    </svg>`;
}

function renderTargetMedia(leftGesture, rightGesture) {
    const comboKey = `${leftGesture}_${rightGesture}`;
    if (comboKey === lastRenderedCombo) return;
    lastRenderedCombo = comboKey;

    const box = document.getElementById('targetSvgBox');
    const fileName = encodeURIComponent(WA_IMAGE_MAP[comboKey] || `${comboKey}.jpg`);
    const imgUrl = `images/${fileName}`;
    const fallbackSvg = encodeURIComponent(getBimanualSVG(leftGesture, rightGesture));

    box.innerHTML = `
        <img src="${imgUrl}"
             alt="Kiri ${leftGesture} + Kanan ${rightGesture}"
             class="max-w-none w-48 h-80 object-cover rotate-90"
             onerror="this.onerror=null; this.className='w-full h-full object-contain'; this.src='data:image/svg+xml;utf8,${fallbackSvg}';">
        <span class="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-md bg-blue-700/90 text-white text-[10px] font-extrabold shadow">
            KIRI: ${leftGesture}
        </span>
        <span class="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-md bg-purple-700/90 text-white text-[10px] font-extrabold shadow">
            KANAN: ${rightGesture}
        </span>
    `;
}

// ==========================================
// 4. LOGIKA PEMERIKSAAN & PENILAIAN SKOR
// ==========================================
function generate10NonSequentialSteps() {
    const base9 = PATTERNS.bimanual_10.steps.slice(0, 9).map(s => ({ ...s }));
    for (let i = base9.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [base9[i], base9[j]] = [base9[j], base9[i]];
    }
    const candidates = base9.filter(s =>
        !(s.left === base9[8].left && s.right === base9[8].right) &&
        !(s.left === base9[7].left && s.right === base9[7].right)
    );
    const extra = { ...candidates[Math.floor(Math.random() * candidates.length)] };
    base9.push(extra);
    return base9;
}

function selectMode(mode) {
    if (isRunning) return;
    currentMode = mode;

    const btn10 = document.getElementById('btnMode10');
    const btnRand = document.getElementById('btnModeRandom');
    if (mode === 'bimanual_10') {
        btn10.className = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 text-white shadow cursor-pointer';
        btnRand.className = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:bg-white cursor-pointer';
    } else {
        btnRand.className = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 text-white shadow cursor-pointer';
        btn10.className = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:bg-white cursor-pointer';
    }

    sequence = mode === 'bimanual_random'
        ? generate10NonSequentialSteps()
        : PATTERNS.bimanual_10.steps.map(s => ({ ...s }));

    resetExam();
}

function updateDurationPreview() {
    stepDurationSec = parseFloat(document.getElementById('durationSelect').value);
    if (!isRunning) {
        document.getElementById('timerText').textContent = `${stepDurationSec.toFixed(1)} dtk`;
        document.getElementById('timerBar').style.width = '100%';
    }
}

function toggleMirror() {
    isMirror = !isMirror;
    document.getElementById('mirrorBtnText').textContent = isMirror ? 'Mode Cermin' : 'Kamera Atas';
}

function showToast(message, status) {
    const toast = document.getElementById('feedbackToast');
    toast.textContent = message;
    toast.className = `absolute bottom-5 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl font-extrabold text-sm sm:text-base shadow-xl text-white z-20 whitespace-nowrap ${
        status === 'correct' ? 'bg-emerald-600' :
        status === 'wrong' ? 'bg-rose-600' : 'bg-amber-500'
    }`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 1400);
}

function startExam() {
    if (currentMode === 'bimanual_random') {
        sequence = generate10NonSequentialSteps();
    }
    stepDurationSec = parseFloat(document.getElementById('durationSelect').value);
    results = new Array(sequence.length).fill(null);
    currentIndex = 0;
    isRunning = true;
    isFinished = false;
    isTransitioning = false;
    candidateKey = null;
    sessionStartTime = performance.now();

    document.getElementById('startOverlay').classList.add('hidden');
    document.getElementById('resultPanel').classList.add('hidden');
    document.getElementById('activePanel').classList.remove('hidden');
    document.getElementById('btnReset').classList.remove('hidden');

    startStep();
}

function startStep() {
    if (!isRunning) return;
    isTransitioning = false;
    candidateKey = null;
    document.getElementById('transitionOverlay').classList.add('hidden');
    renderUI();

    stepStartTime = performance.now();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (!isRunning || isTransitioning) return;
        const elapsedSec = (performance.now() - stepStartTime) / 1000;
        const remaining = Math.max(0, stepDurationSec - elapsedSec);
        const pct = (remaining / stepDurationSec) * 100;

        document.getElementById('timerBar').style.width = `${pct}%`;
        document.getElementById('timerText').textContent = `${remaining.toFixed(1)} dtk`;

        if (remaining <= 0) {
            clearInterval(timerInterval);
            recordOutcome('missed', '⏱ Waktu habis — Gerakan terlewat!');
        }
    }, 60);
}

function evaluateBimanualInput(leftGesture, rightGesture) {
    if (!isRunning || isTransitioning) return;
    const expected = sequence[currentIndex];

    if (leftGesture === expected.left && rightGesture === expected.right) {
        recordOutcome('correct', `✓ Benar! (Kiri: ${leftGesture} + Kanan: ${rightGesture})`);
    } else {
        recordOutcome('wrong', `✕ Salah! Terdeteksi Kiri:${leftGesture} + Kanan:${rightGesture}`);
    }
}

function recordOutcome(status, message) {
    clearInterval(timerInterval);
    results[currentIndex] = status;
    showToast(message, status);
    currentIndex++;

    if (currentIndex >= sequence.length) {
        isRunning = false;
        isFinished = true;
        setTimeout(() => showResults(), 650);
    } else {
        isTransitioning = true;
        renderUI();
        const next = sequence[currentIndex];
        document.getElementById('nextTargetText').textContent = `Berikutnya: KIRI ${next.left} + KANAN ${next.right}`;
        document.getElementById('transitionOverlay').classList.remove('hidden');

        clearTimeout(transitionTimeout);
        transitionTimeout = setTimeout(() => {
            startStep();
        }, 1500);
    }
}

function showResults() {
    const totalSec = ((performance.now() - sessionStartTime) / 1000).toFixed(1);
    const correctCount = results.filter(r => r === 'correct').length;
    const wrongCount = results.filter(r => r === 'wrong').length;
    const missedCount = results.filter(r => r === 'missed').length;
    const total = sequence.length;
    const accuracy = Math.round((correctCount / total) * 100);

    document.getElementById('transitionOverlay').classList.add('hidden');
    document.getElementById('activePanel').classList.add('hidden');
    document.getElementById('resultPanel').classList.remove('hidden');
    document.getElementById('btnReset').classList.add('hidden');

    document.getElementById('resPercent').textContent = `${accuracy}%`;
    document.getElementById('resFraction').textContent = `${correctCount} dari ${total} kombinasi benar`;
    document.getElementById('resCorrect').textContent = correctCount;
    document.getElementById('resWrong').textContent = wrongCount;
    document.getElementById('resMissed').textContent = missedCount;
    document.getElementById('resDuration').textContent = `${totalSec} s`;

    const recEl = document.getElementById('resRec');
    if (accuracy >= 80) {
        recEl.textContent = 'Koordinasi bimanual 10 kombinasi (Kanan & Kiri bersamaan) sangat baik. Lanjutkan latihan pemeliharaan.';
    } else if (accuracy >= 50) {
        recEl.textContent = 'Terdapat beberapa kesalahan sinkronisasi tangan Kiri dan Kanan. Disarankan latihan bertahap dengan tempo santai.';
    } else {
        recEl.textContent = 'Kesulitan signifikan dalam koordinasi motorik 2 tangan bersamaan. Perlu pendampingan terapis dan evaluasi klinis.';
    }
}

function resetExam() {
    isRunning = false;
    isFinished = false;
    isTransitioning = false;
    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);

    results = new Array(sequence.length).fill(null);
    currentIndex = 0;
    lastRenderedCombo = '';

    document.getElementById('transitionOverlay').classList.add('hidden');
    document.getElementById('resultPanel').classList.add('hidden');
    document.getElementById('activePanel').classList.remove('hidden');
    document.getElementById('startOverlay').classList.remove('hidden');
    document.getElementById('btnReset').classList.add('hidden');

    updateDurationPreview();
    renderUI();
}

function renderUI() {
    document.getElementById('badgeLabel').textContent = PATTERNS[currentMode].badge;
    document.getElementById('titleLabel').textContent = PATTERNS[currentMode].title;

    const idx = Math.min(currentIndex, sequence.length - 1);
    const target = sequence[idx];
    document.getElementById('stepCounter').textContent = `${isRunning ? currentIndex + 1 : 0} / ${sequence.length}`;
    document.getElementById('leftBadge').textContent = `KIRI: ${target.left}`;
    document.getElementById('rightBadge').textContent = `KANAN: ${target.right}`;
    renderTargetMedia(target.left, target.right);
    document.getElementById('targetTitle').textContent = `KIRI: ${target.left} + KANAN: ${target.right}`;

    const card = document.getElementById('targetCard');
    if (isRunning && !isTransitioning) {
        card.classList.add('active-step-card');
    } else {
        card.classList.remove('active-step-card');
    }

    document.getElementById('seqGrid').innerHTML = sequence.map((s, i) => {
        const r = results[i];
        const cur = isRunning && i === currentIndex;
        const cls = r === 'correct' ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                  : r === 'wrong'   ? 'bg-rose-50 border-rose-400 text-rose-800'
                  : r === 'missed'  ? 'bg-amber-50 border-amber-400 text-amber-800'
                  : cur             ? 'bg-indigo-600 border-indigo-600 text-white shadow'
                                    : 'bg-slate-50 border-slate-200 text-slate-700';
        const icon = r === 'correct' ? '✓' : r === 'wrong' ? '✕' : r === 'missed' ? '⏱' : `#${i + 1}`;
        return `<div class="p-2 rounded-xl border text-center text-[11px] font-bold ${cls}">
            <div>${icon}</div>
            <div>Ki:${s.left}</div>
            <div>Ka:${s.right}</div>
        </div>`;
    }).join('');
}

// ==========================================
// 5. DETEKSI KAMERA & MEDIAPIPE HANDS JS (2 TANGAN)
// ==========================================
function classifyTopDownGesture(landmarks) {
    const wrist = landmarks[0];
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    const fingerPairs = [[8, 6, 5], [12, 10, 9], [16, 14, 13], [20, 18, 17]];
    let extendedCount = 0;

    fingerPairs.forEach(([tipIdx, pipIdx, mcpIdx]) => {
        const dTip = dist(landmarks[tipIdx], wrist);
        const dPip = dist(landmarks[pipIdx], wrist);
        const dMcp = dist(landmarks[mcpIdx], wrist);
        if (dTip > dPip * 1.08 && dTip > dMcp * 1.25) {
            extendedCount++;
        }
    });

    if (extendedCount <= 1) return 'FIST';

    const palmWidth = dist(landmarks[5], landmarks[17]);
    const handLength = dist(wrist, landmarks[9]) || 0.001;
    const widthRatio = palmWidth / handLength;
    const fingerSpread = dist(landmarks[8], landmarks[20]) / handLength;

    if (widthRatio < 0.42 && fingerSpread < 0.45) return 'EDGE';
    return 'PALM';
}

async function initCamera() {
    const dot = document.getElementById('camStatusDot');
    const txt = document.getElementById('camStatusText');
    const videoEl = document.getElementById('webcamVideo');
    const canvasEl = document.getElementById('outputCanvas');
    const ctx = canvasEl.getContext('2d');

    dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
    txt.textContent = 'Menghubungkan Kamera...';

    try {
        if (cameraStream) {
            cameraStream.getTracks().forEach(t => t.stop());
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
        });
        videoEl.srcObject = cameraStream;
        await videoEl.play();

        if (!handsDetector && typeof Hands !== 'undefined') {
            handsDetector = new Hands({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
            });
            handsDetector.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.65,
                minTrackingConfidence: 0.6
            });
            handsDetector.onResults((results) => onHandResults(results, canvasEl, ctx));
        }

        isCameraActive = true;
        dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
        txt.textContent = 'Kamera Aktif (Deteksi 2 Tangan Siap)';

        const loop = async () => {
            if (!isCameraActive) return;
            if (videoEl.readyState >= 2) {
                canvasEl.width = videoEl.videoWidth || 640;
                canvasEl.height = videoEl.videoHeight || 480;
                if (handsDetector) {
                    await handsDetector.send({ image: videoEl });
                } else {
                    ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);
                }
            }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    } catch (e) {
        dot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
        txt.textContent = 'Kamera Tidak Tersedia (Gunakan Simulasi)';
    }
}

function onHandResults(mpResults, canvasEl, ctx) {
    ctx.save();
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

    if (isMirror) {
        ctx.translate(canvasEl.width, 0);
        ctx.scale(-1, 1);
    }
    ctx.drawImage(mpResults.image, 0, 0, canvasEl.width, canvasEl.height);

    const handMap = {};
    const labels = [];

    if (mpResults.multiHandLandmarks && mpResults.multiHandLandmarks.length > 0) {
        mpResults.multiHandLandmarks.forEach((landmarks, idx) => {
            const rawHand = mpResults.multiHandedness?.[idx]?.label || 'Right';
            // Disesuaikan agar Tangan Kanan terbaca 'Right' saat mode cermin
            const handSide = isMirror ? (rawHand === 'Right' ? 'Left' : 'Right') : rawHand;
            const gesture = classifyTopDownGesture(landmarks);
            const boxColor = handSide === 'Left' ? '#3b82f6' : '#d946ef';

            handMap[handSide] = gesture;
            labels.push(`${handSide === 'Left' ? 'Kiri' : 'Kanan'}: ${gesture}`);

            if (typeof drawConnectors !== 'undefined' && typeof HAND_CONNECTIONS !== 'undefined') {
                drawConnectors(ctx, landmarks, HAND_CONNECTIONS, { color: '#ffffff', lineWidth: 2.5 });
                drawLandmarks(ctx, landmarks, { color: '#ef4444', lineWidth: 1, radius: 3.5 });
            }

            let minX = 1, minY = 1, maxX = 0, maxY = 0;
            landmarks.forEach(pt => {
                if (pt.x < minX) minX = pt.x;
                if (pt.y < minY) minY = pt.y;
                if (pt.x > maxX) maxX = pt.x;
                if (pt.y > maxY) maxY = pt.y;
            });
            ctx.strokeStyle = boxColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(
                minX * canvasEl.width - 14,
                minY * canvasEl.height - 14,
                (maxX - minX) * canvasEl.width + 28,
                (maxY - minY) * canvasEl.height + 28
            );
        });
    }

    ctx.restore();

    document.getElementById('liveBadge').textContent = labels.length > 0
        ? labels.join(' | ')
        : 'Menunggu 2 Tangan...';

    // Evaluasi simultan apabila Tangan Kiri & Tangan Kanan terdeteksi bersamaan
    if (isRunning && !isTransitioning) {
        if (handMap.Left && handMap.Right) {
            const key = `L:${handMap.Left}|R:${handMap.Right}`;
            if (candidateKey === key) {
                if (performance.now() - candidateStartTime >= HOLD_DURATION_MS) {
                    candidateKey = null;
                    evaluateBimanualInput(handMap.Left, handMap.Right);
                }
            } else {
                candidateKey = key;
                candidateStartTime = performance.now();
            }
        } else {
            candidateKey = null;
        }
    }
}

window.addEventListener('load', () => {
    selectMode('bimanual_10');
    initCamera();
});
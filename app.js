// ==========================================
// DATA REFERENSI KLINIS & DASAR ILMIAH
// ==========================================
const HISTORY_EXPLANATIONS = {
    'Stroke': {
        layman: 'Stroke dapat membuat gerakan satu sisi tubuh melemah dan kemampuan merencanakan gerakan menurun. Hasil tes bisa lebih lambat atau kurang tepat, terutama pada sisi yang terdampak. Selisih kanan dan kiri yang besar perlu diperhatikan.',
        science: 'Pada tahun pertama setelah stroke, sekitar 4 dari 10 pasien mengalami gangguan fungsi kognitif tanpa demensia (36%, rentang 31–41%) [5].'
    },
    'Hipertensi': {
        layman: 'Tekanan darah tinggi yang lama dapat memengaruhi pembuluh darah kecil di otak, sehingga kecepatan berpikir dan mengatur gerakan bisa sedikit menurun. Menjaga tekanan darah tetap terkontrol membantu menjaga fungsi otak.',
        science: 'Tinjauan sistematis 50 studi (107.405 peserta) menelaah hubungan tekanan darah dengan fungsi eksekutif, perhatian, dan kecepatan pemrosesan [4].'
    },
    'Diabetes melitus': {
        layman: 'Diabetes dapat memengaruhi saraf dan pembuluh darah, sehingga gerakan dan kecepatan berpikir bisa sedikit melambat. Rasa kebas atau kesemutan di tangan juga dapat memperlambat gerakan.',
        science: 'Meta-analisis: pengaruh kecil sampai sedang pada fungsi motorik (d = -0,36), fungsi eksekutif (d = -0,33), dan kecepatan pemrosesan (d = -0,33) [3].'
    },
    'Penyakit Parkinson': {
        layman: 'Parkinson dapat membuat gerakan lebih lambat dan kaku. Waktu tes bisa lebih lama, sehingga yang terpenting dilihat adalah apakah urutan gerakannya benar.',
        science: 'Pada pasien Parkinson, tes ini peka menangkap demensia (sensitivitas 96,4%) dan gangguan ringan (71,4%), namun spesifisitasnya rendah (51,9%) [2].'
    },
    'Demensia atau gangguan memori': {
        layman: 'Orang yang mudah lupa dapat kesulitan mengingat urutan gerakan, sehingga kesalahan lebih sering terjadi.',
        science: 'Hasil tidak normal ditemukan pada 2,3% lansia sehat, 21,4% gangguan kognitif ringan (MCI), dan 54,9% Alzheimer [1].'
    },
    'Nyeri atau keterbatasan sendi tangan': {
        layman: 'Nyeri atau kaku sendi dapat memperlambat gerakan, bukan karena gangguan urutan gerak. Hasil perlu dibaca dengan hati-hati.',
        science: 'Pertimbangan klinis; studi mengecualikan gangguan gerak berat karena dapat memengaruhi kecepatan tes [2].'
    },
    'Gangguan penglihatan': {
        layman: 'Penglihatan yang kurang jelas dapat membuat pasien kesulitan melihat contoh gambar dengan tepat, sehingga hasil belum tentu menggambarkan fungsi otak.',
        science: 'Pertimbangan klinis. Studi [2] mengecualikan peserta dengan gangguan penglihatan berat.'
    },
    'Gangguan pendengaran': {
        layman: 'Pendengaran yang kurang baik dapat membuat aba-aba kurang jelas dipahami, sehingga hasil perlu dibaca dengan hati-hati.',
        science: 'Pertimbangan klinis. Studi [2] mengecualikan peserta dengan gangguan pendengaran berat.'
    },
    'Cedera kepala': {
        layman: 'Cedera kepala dapat memengaruhi perencanaan dan urutan gerakan, sehingga waktu bisa lebih lama atau ada kesalahan urutan.',
        science: 'Pertimbangan klinis terkait fungsi eksekutif dan perencanaan gerak.'
    }
};

// Pemetaan 9 kombinasi bimanual ke nama file ilustrasi terbaru di folder images/
const BIMANUAL_IMAGE_MAP = {
    'FIST_FIST': 'WhatsApp Image 2026-12-15 at 18.04.27 (1).jpeg',
    'EDGE_PALM': 'WhatsApp Image 2026-12-15 at 18.04.27 (2).jpeg',
    'FIST_EDGE': 'WhatsApp Image 2026-12-15 at 18.04.27.jpeg',
    'PALM_EDGE': 'WhatsApp Image 2026-12-15 at 18.04.28 (1).jpeg',
    'FIST_PALM': 'WhatsApp Image 2026-12-15 at 20.45.32.jpeg',
    'PALM_FIST': 'WhatsApp Image 2026-12-15 at 18.04.28 (3).jpeg',
    'EDGE_EDGE': 'WhatsApp Image 2026-12-15 at 18.04.28.jpeg',
    'EDGE_FIST': 'WhatsApp Image 2026-12-15 at 20.19.28.jpeg',
    'PALM_PALM': 'WhatsApp Image 2026-12-15 at 20.19.30.jpeg'
};

// ==========================================
// STATE APLIKASI
// ==========================================
let currentPage = 1;
let examMode = 'practice'; // 'practice' = Uji Coba (3 kombinasi) | 'real' = Tes Utama (10 kombinasi)
let patientData = {
    name: '',
    age: '',
    gender: '',
    historyText: '',
    notes: ''
};

let sequence = [];
let stepRecords = [];
let currentStepIdx = 0;
let isRunning = false;
let isTransitioning = false;
let isMirror = true;
let stepStartTime = 0;
let firstLeftSeenTime = 0;
let firstRightSeenTime = 0;
let timerInterval = null;
let transitionTimeout = null;
let lastRenderedKey = '';

// Deteksi MediaPipe & Hold 1.2 detik agar tidak terlalu cepat dinilai saat ganti tangan
let handsDetector = null;
let cameraStream = null;
let isCameraActive = false;
let isSendingFrame = false;
let lastSendTime = 0;
let rafId = null;
let candidateKey = null;
let candidateStartTime = 0;
const HOLD_DURATION_MS = 1200;
const TRANSITION_DELAY_MS = 2500;
const STORAGE_KEY = 'luria_flex_session_v1';

// Simpan & Pulihkan Sesi agar tidak hilang saat halaman di-refresh
function saveSessionState() {
    try {
        const state = {
            currentPage,
            examMode,
            patientData,
            sequence,
            stepRecords
        };
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
}

function restoreSessionState() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (!saved || !saved.patientData || !saved.patientData.name) return;

        patientData = saved.patientData;
        examMode = saved.examMode || 'practice';
        sequence = saved.sequence || [];
        stepRecords = saved.stepRecords || [];

        // Isi ulang input form Halaman 1
        document.getElementById('pxName').value = patientData.name || '';
        document.getElementById('pxAge').value = patientData.age || '';
        document.getElementById('pxHistory').value = patientData.historyText || '';
        document.getElementById('pxNotes').value = patientData.notes || '';
        const genderRadio = document.querySelector(`input[name="pxGender"][value="${patientData.gender}"]`);
        if (genderRadio) genderRadio.checked = true;
        document.getElementById('greetName').textContent = patientData.name;

        const targetPage = saved.currentPage || 1;
        if (saved.currentPage === 5 && stepRecords.length > 0) {
            buildEvaluationReport();
            goToPage(5);
        } else if (saved.currentPage === 3 || saved.currentPage === 4) {
            enterExamStage(saved.currentPage === 3 ? 'practice' : 'real', true);
        } else if (saved.currentPage === 2) {
            goToPage(2);
        }
    } catch (e) {}
}

// ==========================================
// 1. NAVIGASI 5 TAHAP & INPUT PASIEN
// ==========================================
function goToPage(pageNum) {
    currentPage = pageNum;
    document.getElementById('page1').classList.toggle('hidden', pageNum !== 1);
    document.getElementById('page2').classList.toggle('hidden', pageNum !== 2);
    document.getElementById('pageExam').classList.toggle('hidden', !(pageNum === 3 || pageNum === 4));
    document.getElementById('page5').classList.toggle('hidden', pageNum !== 5);

    // Matikan kamera otomatis apabila keluar dari halaman ujian (misal masuk ke Halaman 5 Evaluasi)
    if (pageNum !== 3 && pageNum !== 4) {
        stopCamera();
    }

    for (let i = 1; i <= 5; i++) {
        const el = document.getElementById(`navStep${i}`);
        if (!el) continue;
        if (i === pageNum) {
            el.className = 'px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white shadow-sm';
        } else if (i < pageNum) {
            el.className = 'px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800';
        } else {
            el.className = 'px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-500';
        }
    }
    saveSessionState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function submitPatientForm(e) {
    if (e) e.preventDefault();

    const nameEl = document.getElementById('pxName');
    const ageEl = document.getElementById('pxAge');
    const genderChecked = document.querySelector('input[name="pxGender"]:checked');

    if (!nameEl.value.trim()) {
        nameEl.focus();
        return;
    }
    if (!ageEl.value.trim()) {
        ageEl.focus();
        return;
    }
    if (!genderChecked) {
        const firstRadio = document.querySelector('input[name="pxGender"]');
        if (firstRadio) firstRadio.focus();
        return;
    }

    patientData.name = nameEl.value.trim();
    patientData.age = ageEl.value.trim();
    patientData.gender = genderChecked.value;
    patientData.historyText = document.getElementById('pxHistory').value.trim();
    patientData.notes = document.getElementById('pxNotes').value.trim();

    document.getElementById('greetName').textContent = patientData.name;
    goToPage(2);
}

function enterExamStage(mode, fromReload = false) {
    examMode = mode;
    isRunning = false;
    isTransitioning = false;
    candidateKey = null;
    candidateStartTime = 0;
    isSendingFrame = false;
    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);

    // Jika dipanggil dari klik tombol pindah halaman (bukan dari hasil reload), simpan state lalu auto-refresh
    if (!fromReload) {
        currentPage = mode === 'practice' ? 3 : 4;
        saveSessionState();
        window.location.reload();
        return;
    }

    document.getElementById('practiceDoneOverlay').classList.add('hidden');
    document.getElementById('transitionOverlay').classList.add('hidden');
    document.getElementById('btnReset').classList.add('hidden');
    document.getElementById('startOverlay').classList.remove('hidden');

    if (mode === 'practice') {
        goToPage(3);
        document.getElementById('overlayEmoji').textContent = '🎯';
        document.getElementById('overlayModePill').textContent = 'TAHAP 3 • UJI COBA (LATIHAN)';
        document.getElementById('overlayModePill').className = 'px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs uppercase mb-2';
        document.getElementById('overlayHeading').textContent = 'Siap Mulai Uji Coba';
        document.getElementById('overlayDesc').innerHTML = 'Latihan <strong>3 kombinasi gerakan</strong> (Tangan Kiri & Kanan bersamaan) untuk membiasakan diri dengan kamera.';
        const btnStart = document.getElementById('btnStartExam');
        btnStart.textContent = '▶ Mulai Uji Coba';
        btnStart.className = 'px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-lg rounded-2xl shadow-lg cursor-pointer';

        document.getElementById('examStageBadge').textContent = 'TAHAP 3 • UJI COBA (LATIHAN)';
        document.getElementById('examStageBadge').className = 'text-xs font-extrabold uppercase text-amber-600';
        document.getElementById('examStageTitle').textContent = '3 Kombinasi Latihan (Kiri & Kanan)';
        document.getElementById('seqListCaption').textContent = 'Urutan Latihan:';
        document.getElementById('seqSplitCaption').textContent = '3 Kombinasi';
        document.getElementById('seqGrid').className = 'grid grid-cols-3 gap-2';
        document.getElementById('btnSkipToReal').classList.remove('hidden');
    } else {
        goToPage(4);
        document.getElementById('overlayEmoji').textContent = '👐';
        document.getElementById('overlayModePill').textContent = 'TAHAP 4 • TES UTAMA (UJI BENERAN)';
        document.getElementById('overlayModePill').className = 'px-3.5 py-1 rounded-full bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase mb-2';
        document.getElementById('overlayHeading').textContent = 'Siap Mulai Tes Utama';
        document.getElementById('overlayDesc').innerHTML = 'Tunjukkan <strong>kedua tangan (Kiri & Kanan) bersamaan</strong> dalam <strong>10 kombinasi acak</strong>. Hasil kanan & kiri dinilai terpisah.';
        const btnStart = document.getElementById('btnStartExam');
        btnStart.textContent = '▶ Mulai Tes Utama (Start)';
        btnStart.className = 'px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg rounded-2xl shadow-lg cursor-pointer';

        document.getElementById('examStageBadge').textContent = 'TAHAP 4 • TES UTAMA (2 TANGAN BERSAMAAN)';
        document.getElementById('examStageBadge').className = 'text-xs font-extrabold uppercase text-emerald-600';
        document.getElementById('examStageTitle').textContent = '10 Kombinasi Acak (Kiri & Kanan Bersamaan)';
        document.getElementById('seqListCaption').textContent = 'Urutan 10 Kombinasi Acak:';
        document.getElementById('seqSplitCaption').textContent = '2 Tangan Simultan • Skor Kanan/Kiri Terpisah';
        document.getElementById('seqGrid').className = 'grid grid-cols-2 sm:grid-cols-5 gap-1.5';
        document.getElementById('btnSkipToReal').classList.add('hidden');
    }

    setupSequenceForMode();
    if (!isCameraActive || !cameraStream) {
        initCamera();
    } else {
        const videoEl = document.getElementById('webcamVideo');
        const canvasEl = document.getElementById('outputCanvas');
        if (videoEl && videoEl.paused) {
            videoEl.play().catch(() => {});
        }
        if (handsDetector && canvasEl) {
            const ctx = canvasEl.getContext('2d');
            handsDetector.onResults(res => onHandResults(res, canvasEl, ctx));
        }
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        isSendingFrame = false;
        lastSendTime = 0;
        candidateKey = null;
        candidateStartTime = 0;
        startDetectionLoop();
    }
}

function restartAll() {
    isRunning = false;
    isTransitioning = false;
    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);
    stopCamera();
    sessionStorage.removeItem(STORAGE_KEY);
    patientData = { name: '', age: '', gender: '', historyText: '', notes: '' };
    sequence = [];
    stepRecords = [];
    document.getElementById('patientForm').reset();
    goToPage(1);
}

window.goToPage = goToPage;
window.submitPatientForm = submitPatientForm;
window.enterExamStage = enterExamStage;
window.restartAll = restartAll;

// ==========================================
// 2. LOGIKA 3 LATIHAN & 10 KOMBINASI ACAK (2 TANGAN BERSAMAAN)
// ==========================================
function generateBimanualSequence(mode) {
    const all9 = [
        { left: 'FIST', right: 'FIST' },
        { left: 'EDGE', right: 'PALM' },
        { left: 'FIST', right: 'EDGE' },
        { left: 'PALM', right: 'EDGE' },
        { left: 'FIST', right: 'PALM' },
        { left: 'PALM', right: 'FIST' },
        { left: 'EDGE', right: 'EDGE' },
        { left: 'EDGE', right: 'FIST' },
        { left: 'PALM', right: 'PALM' }
    ];

    if (mode === 'practice') {
        return [
            { left: 'FIST', right: 'FIST' },
            { left: 'EDGE', right: 'PALM' },
            { left: 'PALM', right: 'EDGE' }
        ];
    }

    // Acak 9 kombinasi unik + 1 kombinasi berulang yang tidak berurutan = 10 kombinasi
    const shuffled = [...all9].sort(() => Math.random() - 0.5);
    const candidates = shuffled.filter(
        item => !(item.left === shuffled[8].left && item.right === shuffled[8].right) &&
                !(item.left === shuffled[7].left && item.right === shuffled[7].right)
    );
    const extra = { ...candidates[Math.floor(Math.random() * candidates.length)] };
    shuffled.push(extra);
    return shuffled;
}

function setupSequenceForMode() {
    sequence = generateBimanualSequence(examMode);
    stepRecords = new Array(sequence.length).fill(null);
    currentStepIdx = 0;
    lastRenderedKey = '';
    updateTargetUI();
    renderSequenceGrid();
    updateDurationPreview();
}

function updateDurationPreview() {
    if (!isRunning) {
        const sec = parseFloat(document.getElementById('durationSelect').value).toFixed(1);
        document.getElementById('timerText').textContent = `${sec} dtk`;
        document.getElementById('timerBar').style.width = '100%';
    }
}

function startExam() {
    setupSequenceForMode();
    isRunning = true;
    isTransitioning = false;
    candidateKey = null;
    candidateStartTime = 0;
    isSendingFrame = false;
    lastSendTime = 0;

    if (!isCameraActive || !cameraStream) {
        initCamera();
    } else {
        const videoEl = document.getElementById('webcamVideo');
        const canvasEl = document.getElementById('outputCanvas');
        if (videoEl && videoEl.paused) {
            videoEl.play().catch(() => {});
        }
        if (handsDetector && canvasEl) {
            const ctx = canvasEl.getContext('2d');
            handsDetector.onResults(res => onHandResults(res, canvasEl, ctx));
        }
        startDetectionLoop();
    }

    document.getElementById('startOverlay').classList.add('hidden');
    document.getElementById('practiceDoneOverlay').classList.add('hidden');
    document.getElementById('btnReset').classList.remove('hidden');

    beginStep();
}

function resetExam() {
    enterExamStage(examMode);
}

function toggleMirror() {
    isMirror = !isMirror;
    document.getElementById('mirrorBtnText').textContent = isMirror ? 'Mode Cermin' : 'Kamera Atas';
}

function beginStep() {
    if (!isRunning) return;
    isTransitioning = false;
    candidateKey = null;
    document.getElementById('transitionOverlay').classList.add('hidden');

    updateTargetUI();
    renderSequenceGrid();

    const maxSec = parseFloat(document.getElementById('durationSelect').value);
    stepStartTime = performance.now();
    firstLeftSeenTime = 0;
    firstRightSeenTime = 0;

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (!isRunning || isTransitioning) return;
        const elapsedSec = (performance.now() - stepStartTime) / 1000;
        const remSec = Math.max(0, maxSec - elapsedSec);
        document.getElementById('timerBar').style.width = `${(remSec / maxSec) * 100}%`;
        document.getElementById('timerText').textContent = `${remSec.toFixed(1)} dtk`;

        if (remSec <= 0) {
            clearInterval(timerInterval);
            recordBimanualOutcome(false, false, maxSec, maxSec, '⏱ Waktu habis — Terlewat!');
        }
    }, 60);
}

function evaluateBimanualInput(detectedLeft, detectedRight) {
    if (!isRunning || isTransitioning) return;

    const expected = sequence[currentStepIdx];
    const now = performance.now();
    const maxSec = parseFloat(document.getElementById('durationSelect').value);
    const totalStepSec = Math.min(maxSec, Math.max(0.4, (now - stepStartTime) / 1000));

    const leftTimeSec = firstLeftSeenTime
        ? Math.min(maxSec, Math.max(0.4, (now - firstLeftSeenTime) / 1000))
        : totalStepSec;
    const rightTimeSec = firstRightSeenTime
        ? Math.min(maxSec, Math.max(0.4, (now - firstRightSeenTime) / 1000))
        : totalStepSec;

    const leftCorrect = (detectedLeft === expected.left);
    const rightCorrect = (detectedRight === expected.right);

    let msg = '';
    if (leftCorrect && rightCorrect) {
        msg = `✓ Benar Keduanya! (Ki:${detectedLeft} + Ka:${detectedRight})`;
    } else if (leftCorrect && !rightCorrect) {
        msg = `⚠️ Kiri Benar, Kanan Salah (${detectedRight})`;
    } else if (!leftCorrect && rightCorrect) {
        msg = `⚠️ Kanan Benar, Kiri Salah (${detectedLeft})`;
    } else {
        msg = `✕ Salah! (Ki:${detectedLeft} + Ka:${detectedRight})`;
    }

    recordBimanualOutcome(leftCorrect, rightCorrect, leftTimeSec, rightTimeSec, msg);
}

function recordBimanualOutcome(leftCorrect, rightCorrect, leftTimeSec, rightTimeSec, feedbackMsg) {
    clearInterval(timerInterval);
    const expected = sequence[currentStepIdx];
    const bothCorrect = leftCorrect && rightCorrect;

    stepRecords[currentStepIdx] = {
        expectedLeft: expected.left,
        expectedRight: expected.right,
        leftCorrect,
        rightCorrect,
        bothCorrect,
        leftTimeSec,
        rightTimeSec
    };

    renderSequenceGrid();
    showToast(feedbackMsg, bothCorrect ? 'correct' : (leftCorrect || rightCorrect ? 'partial' : 'wrong'));

    currentStepIdx++;
    if (currentStepIdx >= sequence.length) {
        setTimeout(() => {
            finishExamStage();
        }, 650);
    } else {
        isTransitioning = true;
        updateTargetUI();
        const next = sequence[currentStepIdx];
        document.getElementById('nextTargetText').textContent = `Berikutnya: KIRI ${next.left} + KANAN ${next.right}`;
        document.getElementById('transitionOverlay').classList.remove('hidden');

        clearTimeout(transitionTimeout);
        transitionTimeout = setTimeout(() => {
            beginStep();
        }, TRANSITION_DELAY_MS);
    }
}

function finishExamStage() {
    isRunning = false;
    isTransitioning = false;
    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);

    document.getElementById('transitionOverlay').classList.add('hidden');
    document.getElementById('btnReset').classList.add('hidden');

    if (examMode === 'practice') {
        const rightOk = stepRecords.filter(r => r && r.rightCorrect).length;
        const leftOk = stepRecords.filter(r => r && r.leftCorrect).length;
        document.getElementById('practiceSummaryText').innerHTML =
            `Latihan selesai! Tangan Kanan benar <strong>${rightOk}/${sequence.length}</strong>, Tangan Kiri benar <strong>${leftOk}/${sequence.length}</strong>.<br>Sekarang Anda siap mengikuti <strong>Tes Utama (10 Kombinasi Acak)</strong>.`;
        document.getElementById('practiceDoneOverlay').classList.remove('hidden');
    } else {
        stopCamera();
        buildEvaluationReport();
        goToPage(5);
    }
    saveSessionState();
}

function showToast(text, type) {
    const toast = document.getElementById('feedbackToast');
    toast.textContent = text;
    const bgCls = type === 'correct' ? 'bg-emerald-600' : type === 'partial' ? 'bg-amber-500' : 'bg-rose-600';
    toast.className = `absolute bottom-5 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl font-extrabold text-sm sm:text-base shadow-xl text-white z-20 whitespace-nowrap ${bgCls}`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 1150);
}

// ==========================================
// 3. VISUAL TARGET 2 TANGAN (FOTO VEKTOR BARU + FALLBACK SVG)
// ==========================================
function getBimanualFallbackSVG(leftGesture, rightGesture) {
    const drawHand = (g, y) => {
        if (g === 'PALM') {
            return `<path d="M280,${y+25} L185,${y+22} L95,${y+12} L95,${y+22} L150,${y+26} L85,${y+28} L85,${y+37} L150,${y+35} L92,${y+44} L92,${y+53} L155,${y+45} L115,${y+56} L118,${y+64} L175,${y+52} L280,${y+52} Z" fill="#f7c29f" stroke="#7c3f1d" stroke-width="2"/>`;
        }
        if (g === 'EDGE') {
            return `<rect x="95" y="${y+18}" width="185" height="32" rx="14" fill="#f7c29f" stroke="#7c3f1d" stroke-width="2"/>`;
        }
        return `<rect x="115" y="${y+14}" width="165" height="44" rx="20" fill="#f7c29f" stroke="#7c3f1d" stroke-width="2"/>`;
    };
    return `
        <svg viewBox="0 0 280 190" class="w-full h-full">
            <rect width="280" height="190" fill="#ffffff"/>
            ${drawHand(rightGesture, 14)}
            ${drawHand(leftGesture, 102)}
        </svg>
    `;
}

function renderTargetVisual(leftGesture, rightGesture) {
    const comboKey = `${leftGesture}_${rightGesture}`;
    if (comboKey === lastRenderedKey) return;
    lastRenderedKey = comboKey;

    const fileName = encodeURIComponent(BIMANUAL_IMAGE_MAP[comboKey] || `${comboKey}.jpeg`);
    const imgPath = `images/${fileName}`;
    const fallbackSvg = encodeURIComponent(getBimanualFallbackSVG(leftGesture, rightGesture));

    document.getElementById('targetSvgBox').innerHTML = `
        <img src="${imgPath}"
             alt="Kiri ${leftGesture} + Kanan ${rightGesture}"
             class="max-w-none w-48 h-80 object-contain rotate-90"
             onerror="this.onerror=null; this.className='w-full h-full object-contain'; this.src='data:image/svg+xml;utf8,${fallbackSvg}';">
        <span class="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-extrabold shadow">
            KIRI: ${leftGesture}
        </span>
        <span class="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-md bg-purple-600 text-white text-[10px] font-extrabold shadow">
            KANAN: ${rightGesture}
        </span>
    `;
}

function updateTargetUI() {
    const total = sequence.length;
    const idx = Math.min(currentStepIdx, total - 1);
    const target = sequence[idx];

    document.getElementById('stepCounter').textContent = `${isRunning ? currentStepIdx + 1 : 0} / ${total}`;
    document.getElementById('leftBadge').textContent = `👈 KIRI: ${target.left}`;
    document.getElementById('rightBadge').textContent = `👉 KANAN: ${target.right}`;

    renderTargetVisual(target.left, target.right);
    document.getElementById('targetTitle').textContent = `KIRI: ${target.left} + KANAN: ${target.right}`;

    const card = document.getElementById('targetCard');
    if (examMode === 'practice') {
        card.className = 'bg-amber-50/70 border-2 border-amber-200 rounded-3xl p-5 text-center transition-all';
    } else {
        card.className = 'bg-indigo-50/70 border-2 border-indigo-200 rounded-3xl p-5 text-center transition-all';
    }
    if (isRunning && !isTransitioning) card.classList.add('active-step-card');
}

function renderSequenceGrid() {
    document.getElementById('seqGrid').innerHTML = sequence.map((step, i) => {
        const rec = stepRecords[i];
        const isCurrent = isRunning && i === currentStepIdx;

        let cls = 'bg-slate-50 border-slate-200 text-slate-700';
        let icon = `#${i + 1}`;
        if (rec) {
            if (rec.bothCorrect) {
                cls = 'bg-emerald-50 border-emerald-400 text-emerald-800';
                icon = '✓';
            } else if (rec.leftCorrect || rec.rightCorrect) {
                cls = 'bg-amber-50 border-amber-400 text-amber-800';
                icon = '½';
            } else {
                cls = 'bg-rose-50 border-rose-400 text-rose-800';
                icon = '✕';
            }
        } else if (isCurrent) {
            cls = 'bg-indigo-600 border-indigo-600 text-white shadow';
        }

        return `
            <div class="p-2 rounded-xl border text-center text-[11px] font-bold ${cls}">
                <div>${icon}</div>
                <div>Ki:${step.left}</div>
                <div>Ka:${step.right}</div>
            </div>
        `;
    }).join('');
}

// ==========================================
// 4. LEMBAR HASIL EVALUASI (MATRIKS SKOR 0-3 & KATEGORI)
// ==========================================
function evaluateMatrixCategory(correctCount, totalSteps) {
    if (correctCount > 6) {
        return {
            scoreLabel: 'Skor 3',
            statusTag: 'Normal',
            badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
            cardClass: 'from-emerald-600 to-teal-700',
            category: 'Baik',
            criteria: `Benar ${correctCount} dari ${totalSteps} gerakan (> 6 benar).`
        };
    } else if (correctCount >= 3) {
        return {
            scoreLabel: 'Skor 2',
            statusTag: 'Perlu Latihan',
            badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
            cardClass: 'from-amber-500 to-orange-600',
            category: 'Cukup / Perlu Latihan',
            criteria: `Benar ${correctCount} dari ${totalSteps} gerakan (3–5 benar).`
        };
    } else if (correctCount >= 1) {
        return {
            scoreLabel: 'Skor 1',
            statusTag: 'Perlu Latihan',
            badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
            cardClass: 'from-orange-500 to-rose-600',
            category: 'Kurang / Perlu Latihan',
            criteria: `Benar ${correctCount} dari ${totalSteps} gerakan (1–2 benar).`
        };
    } else {
        return {
            scoreLabel: 'Skor 0',
            statusTag: 'Perlu Pendampingan',
            badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
            cardClass: 'from-rose-600 to-red-700',
            category: 'Perlu Pendampingan',
            criteria: `Tidak ada gerakan yang benar (0 dari ${totalSteps} benar).`
        };
    }
}

function buildEvaluationReport() {
    const idEl = document.getElementById('evalPatientIdentity');
    const histEl = document.getElementById('evalPatientHistory');
    if (idEl) idEl.textContent = `${patientData.name} / ${patientData.age} Tahun / ${patientData.gender}`;
    if (histEl) histEl.textContent = patientData.historyText ? patientData.historyText : 'Tidak ada riwayat penyakit yang dilaporkan.';

    const notesRow = document.getElementById('evalNotesRow');
    const notesEl = document.getElementById('evalPatientNotes');
    if (patientData.notes && notesRow && notesEl) {
        notesRow.classList.remove('hidden');
        notesEl.textContent = patientData.notes;
    } else if (notesRow) {
        notesRow.classList.add('hidden');
    }

    const validRecords = stepRecords.filter(Boolean);
    const totalSteps = validRecords.length || 10;

    const rightTime = validRecords.reduce((sum, r) => sum + r.rightTimeSec, 0);
    const leftTime = validRecords.reduce((sum, r) => sum + r.leftTimeSec, 0);
    const timeDiff = Math.abs(rightTime - leftTime);

    const rightCorrect = validRecords.filter(r => r.rightCorrect).length;
    const rightWrong = totalSteps - rightCorrect;
    const rightPct = Math.round((rightCorrect / totalSteps) * 100);

    const leftCorrect = validRecords.filter(r => r.leftCorrect).length;
    const leftWrong = totalSteps - leftCorrect;
    const leftPct = Math.round((leftCorrect / totalSteps) * 100);

    const rightMatrix = evaluateMatrixCategory(rightCorrect, totalSteps);
    const leftMatrix = evaluateMatrixCategory(leftCorrect, totalSteps);

    const bothCorrectCount = validRecords.filter(r => r.bothCorrect).length;
    const overallTime = Math.max(rightTime, leftTime);
    const overallMatrix = evaluateMatrixCategory(bothCorrectCount, totalSteps);

    const banner = document.getElementById('evalMatrixBanner');
    if (banner) banner.className = `rounded-3xl p-6 text-white shadow-md bg-gradient-to-br ${overallMatrix.cardClass}`;
    const pillEl = document.getElementById('evalOverallScorePill');
    if (pillEl) pillEl.textContent = `${overallMatrix.scoreLabel} • ${overallMatrix.statusTag.toUpperCase()}`;
    const catEl = document.getElementById('evalOverallCategory');
    if (catEl) catEl.textContent = overallMatrix.category;
    const critEl = document.getElementById('evalOverallCriteria');
    if (critEl) critEl.textContent = `Kriteria: ${overallMatrix.criteria}`;

    const rtEl = document.getElementById('evalRightTime');
    if (rtEl) rtEl.textContent = `${rightTime.toFixed(1)} detik`;
    const rsEl = document.getElementById('evalRightScore');
    if (rsEl) rsEl.textContent = `${rightCorrect} Benar / ${rightWrong} Salah`;
    const rpEl = document.getElementById('evalRightPct');
    if (rpEl) rpEl.textContent = `${rightPct}%`;
    const rstEl = document.getElementById('evalRightStatus');
    if (rstEl) rstEl.innerHTML = `<span class="inline-block whitespace-nowrap px-3 py-1 rounded-full border text-xs font-extrabold ${rightMatrix.badgeClass}">${rightMatrix.scoreLabel} — ${rightMatrix.category}</span>`;

    const ltEl = document.getElementById('evalLeftTime');
    if (ltEl) ltEl.textContent = `${leftTime.toFixed(1)} detik`;
    const lsEl = document.getElementById('evalLeftScore');
    if (lsEl) lsEl.textContent = `${leftCorrect} Benar / ${leftWrong} Salah`;
    const lpEl = document.getElementById('evalLeftPct');
    if (lpEl) lpEl.textContent = `${leftPct}%`;
    const lstEl = document.getElementById('evalLeftStatus');
    if (lstEl) lstEl.innerHTML = `<span class="inline-block whitespace-nowrap px-3 py-1 rounded-full border text-xs font-extrabold ${leftMatrix.badgeClass}">${leftMatrix.scoreLabel} — ${leftMatrix.category}</span>`;

    const fasterSide = rightTime < leftTime ? 'Kanan lebih cepat' : leftTime < rightTime ? 'Kiri lebih cepat' : 'Seimbang';
    const tdEl = document.getElementById('evalTimeDiff');
    if (tdEl) tdEl.textContent = `${timeDiff.toFixed(1)} detik (${fasterSide})`;

    const isAsymmetric = (timeDiff >= 5.0 || Math.abs(rightCorrect - leftCorrect) >= 2);
    const interpretations = [];

    if (bothCorrectCount === totalSteps && overallTime <= totalSteps * 3.0) {
        interpretations.push('✅ <strong>Urutan & Kecepatan Optimal:</strong> Bagus. Anda dapat mengikuti seluruh urutan gerakan tangan kanan dan kiri dengan tepat dan cepat.');
    } else if (bothCorrectCount === totalSteps) {
        interpretations.push('⏱️ <strong>Urutan Benar (Tempo Lebih Hati-hati):</strong> Urutan gerakan Anda sudah benar seluruhnya, hanya temponya sedikit lebih lambat.');
    } else {
        interpretations.push('⚠️ <strong>Terdapat Kekeliruan Urutan:</strong> Masih ada beberapa kombinasi gerakan yang keliru atau terlewat. Ini belum berarti Anda sakit, karena sebagian kecil orang sehat juga bisa keliru [1]. Sebaiknya hasil ini dibicarakan dengan fisioterapis atau dokter.');
    }

    if (isAsymmetric) {
        interpretations.push(`⚖️ <strong>Perbedaan Kanan & Kiri Cukup Jauh:</strong> Kecepatan atau ketepatan tangan kanan dan kiri berbeda cukup jauh (Kanan: ${rightMatrix.scoreLabel} [${rightCorrect}/10], Kiri: ${leftMatrix.scoreLabel} [${leftCorrect}/10]). Mohon dibicarakan dengan tenaga kesehatan.`);
    }

    const laymanEl = document.getElementById('evalLaymanInterpretations');
    if (laymanEl) {
        laymanEl.innerHTML = interpretations.map(txt => `<p class="leading-relaxed">${txt}</p>`).join('');
    }

    const histContainer = document.getElementById('evalHistoryExplanations');
    if (!histContainer) return;
    if (!patientData.historyText) {
        histContainer.innerHTML = '<p class="text-slate-700 font-medium">Tidak ada riwayat penyakit yang dilaporkan.</p>';
    } else {
        const lowerHist = patientData.historyText.toLowerCase();
        const keywordMap = [
            { key: 'Stroke', terms: ['stroke'] },
            { key: 'Hipertensi', terms: ['hipertensi', 'darah tinggi', 'tensi'] },
            { key: 'Diabetes melitus', terms: ['diabetes', 'kencing manis', 'gula darah'] },
            { key: 'Penyakit Parkinson', terms: ['parkinson'] },
            { key: 'Demensia atau gangguan memori', terms: ['demensia', 'pikun', 'memori', 'pelupa', 'alzheimer'] },
            { key: 'Nyeri atau keterbatasan sendi tangan', terms: ['nyeri', 'sendi', 'rematik', 'osteoartritis', 'kaku', 'asam urat'] },
            { key: 'Gangguan penglihatan', terms: ['penglihatan', 'mata', 'rabun', 'katarak'] },
            { key: 'Gangguan pendengaran', terms: ['pendengaran', 'telinga', 'tuli'] },
            { key: 'Cedera kepala', terms: ['cedera kepala', 'gegar otak', 'benturan kepala'] }
        ];

        const matchedKeys = keywordMap
            .filter(item => item.terms.some(t => lowerHist.includes(t)))
            .map(item => item.key);

        if (matchedKeys.length === 0) {
            histContainer.innerHTML = `
                <div class="bg-white rounded-xl p-3.5 border border-amber-200/80">
                    <div class="font-extrabold text-amber-900">• Riwayat Tercatat: ${patientData.historyText}</div>
                    <p class="text-slate-800 mt-1">Riwayat kesehatan ini dicatat sebagai bahan pertimbangan klinis oleh tenaga kesehatan/fisioterapis saat membaca kecepatan dan ketepatan gerak pasien.</p>
                </div>
            `;
        } else {
            histContainer.innerHTML = matchedKeys.map(k => {
                const info = HISTORY_EXPLANATIONS[k];
                return `
                    <div class="bg-white rounded-xl p-3.5 border border-amber-200/80">
                        <div class="font-extrabold text-amber-900">• ${k}</div>
                        <p class="text-slate-800 mt-1">${info.layman}</p>
                        <p class="text-xs text-slate-500 mt-1 italic">Dasar ilmiah: ${info.science}</p>
                    </div>
                `;
            }).join('');
        }
    }
}

// ==========================================
// 5. KAMERA WEBCAM & DETEKSI MEDIAPIPE HANDS (2 TANGAN)
// ==========================================
function classifyGesture(landmarks) {
    const wrist = landmarks[0];
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const fingerPairs = [[8, 6, 5], [12, 10, 9], [16, 14, 13], [20, 18, 17]];
    let extended = 0;

    fingerPairs.forEach(([tip, pip, mcp]) => {
        const dTip = dist(landmarks[tip], wrist);
        const dPip = dist(landmarks[pip], wrist);
        const dMcp = dist(landmarks[mcp], wrist);
        if (dTip > dPip * 1.05 && dTip > dMcp * 1.18) {
            extended++;
        }
    });

    if (extended <= 1) return 'FIST';

    const palmWidth = dist(landmarks[5], landmarks[17]);
    const handLen = dist(wrist, landmarks[9]) || 0.001;
    const widthRatio = palmWidth / handLen;
    const spread = dist(landmarks[8], landmarks[20]) / handLen;

    return (widthRatio < 0.48 && spread < 0.52) ? 'EDGE' : 'PALM';
}

function stopCamera() {
    isCameraActive = false;
    isSendingFrame = false;
    if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
    }
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    const videoEl = document.getElementById('webcamVideo');
    if (videoEl) {
        videoEl.srcObject = null;
    }
    const dot = document.getElementById('camStatusDot');
    const txt = document.getElementById('camStatusText');
    if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-400';
    if (txt) txt.textContent = 'Kamera Nonaktif';
}

async function initCamera() {
    const dot = document.getElementById('camStatusDot');
    const txt = document.getElementById('camStatusText');
    const videoEl = document.getElementById('webcamVideo');
    const canvasEl = document.getElementById('outputCanvas');
    if (!videoEl || !canvasEl) return;
    const ctx = canvasEl.getContext('2d');

    dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
    txt.textContent = 'Menghubungkan Kamera...';

    try {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        isSendingFrame = false;
        lastSendTime = 0;
        isCameraActive = false;
        if (cameraStream) {
            cameraStream.getTracks().forEach(t => t.stop());
            cameraStream = null;
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
        });
        videoEl.srcObject = cameraStream;
        await videoEl.play();

        if (!handsDetector && typeof Hands !== 'undefined') {
            handsDetector = new Hands({
                locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`
            });
            handsDetector.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.55,
                minTrackingConfidence: 0.55
            });
            handsDetector.onResults(res => onHandResults(res, canvasEl, ctx));
        }

        isCameraActive = true;
        dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
        txt.textContent = 'Kamera Aktif (Menyiapkan Deteksi 2 Tangan...)';

        startDetectionLoop();
    } catch (err) {
        console.error('Error kamera:', err);
        dot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
        txt.textContent = 'Kamera Tidak Tersedia (Cek Izin Browser / Gunakan Simulasi)';
    }
}

function startDetectionLoop() {
    if (!isCameraActive) return;
    const videoEl = document.getElementById('webcamVideo');
    const canvasEl = document.getElementById('outputCanvas');
    const txt = document.getElementById('camStatusText');
    if (!videoEl || !canvasEl) return;
    const ctx = canvasEl.getContext('2d');

    if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
    }

    const loop = () => {
        if (!isCameraActive) return;
        if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
            const w = videoEl.videoWidth;
            const h = videoEl.videoHeight;
            if (canvasEl.width !== w || canvasEl.height !== h) {
                canvasEl.width = w;
                canvasEl.height = h;
            }

            ctx.save();
            ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
            if (isMirror) {
                ctx.translate(canvasEl.width, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);
            ctx.restore();

            const now = performance.now();
            if (isSendingFrame && now - lastSendTime > 1200) {
                isSendingFrame = false;
            }

            if (handsDetector && !isSendingFrame) {
                isSendingFrame = true;
                lastSendTime = now;
                handsDetector.send({ image: videoEl })
                    .then(() => {
                        if (txt && txt.textContent.includes('Menyiapkan')) {
                            txt.textContent = 'Kamera Aktif (Deteksi 2 Tangan Siap)';
                        }
                    })
                    .catch(() => {})
                    .finally(() => {
                        isSendingFrame = false;
                    });
            }
        }
        rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
}

function onHandResults(mpResults, canvasEl, ctx) {
    ctx.save();
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    if (isMirror) {
        ctx.translate(canvasEl.width, 0);
        ctx.scale(-1, 1);
    }
    ctx.drawImage(mpResults.image, 0, 0, canvasEl.width, canvasEl.height);

    const labels = [];
    const handMap = {};

    if (mpResults.multiHandLandmarks && mpResults.multiHandLandmarks.length > 0) {
        mpResults.multiHandLandmarks.forEach((landmarks, idx) => {
            const raw = mpResults.multiHandedness?.[idx]?.label || 'Right';
            const side = isMirror ? (raw === 'Right' ? 'Left' : 'Right') : raw;
            const gesture = classifyGesture(landmarks);
            const color = side === 'Left' ? '#3b82f6' : '#d946ef';

            handMap[side] = gesture;
            labels.push(`${side === 'Left' ? 'Kiri' : 'Kanan'}: ${gesture}`);

            if (isRunning && !isTransitioning) {
                if (side === 'Left' && !firstLeftSeenTime) firstLeftSeenTime = performance.now();
                if (side === 'Right' && !firstRightSeenTime) firstRightSeenTime = performance.now();
            }

            if (typeof drawConnectors !== 'undefined' && typeof HAND_CONNECTIONS !== 'undefined') {
                drawConnectors(ctx, landmarks, HAND_CONNECTIONS, { color: '#ffffff', lineWidth: 2 });
                drawLandmarks(ctx, landmarks, { color: '#ef4444', lineWidth: 1, radius: 3 });
            }

            let minX = 1, minY = 1, maxX = 0, maxY = 0;
            landmarks.forEach(p => {
                if (p.x < minX) minX = p.x;
                if (p.y < minY) minY = p.y;
                if (p.x > maxX) maxX = p.x;
                if (p.y > maxY) maxY = p.y;
            });
            ctx.strokeStyle = color;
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

    // Evaluasi simultan: tidak langsung divonis salah saat masih ganti posisi
    if (isRunning && !isTransitioning) {
        if (handMap.Left && handMap.Right) {
            const expected = sequence[currentStepIdx];
            const isMatch = (handMap.Left === expected.left && handMap.Right === expected.right);

            if (isMatch) {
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
        } else {
            candidateKey = null;
        }
    }
}

window.initCamera = initCamera;
window.stopCamera = stopCamera;
window.toggleMirror = toggleMirror;
window.startExam = startExam;
window.resetExam = resetExam;
window.evaluateBimanualInput = evaluateBimanualInput;
window.updateDurationPreview = updateDurationPreview;

window.addEventListener('DOMContentLoaded', () => {
    restoreSessionState();
});
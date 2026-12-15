// ==========================================
// 1. DATA PASIEN & PENJELASAN KLINIS
// ==========================================
let patientData = {
    name: '',
    age: '',
    gender: '',
    historyText: '',
    notes: ''
};

const HISTORY_EXPLANATIONS = {
    'Stroke': {
        layman: 'Stroke dapat membuat gerakan satu sisi tubuh melemah dan kemampuan merencanakan gerakan menurun. Hasil tes bisa lebih lambat atau kurang tepat, terutama pada sisi yang terdampak. Selisih kanan dan kiri yang besar perlu diperhatikan.',
        science: 'Pada tahun pertama setelah stroke, sekitar 4 dari 10 pasien mengalami gangguan fungsi kognitif tanpa demensia (36%, rentang 31–41%) [5]. Kelemahan satu sisi tubuh adalah pertimbangan klinis.'
    },
    'Hipertensi': {
        layman: 'Tekanan darah tinggi yang lama dapat memengaruhi pembuluh darah kecil di otak, sehingga kecepatan berpikir dan mengatur gerakan bisa sedikit menurun. Menjaga tekanan darah tetap terkontrol membantu menjaga fungsi otak.',
        science: 'Tinjauan sistematis 50 studi (107.405 peserta) menelaah hubungan tekanan darah dengan fungsi eksekutif, perhatian, dan kecepatan pemrosesan [4].'
    },
    'Diabetes melitus': {
        layman: 'Diabetes dapat memengaruhi saraf dan pembuluh darah, sehingga gerakan dan kecepatan berpikir bisa sedikit melambat. Rasa kebas atau kesemutan di tangan juga dapat memperlambat gerakan.',
        science: 'Meta-analisis menunjukkan pengaruh kecil sampai sedang pada fungsi motorik (d = -0,36), fungsi eksekutif (d = -0,33), dan kecepatan pemrosesan (d = -0,33) [3].'
    },
    'Penyakit Parkinson': {
        layman: 'Parkinson dapat membuat gerakan lebih lambat dan kaku. Waktu tes bisa lebih lama, sehingga yang terpenting dilihat adalah apakah urutan gerakannya benar.',
        science: 'Pada pasien Parkinson, tes FEP peka menangkap demensia (sensitivitas 96,4%) dan gangguan ringan (71,4%), namun spesifisitasnya 51,9% sehingga perlu evaluasi klinis [2].'
    },
    'Demensia atau gangguan memori': {
        layman: 'Orang yang mudah lupa dapat kesulitan mengingat urutan gerakan, sehingga kesalahan lebih sering terjadi.',
        science: 'Hasil tidak normal ditemukan pada 2,3% lansia sehat, 21,4% gangguan kognitif ringan (MCI), dan 54,9% Alzheimer [1].'
    },
    'Nyeri atau keterbatasan sendi tangan': {
        layman: 'Nyeri atau kaku sendi dapat memperlambat gerakan. Dalam hal ini waktu yang lebih lama belum tentu menggambarkan gangguan fungsi otak Anda.',
        science: 'Pertimbangan klinis: keterbatasan gerak sendi tangan memengaruhi kecepatan eksekusi motorik [2].'
    },
    'Gangguan penglihatan': {
        layman: 'Penglihatan yang kurang baik dapat membuat contoh gambar di layar kurang jelas terlihat, sehingga hasil perlu dibaca dengan hati-hati.',
        science: 'Pertimbangan klinis: gangguan penglihatan dapat memengaruhi ketepatan meniru contoh visual [2].'
    },
    'Gangguan pendengaran': {
        layman: 'Pendengaran yang kurang baik dapat membuat aba-aba atau penjelasan kurang jelas diterima.',
        science: 'Pertimbangan klinis: gangguan penerimaan instruksi perlu dipertimbangkan saat membaca hasil tes [2].'
    },
    'Cedera kepala': {
        layman: 'Cedera kepala dapat memengaruhi perencanaan dan urutan gerakan, sehingga waktu bisa lebih lama atau ada kesalahan urutan.',
        science: 'Pertimbangan klinis terkait fungsi eksekutif dan perencanaan motorik.'
    }
};

// Pemetaan 7 ilustrasi vektor baru di folder images/ (kunci: KIRI_KANAN)
// Pemetaan 9 ilustrasi vektor lengkap di folder images/ (kunci: KIRI_KANAN)
const BIMANUAL_IMAGE_MAP = {
    'FIST_FIST': 'WhatsApp Image 2026-12-15 at 18.04.27 (1).jpeg', // Kiri Fist + Kanan Fist
    'EDGE_PALM': 'WhatsApp Image 2026-12-15 at 18.04.27 (2).jpeg', // Kiri Edge + Kanan Palm
    'FIST_EDGE': 'WhatsApp Image 2026-12-15 at 18.04.27.jpeg',     // Kiri Fist + Kanan Edge
    'PALM_EDGE': 'WhatsApp Image 2026-12-15 at 18.04.28 (1).jpeg', // Kiri Palm + Kanan Edge
    'FIST_PALM': 'WhatsApp Image 2026-12-15 at 20.45.32.jpeg',     // Kiri Fist + Kanan Palm (Foto Baru)
    'PALM_FIST': 'WhatsApp Image 2026-12-15 at 18.04.28 (3).jpeg', // Kiri Palm + Kanan Fist
    'EDGE_EDGE': 'WhatsApp Image 2026-12-15 at 18.04.28.jpeg',     // Kiri Edge + Kanan Edge
    'EDGE_FIST': 'WhatsApp Image 2026-12-15 at 20.19.28.jpeg',     // Kiri Edge + Kanan Fist
    'PALM_PALM': 'WhatsApp Image 2026-12-15 at 20.19.30.jpeg'      // Kiri Palm + Kanan Palm
};

// ==========================================
// 2. NAVIGASI 5 HALAMAN (DATA, CARA KERJA, UJI COBA, TES UTAMA, HASIL)
// ==========================================
let examMode = 'practice'; // 'practice' (Uji Coba 3 langkah) | 'real' (Tes Utama 10 langkah)

function goToPage(pageNum) {
    document.getElementById('page1').classList.toggle('hidden', pageNum !== 1);
    document.getElementById('page2').classList.toggle('hidden', pageNum !== 2);
    document.getElementById('pageExam').classList.toggle('hidden', pageNum !== 3 && pageNum !== 4);
    document.getElementById('page5').classList.toggle('hidden', pageNum !== 5);

    [1, 2, 3, 4, 5].forEach(n => {
        const nav = document.getElementById(`navStep${n}`);
        if (!nav) return;
        if (n === pageNum) {
            nav.className = 'px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white shadow-sm';
        } else if (n < pageNum) {
            nav.className = 'px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800';
        } else {
            nav.className = 'px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-500';
        }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function submitPatientForm(event) {
    if (event) event.preventDefault();
    const nameEl = document.getElementById('pxName');
    const ageEl = document.getElementById('pxAge');
    const genderEl = document.querySelector('input[name="pxGender"]:checked');

    const name = nameEl ? nameEl.value.trim() : '';
    const age = ageEl ? ageEl.value.trim() : '';

    if (!name || !age || !genderEl) {
        if (nameEl && !name) nameEl.focus();
        else if (ageEl && !age) ageEl.focus();
        return;
    }

    const historyText = document.getElementById('pxHistory').value.trim();
    const notes = document.getElementById('pxNotes').value.trim();

    patientData = { name, age, gender: genderEl.value, historyText, notes };

    const greetEl = document.getElementById('greetName');
    if (greetEl) {
        greetEl.textContent = `${patientData.name} (${patientData.age} thn)`;
    }
    goToPage(2);
}

function enterExamStage(mode) {
    examMode = mode;
    isRunning = false;
    isTransitioning = false;
    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);

    const isPractice = mode === 'practice';
    goToPage(isPractice ? 3 : 4);

    document.getElementById('overlayEmoji').textContent = isPractice ? '🎯' : '👐';
    const pill = document.getElementById('overlayModePill');
    pill.textContent = isPractice ? 'MODE UJI COBA (LATIHAN)' : 'TES UTAMA (2 TANGAN BERSAMAAN)';
    pill.className = isPractice
        ? 'px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs uppercase mb-2'
        : 'px-3.5 py-1 rounded-full bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase mb-2';

    document.getElementById('overlayHeading').textContent = isPractice
        ? 'Siap Mulai Uji Coba (3 Langkah)'
        : 'Siap Mulai Tes Utama (10 Kombinasi)';
    document.getElementById('overlayDesc').innerHTML = isPractice
        ? 'Latihan <strong>3 kombinasi 2 tangan bersamaan</strong> (Kiri & Kanan sekaligus) untuk membiasakan diri dengan kamera.'
        : 'Tunjukkan <strong>kedua tangan (Kiri & Kanan) bersamaan</strong> sesuai gambar untuk 10 langkah acak. Penilaian Kanan & Kiri dicatat terpisah.';

    const startBtn = document.getElementById('btnStartExam');
    startBtn.textContent = isPractice ? '▶ Mulai Uji Coba' : '▶ Mulai Tes Utama';
    startBtn.className = isPractice
        ? 'px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-lg rounded-2xl shadow-lg cursor-pointer'
        : 'px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg rounded-2xl shadow-lg cursor-pointer';

    const stageBadge = document.getElementById('examStageBadge');
    stageBadge.textContent = isPractice ? 'TAHAP 3 • UJI COBA (LATIHAN)' : 'TAHAP 4 • TES UTAMA (2 TANGAN BERSAMAAN)';
    stageBadge.className = isPractice
        ? 'text-xs font-extrabold uppercase text-amber-600'
        : 'text-xs font-extrabold uppercase text-emerald-600';

    document.getElementById('examStageTitle').textContent = isPractice
        ? '3 Kombinasi Latihan (Kiri & Kanan)'
        : '10 Kombinasi Acak (Kiri & Kanan Bersamaan)';
    document.getElementById('seqListCaption').textContent = isPractice ? 'Urutan Latihan:' : 'Urutan 10 Kombinasi Acak:';
    document.getElementById('seqSplitCaption').textContent = '2 Tangan Simultan • Skor Kanan/Kiri Terpisah';
    document.getElementById('seqGrid').className = isPractice ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-5 gap-1.5';
    document.getElementById('btnSkipToReal').classList.toggle('hidden', !isPractice);

    prepareExamSequence();
    initCamera();
}

function restartAll() {
    resetExam();
    goToPage(1);
}

window.goToPage = goToPage;
window.enterExamStage = enterExamStage;
window.submitPatientForm = submitPatientForm;
window.restartAll = restartAll;

// ==========================================
// 3. LOGIKA 10 KOMBINASI 2 TANGAN BERSAMAAN + PENILAIAN TERPISAH
// ==========================================
let sequence = [];     // [{ left: 'FIST'|'EDGE'|'PALM', right: 'FIST'|'EDGE'|'PALM' }]
let stepRecords = [];  // [{ leftExpected, rightExpected, leftDetected, rightDetected, leftCorrect, rightCorrect, leftTimeSec, rightTimeSec, bothCorrect }]
let currentIndex = 0;
let isRunning = false;
let isTransitioning = false;
let isMirror = true;

let stepDurationSec = 8.0;
let stepStartTime = 0;
let firstRightSeenTime = null;
let firstLeftSeenTime = null;
let timerInterval = null;
let transitionTimeout = null;

let candidateKey = null;
let candidateStartTime = 0;
const HOLD_DURATION_MS = 600;
let lastRenderedCombo = '';

let handsDetector = null;
let cameraStream = null;
let isCameraActive = false;

const ALL_9_COMBINATIONS = [
    { left: 'FIST', right: 'FIST' },
    { left: 'EDGE', right: 'PALM' },
    { left: 'EDGE', right: 'EDGE' },
    { left: 'FIST', right: 'EDGE' },
    { left: 'FIST', right: 'PALM' },
    { left: 'EDGE', right: 'FIST' },
    { left: 'PALM', right: 'EDGE' },
    { left: 'PALM', right: 'PALM' },
    { left: 'PALM', right: 'FIST' }
];

function generateStepsByMode() {
    if (examMode === 'practice') {
        return [
            { left: 'FIST', right: 'FIST' },
            { left: 'EDGE', right: 'PALM' },
            { left: 'PALM', right: 'EDGE' }
        ];
    }

    // Acak 9 kombinasi unik + 1 kombinasi berulang yang tidak berurutan = 10 langkah
    const pool = ALL_9_COMBINATIONS.map(item => ({ ...item }));
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    // Tambahkan 1 kombinasi berulang yang tidak sama dengan langkah ke-9 maupun ke-8
    const candidates = pool.filter(
        s => !(s.left === pool[8].left && s.right === pool[8].right) &&
             !(s.left === pool[7].left && s.right === pool[7].right)
    );
    const repeatedStep = { ...candidates[Math.floor(Math.random() * candidates.length)] };
    pool.push(repeatedStep);
    return pool;
}

function prepareExamSequence() {
    sequence = generateStepsByMode();
    stepRecords = new Array(sequence.length).fill(null);
    currentIndex = 0;
    isRunning = false;
    isTransitioning = false;
    lastRenderedCombo = '';
    document.getElementById('startOverlay').classList.remove('hidden');
    document.getElementById('practiceDoneOverlay').classList.add('hidden');
    document.getElementById('transitionOverlay').classList.add('hidden');
    document.getElementById('btnReset').classList.add('hidden');
    updateDurationPreview();
    renderExamUI();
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
    document.getElementById('mirrorBtnText').textContent = isMirror ? 'Mode Cermin' : 'Kamera Normal';
}

function drawVerticalHandFallback(gesture, xCenter, isLeft) {
    const flip = isLeft ? `transform="translate(${xCenter * 2},0) scale(-1,1)"` : '';
    let path = '';
    if (gesture === 'PALM') {
        path = `<path d="M${xCenter-18},185 L${xCenter-16},125 C${xCenter-28},118 ${xCenter-38},105 ${xCenter-42},94 L${xCenter-36},48 C${xCenter-34},42 ${xCenter-26},43 ${xCenter-26},50 L${xCenter-23},86 L${xCenter-12},38 C${xCenter-10},31 ${xCenter-2},32 ${xCenter-3},40 L${xCenter-6},84 L${xCenter+8},40 C${xCenter+10},33 ${xCenter+18},35 ${xCenter+16},43 L${xCenter+9},86 L${xCenter+25},50 C${xCenter+28},44 ${xCenter+35},47 ${xCenter+32},54 L${xCenter+19},95 C${xCenter+26},104 ${xCenter+38},108 ${xCenter+46},97 C${xCenter+51},91 ${xCenter+58},96 ${xCenter+53},103 C${xCenter+42},117 ${xCenter+30},123 ${xCenter+20},128 L${xCenter+22},185 Z" fill="#f5be96" stroke="#7c4722" stroke-width="1.8"/>`;
    } else if (gesture === 'EDGE') {
        path = `<path d="M${xCenter-12},185 L${xCenter-10},125 C${xCenter-15},110 ${xCenter-15},90 ${xCenter-11},70 L${xCenter-5},34 C${xCenter-3},26 ${xCenter+6},27 ${xCenter+6},36 L${xCenter+4},86 L${xCenter+12},48 C${xCenter+14},41 ${xCenter+21},43 ${xCenter+20},51 L${xCenter+17},98 C${xCenter+17},114 ${xCenter+15},125 ${xCenter+18},135 L${xCenter+18},185 Z" fill="#f5be96" stroke="#7c4722" stroke-width="1.8"/>`;
    } else {
        path = `<path d="M${xCenter-16},185 L${xCenter-14},130 C${xCenter-26},120 ${xCenter-28},96 ${xCenter-20},78 C${xCenter-14},64 ${xCenter+4},58 ${xCenter+18},64 C${xCenter+30},70 ${xCenter+34},92 ${xCenter+24},114 L${xCenter+18},132 L${xCenter+20},185 Z" fill="#f5be96" stroke="#7c4722" stroke-width="1.8"/>`;
    }
    return `<g ${flip}>${path}</g>`;
}

function getBimanualFallbackSVG(leftGesture, rightGesture) {
    return `<svg viewBox="0 0 280 190" class="w-full h-full">
        <rect width="280" height="190" fill="#ffffff"/>
        ${drawVerticalHandFallback(leftGesture, 75, true)}
        ${drawVerticalHandFallback(rightGesture, 205, false)}
    </svg>`;
}

function renderTargetVisual(leftGesture, rightGesture) {
    const comboKey = `${leftGesture}_${rightGesture}`;
    if (comboKey === lastRenderedCombo) return;
    lastRenderedCombo = comboKey;

    const box = document.getElementById('targetSvgBox');
    const fileName = encodeURIComponent(BIMANUAL_IMAGE_MAP[comboKey] || `${comboKey}.jpeg`);
    const fallbackSvg = encodeURIComponent(getBimanualFallbackSVG(leftGesture, rightGesture));

    box.innerHTML = `
        <img src="images/${fileName}"
             alt="Kiri ${leftGesture} + Kanan ${rightGesture}"
             class="max-w-none w-44 h-72 object-contain rotate-90"
             onerror="this.onerror=null; this.className='w-full h-full object-contain'; this.src='data:image/svg+xml;utf8,${fallbackSvg}';">
        <span class="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-md bg-blue-700/90 text-white text-[10px] font-extrabold shadow">
            KIRI: ${leftGesture}
        </span>
        <span class="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-md bg-purple-700/90 text-white text-[10px] font-extrabold shadow">
            KANAN: ${rightGesture}
        </span>
    `;
}

function showToast(message, status) {
    const toast = document.getElementById('feedbackToast');
    toast.textContent = message;
    toast.className = `absolute bottom-5 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl font-extrabold text-xs sm:text-sm shadow-xl text-white z-20 whitespace-nowrap ${
        status === 'both_correct' ? 'bg-emerald-600' :
        status === 'partial' ? 'bg-amber-600' : 'bg-rose-600'
    }`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 1300);
}

function startExam() {
    sequence = generateStepsByMode();
    stepRecords = new Array(sequence.length).fill(null);
    stepDurationSec = parseFloat(document.getElementById('durationSelect').value);
    currentIndex = 0;
    isRunning = true;
    isTransitioning = false;
    candidateKey = null;
    lastRenderedCombo = '';

    document.getElementById('startOverlay').classList.add('hidden');
    document.getElementById('practiceDoneOverlay').classList.add('hidden');
    document.getElementById('btnReset').classList.remove('hidden');
    startStep();
}

function startStep() {
    if (!isRunning) return;
    isTransitioning = false;
    candidateKey = null;
    firstRightSeenTime = null;
    firstLeftSeenTime = null;
    document.getElementById('transitionOverlay').classList.add('hidden');
    renderExamUI();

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
            recordBimanualOutcome('MISSED', 'MISSED', stepDurationSec, stepDurationSec);
        }
    }, 60);
}

// Dipanggil saat kedua tangan terdeteksi bersamaan atau dari tombol simulasi
function evaluateBimanualInput(detectedLeft, detectedRight) {
    if (!isRunning || isTransitioning) return;
    const now = performance.now();
    const totalStepElapsed = Math.max(0.2, (now - stepStartTime) / 1000);

    // Hitung waktu reaksi masing-masing tangan (Kiri & Kanan dicatat terpisah)
    const leftElapsed = firstLeftSeenTime
        ? Math.max(0.2, (firstLeftSeenTime - stepStartTime) / 1000)
        : totalStepElapsed;
    const rightElapsed = firstRightSeenTime
        ? Math.max(0.2, (firstRightSeenTime - stepStartTime) / 1000)
        : totalStepElapsed;

    recordBimanualOutcome(detectedLeft, detectedRight, leftElapsed, rightElapsed);
}

function recordBimanualOutcome(detectedLeft, detectedRight, leftTimeSec, rightTimeSec) {
    clearInterval(timerInterval);
    const expected = sequence[currentIndex];

    // Penilaian TERPISAH untuk sisi Kiri dan sisi Kanan
    const leftCorrect = detectedLeft === expected.left;
    const rightCorrect = detectedRight === expected.right;
    const bothCorrect = leftCorrect && rightCorrect;

    stepRecords[currentIndex] = {
        leftExpected: expected.left,
        rightExpected: expected.right,
        leftDetected: detectedLeft,
        rightDetected: detectedRight,
        leftCorrect,
        rightCorrect,
        bothCorrect,
        leftTimeSec,
        rightTimeSec
    };

    if (detectedLeft === 'MISSED') {
        showToast('⏱ Waktu habis — Kedua tangan terlewat!', 'wrong');
    } else if (bothCorrect) {
        showToast(`✓ Benar Keduanya! (Kiri: ${detectedLeft} • Kanan: ${detectedRight})`, 'both_correct');
    } else if (leftCorrect || rightCorrect) {
        const okSide = rightCorrect ? 'Kanan Benar, Kiri Salah' : 'Kiri Benar, Kanan Salah';
        showToast(`⚠️ ${okSide} (Terdeteksi Ki:${detectedLeft}, Ka:${detectedRight})`, 'partial');
    } else {
        showToast(`✕ Keduanya Keliru! (Terdeteksi Ki:${detectedLeft}, Ka:${detectedRight})`, 'wrong');
    }

    currentIndex++;

    if (currentIndex >= sequence.length) {
        isRunning = false;
        renderExamUI();
        setTimeout(() => {
            if (examMode === 'practice') {
                const okCount = stepRecords.filter(r => r && r.bothCorrect).length;
                document.getElementById('practiceSummaryText').innerHTML =
                    `Latihan selesai (${okCount} dari ${sequence.length} kombinasi tepat). Anda sudah siap melakukan <strong>Tes Utama (10 Kombinasi 2 Tangan)</strong>.`;
                document.getElementById('practiceDoneOverlay').classList.remove('hidden');
            } else {
                buildEvaluationReport();
                goToPage(5);
            }
        }, 750);
    } else {
        isTransitioning = true;
        renderExamUI();
        const next = sequence[currentIndex];
        document.getElementById('nextTargetText').textContent = `Berikutnya: KIRI ${next.left} + KANAN ${next.right}`;
        document.getElementById('transitionOverlay').classList.remove('hidden');

        clearTimeout(transitionTimeout);
        transitionTimeout = setTimeout(() => {
            startStep();
        }, 1200);
    }
}

function resetExam() {
    isRunning = false;
    isTransitioning = false;
    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);
    prepareExamSequence();
}

function renderExamUI() {
    const idx = Math.min(currentIndex, sequence.length - 1);
    const target = sequence[idx];

    document.getElementById('stepCounter').textContent = `${isRunning ? currentIndex + 1 : 0} / ${sequence.length}`;
    document.getElementById('leftBadge').textContent = `👈 KIRI: ${target.left}`;
    document.getElementById('rightBadge').textContent = `👉 KANAN: ${target.right}`;

    renderTargetVisual(target.left, target.right);
    document.getElementById('targetTitle').textContent = `KIRI: ${target.left} + KANAN: ${target.right}`;

    const card = document.getElementById('targetCard');
    card.classList.toggle('active-step-card', isRunning && !isTransitioning);

    document.getElementById('seqGrid').innerHTML = sequence.map((s, i) => {
        const rec = stepRecords[i];
        const cur = isRunning && i === currentIndex;
        let cls = 'bg-slate-50 border-slate-200 text-slate-700';
        let icon = `#${i + 1}`;

        if (rec) {
            if (rec.bothCorrect) {
                cls = 'bg-emerald-50 border-emerald-400 text-emerald-800';
                icon = '✓ Ka&Ki';
            } else if (rec.leftCorrect || rec.rightCorrect) {
                cls = 'bg-amber-50 border-amber-400 text-amber-800';
                icon = rec.rightCorrect ? '✓Ka ✕Ki' : '✕Ka ✓Ki';
            } else {
                cls = 'bg-rose-50 border-rose-400 text-rose-800';
                icon = '✕ Salah';
            }
        } else if (cur) {
            cls = 'bg-indigo-600 border-indigo-600 text-white shadow';
        }

        return `<div class="p-1.5 rounded-xl border text-center text-[10px] font-bold ${cls}">
            <div>${icon}</div>
            <div>Ki:${s.left}</div>
            <div>Ka:${s.right}</div>
        </div>`;
    }).join('');
}

// ==========================================
// 4. LEMBAR HASIL EVALUASI (PENILAIAN TERPISAH KANAN & KIRI)
// ==========================================
function buildEvaluationReport() {
    document.getElementById('evalPatientIdentity').textContent =
        `${patientData.name} / ${patientData.age} Tahun / ${patientData.gender}`;
    document.getElementById('evalPatientHistory').textContent =
        patientData.historyText ? patientData.historyText : 'Tidak ada riwayat penyakit yang dilaporkan.';

    if (patientData.notes) {
        document.getElementById('evalNotesRow').classList.remove('hidden');
        document.getElementById('evalPatientNotes').textContent = patientData.notes;
    } else {
        document.getElementById('evalNotesRow').classList.add('hidden');
    }

    const validRecords = stepRecords.filter(Boolean);
    const totalSteps = validRecords.length || 10;

    // Penilaian terpisah Tangan Kanan (dari 10 gerakan) & Tangan Kiri (dari 10 gerakan)
    const rightTime = validRecords.reduce((sum, r) => sum + r.rightTimeSec, 0);
    const leftTime = validRecords.reduce((sum, r) => sum + r.leftTimeSec, 0);
    const timeDiff = Math.abs(rightTime - leftTime);

    const rightCorrect = validRecords.filter(r => r.rightCorrect).length;
    const rightWrong = totalSteps - rightCorrect;
    const rightPct = Math.round((rightCorrect / totalSteps) * 100);

    const leftCorrect = validRecords.filter(r => r.leftCorrect).length;
    const leftWrong = totalSteps - leftCorrect;
    const leftPct = Math.round((leftCorrect / totalSteps) * 100);

    document.getElementById('evalRightTime').textContent = `${rightTime.toFixed(1)} detik`;
    document.getElementById('evalRightScore').textContent = `${rightCorrect} Benar / ${rightWrong} Salah`;
    document.getElementById('evalRightPct').textContent = `${rightPct}%`;
    document.getElementById('evalRightStatus').innerHTML = rightWrong === 0
        ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">Benar (Sesuai)</span>'
        : '<span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold">Ada Kesalahan</span>';

    document.getElementById('evalLeftTime').textContent = `${leftTime.toFixed(1)} detik`;
    document.getElementById('evalLeftScore').textContent = `${leftCorrect} Benar / ${leftWrong} Salah`;
    document.getElementById('evalLeftPct').textContent = `${leftPct}%`;
    document.getElementById('evalLeftStatus').innerHTML = leftWrong === 0
        ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">Benar (Sesuai)</span>'
        : '<span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold">Ada Kesalahan</span>';

    const fasterSide = rightTime < leftTime ? 'Kanan lebih cepat' : leftTime < rightTime ? 'Kiri lebih cepat' : 'Seimbang';
    document.getElementById('evalTimeDiff').textContent = `${timeDiff.toFixed(1)} detik (${fasterSide})`;

    // Interpretasi Bahasa Awam
    const allCorrect = (rightWrong === 0 && leftWrong === 0);
    const isSlow = (rightTime > 35 || leftTime > 35);
    const isAsymmetric = (timeDiff >= 5.0 || Math.abs(rightCorrect - leftCorrect) >= 2);

    const interpretations = [];
    if (allCorrect && !isSlow) {
        interpretations.push(
            '✅ <strong>Urutan benar, waktu dalam batas:</strong> Bagus. Anda dapat mengikuti urutan gerakan kedua tangan dengan baik. Kemampuan mengatur gerakan Anda saat ini tampak baik.'
        );
    } else if (allCorrect && isSlow) {
        interpretations.push(
            '⏱️ <strong>Urutan benar, tetapi lambat:</strong> Urutan gerakan Anda sudah benar, hanya agak lambat. Kecepatan bisa dipengaruhi rasa lelah, nyeri atau kaku sendi, usia, dan kondisi kesehatan. Lihat penjelasan riwayat penyakit di bawah.'
        );
    } else {
        interpretations.push(
            '⚠️ <strong>Ada kesalahan urutan:</strong> Masih ada urutan gerakan yang keliru pada tangan kanan atau kiri. Ini belum berarti Anda sakit, karena sebagian kecil orang sehat juga bisa keliru [1]. Sebaiknya hasil ini dibicarakan dengan fisioterapis atau dokter.'
        );
    }

    if (isAsymmetric) {
        interpretations.push(
            '⚖️ <strong>Kanan dan kiri berbeda cukup jauh:</strong> Kecepatan atau ketepatan tangan kanan dan kiri berbeda cukup jauh. Perbedaan seperti ini kadang berkaitan dengan kelemahan atau kekakuan pada satu sisi tubuh. Mohon dibicarakan dengan tenaga kesehatan.'
        );
    }

    document.getElementById('evalLaymanInterpretations').innerHTML = interpretations
        .map(txt => `<p class="leading-relaxed">${txt}</p>`)
        .join('');

    const histContainer = document.getElementById('evalHistoryExplanations');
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
        if (dist(landmarks[tip], wrist) > dist(landmarks[pip], wrist) * 1.08 &&
            dist(landmarks[tip], wrist) > dist(landmarks[mcp], wrist) * 1.25) {
            extended++;
        }
    });

    if (extended <= 1) return 'FIST';

    const palmWidth = dist(landmarks[5], landmarks[17]);
    const handLen = dist(wrist, landmarks[9]) || 0.001;
    const widthRatio = palmWidth / handLen;
    const spread = dist(landmarks[8], landmarks[20]) / handLen;

    return (widthRatio < 0.42 && spread < 0.45) ? 'EDGE' : 'PALM';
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
        if (cameraStream) {
            cameraStream.getTracks().forEach(t => t.stop());
        }

        // Gunakan constraint video fleksibel agar berjalan di webcam laptop maupun kamera HP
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
                minDetectionConfidence: 0.65,
                minTrackingConfidence: 0.6
            });
            handsDetector.onResults(res => onHandResults(res, canvasEl, ctx));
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
    } catch (err) {
        console.error('Error kamera:', err);
        dot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
        txt.textContent = 'Kamera Tidak Tersedia (Cek Izin Browser / Gunakan Simulasi)';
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

window.initCamera = initCamera;
window.toggleMirror = toggleMirror;
window.startExam = startExam;
window.resetExam = resetExam;
window.evaluateBimanualInput = evaluateBimanualInput;
window.updateDurationPreview = updateDurationPreview;
// 가상 지하철 노선 데이터 (역 A, B, C, D)
// 역 간 소요 시간은 일괄 2분(120초)으로 규정
const STATIONS = ['A', 'B', 'C', 'D'];
const STATION_INTERVAL_SEC = 120; // 2분 = 120초

// 가상 미션용 데이터 샘플들
const VOCAB_LIST = [
  {
    word: "Antigravity",
    meaning: "무중력, 중력을 제어하는 힘",
    example: "Developing an antigravity device is a dream of physicists."
  },
  {
    word: "Sociology",
    meaning: "사회학",
    example: "Sociology helps us understand the complex behaviors of human society."
  },
  {
    word: "Persistence",
    meaning: "끈기, 고집, 지속됨",
    example: "With persistence and dedication, you can achieve any goal."
  }
];

const NEWSLETTER_LIST = [
  {
    title: "AI 트렌드: 초거대 AI와 에이전트의 진화",
    body: "최근 인공지능 기술은 생성형 모델을 넘어 자율적으로 의사를 결정하고 행동하는 에이전트(Agentic AI) 형태로 진화하고 있습니다. 일상적인 반복 업무를 대행할 뿐만 아니라 복잡한 코딩 문제 해결, 기획안 작성 등 고도의 전문성을 필요로 하는 분야까지 침투하고 있습니다. 이에 따라 단순 지식 습득보다는 문제를 올바르게 정의하고 AI와 협업하는 능력이 대학교육에서도 화두로 떠오르고 있습니다."
  },
  {
    title: "청년 경제: 스마트한 자산 관리 기초",
    body: "대학생 시절부터 시작하는 재테크는 큰 돈을 모으는 것보다 올바른 소비 습관과 금융 기초 지식을 쌓는 것에 집중해야 합니다. 신용카드 남용을 피하고 체크카드를 활용해 가계부를 작성하는 것, 단기 적금 상품을 통해 저축의 성취감을 느끼는 것이 중요합니다. 더불어 자산 관리를 돕는 핀테크 앱들을 안전하게 활용하여 조기에 금융 지수(FQ)를 높이는 연습을 합시다."
  },
  {
    title: "사회학 렌즈: 현대 대학생의 '갓생' 문화와 피로사회",
    body: "갓생은 신(God)과 인생(生)의 합성어로, 부지런하고 생산적인 삶을 실천하는 라이프스타일입니다. 이 문화는 자기 효능감을 높이고 불안을 해소하려는 긍정적인 목적을 띠지만, 한편으로는 무한 경쟁 구도 속에서 항상 무언가를 생산해내야 한다는 압박감(피로사회)을 심화시키기도 합니다. 대중교통 통학시간조차 쪼개어 미션을 행하는 우리들의 모습 속에서 건강한 균형은 무엇인지 고민할 시점입니다."
  }
];

// 전역 상태 관리 변수들
let currentTimerId = null;
let currentAlarmIntervalId = null;
let audioContext = null;

let isMissionActive = false;
let journeyDuration = 0;       // 총 여정 소요시간 (초 단위)
let totalSecondsLeft = 0;      // 남은 시간 (초 단위)
let elapsedSeconds = 0;        // 실제 집중 시간 (초 단위)
let alarmTriggerSeconds = 0;   // 하차 알림이 울려야 할 시간 기준 (도착 전 N초)

let selectedStartStation = 'A';
let selectedEndStation = 'D';
let selectedCategory = 'vocab'; // 'vocab' | 'newsletter' | 'reading'

// 미션 진행 세부 인덱스
let currentVocabIndex = 0;
let currentNewsIndex = 0;

// 대시보드 캘린더 관련
let calendarCurrentDate = new Date(); // 현재 캘린더 표시 기준 날짜

// DOM 요소 참조
const dom = {
  // 내비게이션 및 탭
  navTabs: document.querySelectorAll('.nav-tab'),
  tabContents: document.querySelectorAll('.tab-content'),
  appNav: document.querySelector('.app-nav'),
  
  // 미션 설정 탭
  selectStart: document.getElementById('select-start'),
  selectEnd: document.getElementById('select-end'),
  pathPreviewText: document.getElementById('path-preview-text'),
  alarmTimingRadios: document.getElementsByName('alarm-timing'),
  missionOptions: document.querySelectorAll('.mission-option'),
  btnStartMission: document.getElementById('btn-start-mission'),
  
  // 미션 수행 탭
  journeyStatusText: document.getElementById('journey-status-text'),
  timerDisplay: document.getElementById('timer-display'),
  timerProgress: document.getElementById('timer-progress'),
  btnCancelMission: document.getElementById('btn-cancel-mission'),
  btnCompleteMission: document.getElementById('btn-complete-mission'),
  
  // 미션별 컨텐츠 컨테이너
  missionVocabContainer: document.getElementById('mission-vocab-container'),
  missionNewsletterContainer: document.getElementById('mission-newsletter-container'),
  missionReadingContainer: document.getElementById('mission-reading-container'),
  workplaceMissionTitle: document.getElementById('workplace-mission-title'),
  
  // 영어 단어 UI
  flashcard: document.getElementById('flashcard'),
  vocabWord: document.getElementById('vocab-word'),
  vocabMeaning: document.getElementById('vocab-meaning'),
  vocabExample: document.getElementById('vocab-example'),
  btnVocabPrev: document.getElementById('btn-vocab-prev'),
  btnVocabNext: document.getElementById('btn-vocab-next'),
  vocabProgress: document.getElementById('vocab-progress'),
  
  // 뉴스레터 UI
  newsletterTitle: document.getElementById('newsletter-title'),
  newsletterText: document.getElementById('newsletter-text'),
  btnNewsPrev: document.getElementById('btn-news-prev'),
  btnNewsNext: document.getElementById('btn-news-next'),
  newsIndicator: document.getElementById('news-indicator'),
  
  // 자유 독서 UI
  inputBookTitle: document.getElementById('input-book-title'),
  inputBookPage: document.getElementById('input-book-page'),
  inputBookEndPage: document.getElementById('input-book-end-page'),
  textareaReadingMemo: document.getElementById('textarea-reading-memo'),
  
  // 대시보드 탭
  statsCurrentMonth: document.getElementById('stats-current-month'),
  statsTotalTime: document.getElementById('stats-total-time'),
  statsTotalCount: document.getElementById('stats-total-count'),
  statsBarFill: document.getElementById('stats-bar-fill'),
  graphPercentText: document.getElementById('graph-percent-text'),
  calendarMonthYear: document.getElementById('calendar-month-year'),
  calendarDays: document.getElementById('calendar-days'),
  btnCalPrev: document.getElementById('btn-cal-prev'),
  btnCalNext: document.getElementById('btn-cal-next'),
  historyContainer: document.getElementById('history-container'),
  
  // 설정 모달
  btnSettings: document.getElementById('btn-settings'),
  settingsModal: document.getElementById('settings-modal'),
  btnSettingsClose: document.getElementById('btn-settings-close'),
  btnSettingsSave: document.getElementById('btn-settings-save'),
  inputApiKey: document.getElementById('input-api-key'),
  apiKeyStatusText: document.getElementById('api-key-status-text'),
  
  // 알림 모달
  alarmModal: document.getElementById('alarm-modal'),
  alarmModalText: document.getElementById('alarm-modal-text'),
  btnAlarmConfirm: document.getElementById('btn-alarm-confirm')
};

// ----------------------------------------------------
// [초기화 및 이벤트 등록]
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initApp();
  registerEvents();
});

// 앱 초기 세팅
function initApp() {
  updatePathPreview();
  loadApiKey();
  loadDashboardData();
  renderCalendar();
  
  // 가상 보캡 및 뉴스레터 초기값 채우기
  showVocabCard();
  showNewsletter();
}

// 이벤트 핸들러 등록
function registerEvents() {
  // 1. 하단 탭 전환 이벤트
  dom.navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // 미션 수행 중에는 클릭 방지 (Focus Mode는 CSS pointer-events로 1차 차단하고, JS로 2차 검증)
      if (isMissionActive) return;
      
      const targetTab = tab.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });

  // 2. 경로 설정 변경 이벤트
  dom.selectStart.addEventListener('change', (e) => {
    selectedStartStation = e.target.value;
    updatePathPreview();
  });
  dom.selectEnd.addEventListener('change', (e) => {
    selectedEndStation = e.target.value;
    updatePathPreview();
  });

  // 3. 미션 카테고리 선택 이벤트
  dom.missionOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      dom.missionOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      selectedCategory = opt.getAttribute('data-category');
    });
  });

  // 4. 미션 시작하기 버튼
  dom.btnStartMission.addEventListener('click', startMissionFlow);

  // 5. 미션 중단 및 완료 버튼
  dom.btnCancelMission.addEventListener('click', cancelMissionFlow);
  dom.btnCompleteMission.addEventListener('click', () => finishMissionFlow(true));

  // 6. 단어장 카드 클릭 시 플립 애니메이션
  dom.flashcard.addEventListener('click', () => {
    dom.flashcard.classList.toggle('flipped');
  });

  // 단어 이전/다음 제어
  dom.btnVocabPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    currentVocabIndex = (currentVocabIndex - 1 + VOCAB_LIST.length) % VOCAB_LIST.length;
    showVocabCard();
  });
  dom.btnVocabNext.addEventListener('click', (e) => {
    e.stopPropagation();
    currentVocabIndex = (currentVocabIndex + 1) % VOCAB_LIST.length;
    showVocabCard();
  });

  // 뉴스레터 이전/다음 제어
  dom.btnNewsPrev.addEventListener('click', () => {
    currentNewsIndex = (currentNewsIndex - 1 + NEWSLETTER_LIST.length) % NEWSLETTER_LIST.length;
    showNewsletter();
  });
  dom.btnNewsNext.addEventListener('click', () => {
    currentNewsIndex = (currentNewsIndex + 1) % NEWSLETTER_LIST.length;
    showNewsletter();
  });

  // 7. 대시보드 캘린더 이전/다음 이동
  dom.btnCalPrev.addEventListener('click', () => {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() - 1);
    renderCalendar();
  });
  dom.btnCalNext.addEventListener('click', () => {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + 1);
    renderCalendar();
  });

  // 8. 설정 모달 제어
  dom.btnSettings.addEventListener('click', () => {
    dom.settingsModal.classList.add('active');
  });
  dom.btnSettingsClose.addEventListener('click', () => {
    dom.settingsModal.classList.remove('active');
  });
  dom.btnSettingsSave.addEventListener('click', saveApiKey);

  // 9. 하차 경고 확인 버튼
  dom.btnAlarmConfirm.addEventListener('click', () => {
    stopAlarmSound();
    dom.alarmModal.classList.remove('active');
    finishMissionFlow(true); // 알림 확인 시 정상 완료 처리
  });
}

// ----------------------------------------------------
// [경로 및 소요 시간 계산 로직]
// ----------------------------------------------------
function getJourneyTimeSeconds() {
  const startIndex = STATIONS.indexOf(selectedStartStation);
  const endIndex = STATIONS.indexOf(selectedEndStation);
  if (startIndex === -1 || endIndex === -1) return 0;
  return Math.abs(endIndex - startIndex) * STATION_INTERVAL_SEC;
}

function updatePathPreview() {
  const seconds = getJourneyTimeSeconds();
  const minutes = Math.floor(seconds / 60);
  
  if (selectedStartStation === selectedEndStation) {
    dom.pathPreviewText.textContent = "⚠️ 출발역과 목적지역이 동일합니다. 다른 역을 지정해 주세요.";
    dom.pathPreviewText.style.color = "#ef4444";
    dom.btnStartMission.disabled = true;
    dom.btnStartMission.style.opacity = "0.5";
  } else {
    dom.pathPreviewText.textContent = `경로: 역${selectedStartStation} → 역${selectedEndStation} (총 소요 시간: 약 ${minutes}분)`;
    dom.pathPreviewText.style.color = "#c084fc";
    dom.btnStartMission.disabled = false;
    dom.btnStartMission.style.opacity = "1";
  }
}

// ----------------------------------------------------
// [SPA 탭 네비게이션 제어]
// ----------------------------------------------------
function switchTab(tabId) {
  // 탭 헤더 활성화 상태 제어
  dom.navTabs.forEach(t => {
    if (t.getAttribute('data-tab') === tabId) {
      t.classList.add('active');
    } else {
      t.classList.remove('active');
    }
  });

  // 탭 본문 보이기/숨기기
  dom.tabContents.forEach(c => {
    if (c.getAttribute('id') === tabId) {
      c.classList.add('active');
    } else {
      c.classList.remove('active');
    }
  });

  // 특정 탭 이동 시 보정 작업
  if (tabId === 'tab-dashboard') {
    loadDashboardData();
    renderCalendar();
  }
}

// ----------------------------------------------------
// [미션 시작, 중단, 완료 워크플로우]
// ----------------------------------------------------
function startMissionFlow() {
  const seconds = getJourneyTimeSeconds();
  if (seconds === 0) {
    alert("올바른 노선 경로를 지정해 주세요.");
    return;
  }

  // 1. 미션 활성화 상태 설정 및 소요 시간 계산
  isMissionActive = true;
  journeyDuration = seconds;
  totalSecondsLeft = seconds;
  elapsedSeconds = 0;

  // 2. 알림 설정 수치 캡처 (선택값: 도착 시(0), 1정거장 전(1), 2정거장 전(2))
  let selectedAlarmTimingVal = 0;
  for (const radio of dom.alarmTimingRadios) {
    if (radio.checked) {
      selectedAlarmTimingVal = parseInt(radio.value, 10);
      break;
    }
  }
  // 알림 시간 설정 (예: 1정거장 전 = 목적지 기준 120초(2분) 전)
  alarmTriggerSeconds = selectedAlarmTimingVal * STATION_INTERVAL_SEC;

  // 알림 지점이 총 시간보다 길면 조율
  if (alarmTriggerSeconds >= journeyDuration) {
    alarmTriggerSeconds = 0; // 도착 시 정각 알림으로 임시 후퇴
  }

  // 3. 미션 컨텐츠 카테고리 결정 및 UI 변경
  setupMissionWorkplace();

  // 4. Focus Mode 기동 (하단 네비게이션 클릭 불가능화)
  dom.appNav.classList.add('disabled');

  // 5. 미션 수행 탭으로 강제 강제이동 및 정보 갱신
  switchTab('tab-execute');
  updateTimerUI();

  // 6. 1초 간격 카운트다운 타이머 기동
  if (currentTimerId) clearInterval(currentTimerId);
  currentTimerId = setInterval(runTimerTick, 1000);
}

// 매 초마다 돌아가는 타이머 루프
function runTimerTick() {
  if (!isMissionActive) return;

  totalSecondsLeft--;
  elapsedSeconds++;

  updateTimerUI();

  // 알림 발생 조건 체크 (설정된 전 정거장 시간에 도달했고, 아직 타이머가 유효할 때)
  if (totalSecondsLeft === alarmTriggerSeconds) {
    triggerAlightAlarm();
  }

  // 여정 종료 시
  if (totalSecondsLeft <= 0) {
    clearInterval(currentTimerId);
    triggerAlightAlarm("목적지에 완전히 도착했습니다!");
  }
}

// 타이머 숫자 및 프로그레스 바 UI 렌더링
function updateTimerUI() {
  const m = Math.floor(totalSecondsLeft / 60);
  const s = totalSecondsLeft % 60;
  dom.timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  
  // 프로그레스 바 비율 채우기
  const percent = (totalSecondsLeft / journeyDuration) * 100;
  dom.timerProgress.style.width = `${Math.max(0, percent)}%`;
  
  dom.journeyStatusText.textContent = `역${selectedStartStation} → 역${selectedEndStation} (하차 알림: ${alarmTriggerSeconds === 0 ? '도착 정각' : alarmTriggerSeconds/60 + '분 전'})`;
}

// 미션 취소(중단) 처리
function cancelMissionFlow() {
  if (!confirm("미션을 중단하시겠습니까? 현재까지의 집중 기록은 저장되지 않습니다.")) return;
  
  terminateActiveMission();
  switchTab('tab-setup');
}

// 미션 완료 처리 (정상 하차 혹은 완료 버튼)
function finishMissionFlow(isManual = false) {
  if (isManual && isMissionActive) {
    const confirmFinish = confirm("미션을 여기서 마무리하고 기록을 남기시겠습니까?");
    if (!confirmFinish) return;
  }

  // 1. LocalStorage 저장
  saveFocusRecord();

  // 2. 미션 상태 정리 및 내비게이션 복구
  terminateActiveMission();

  // 3. 대시보드로 이동하여 기록 확인 유도
  switchTab('tab-dashboard');
}

// 미션 상태 완전 종료 처리
function terminateActiveMission() {
  isMissionActive = false;
  if (currentTimerId) {
    clearInterval(currentTimerId);
    currentTimerId = null;
  }
  stopAlarmSound();
  dom.alarmModal.classList.remove('active');
  
  // Focus Mode 해제
  dom.appNav.classList.remove('disabled');
  
  // 자유독서 폼 등 임시 초기화
  dom.inputBookTitle.value = '';
  dom.inputBookPage.value = '';
  dom.inputBookEndPage.value = '';
  dom.textareaReadingMemo.value = '';
}

// ----------------------------------------------------
// [하차 경고 오디오 및 모달 제어]
// ----------------------------------------------------
function triggerAlightAlarm(customMsg) {
  // 모달 텍스트 세팅
  const msg = customMsg || `목적지역인 역${selectedEndStation} ${alarmTriggerSeconds === 0 ? '도착지' : '1정거장 전'}에 가까워졌습니다!<br>하차를 준비하세요.`;
  dom.alarmModalText.innerHTML = msg;
  dom.alarmModal.classList.add('active');
  
  // Web Audio 비프음 발생
  startAlarmSound();
}

function startAlarmSound() {
  stopAlarmSound(); // 혹시 중복 기동 방지
  
  // 1.5초 간격으로 이중 비프 발생
  currentAlarmIntervalId = setInterval(playBeepSound, 1500);
}

function stopAlarmSound() {
  if (currentAlarmIntervalId) {
    clearInterval(currentAlarmIntervalId);
    currentAlarmIntervalId = null;
  }
}

// Web Audio API를 활용한 순수 사인파 비프 멜로디 생성
function playBeepSound() {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // 브라우저 자동 재생 정책 해제 대응
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const playTone = (freq, duration, delay) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      
      osc.connect(gain);
      gain.connect(audioContext.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioContext.currentTime + delay);
      
      // 소리가 딱딱 끊어지지 않도록 부드럽게 볼륨 페이드
      gain.gain.setValueAtTime(0, audioContext.currentTime + delay);
      gain.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + delay + 0.05);
      gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + delay + duration);
      
      osc.start(audioContext.currentTime + delay);
      osc.stop(audioContext.currentTime + delay + duration);
    };

    // 삐-비빅 멜로디 연출 (880Hz -> 1046Hz)
    playTone(880, 0.25, 0);
    playTone(1046, 0.3, 0.12);

  } catch (error) {
    console.error("Audio API 알림음 재생 실패:", error);
  }
}

// ----------------------------------------------------
// [미션 컨텐츠 업데이트 및 UI 조작]
// ----------------------------------------------------
function setupMissionWorkplace() {
  // 모든 서브 콘텐츠 숨기기
  dom.missionVocabContainer.classList.remove('active');
  dom.missionNewsletterContainer.classList.remove('active');
  dom.missionReadingContainer.classList.remove('active');

  if (selectedCategory === 'vocab') {
    dom.workplaceMissionTitle.textContent = "미션 🔤 영어 단어 외우기";
    dom.missionVocabContainer.classList.add('active');
    currentVocabIndex = 0;
    showVocabCard();
  } else if (selectedCategory === 'newsletter') {
    dom.workplaceMissionTitle.textContent = "미션 📰 시사 뉴스레터 읽기";
    dom.missionNewsletterContainer.classList.add('active');
    currentNewsIndex = 0;
    showNewsletter();
  } else if (selectedCategory === 'reading') {
    dom.workplaceMissionTitle.textContent = "미션 📚 자유 독서 & 메모 기록";
    dom.missionReadingContainer.classList.add('active');
  }
}

// 플래시카드 단어 데이터 바인딩
function showVocabCard() {
  const data = VOCAB_LIST[currentVocabIndex];
  dom.vocabWord.textContent = data.word;
  dom.vocabMeaning.textContent = data.meaning;
  dom.vocabExample.textContent = data.example;
  
  // 뒤집혀진 상태가 있다면 초기화
  dom.flashcard.classList.remove('flipped');
  dom.vocabProgress.textContent = `${currentVocabIndex + 1} / ${VOCAB_LIST.length}`;
}

// 뉴스레터 데이터 바인딩
function showNewsletter() {
  const data = NEWSLETTER_LIST[currentNewsIndex];
  dom.newsletterTitle.textContent = data.title;
  dom.newsletterText.textContent = data.body;
  dom.newsletterText.scrollTop = 0; // 스크롤 맨 위로 초기화
  dom.newsIndicator.textContent = `${currentNewsIndex + 1} / ${NEWSLETTER_LIST.length}`;
}

// ----------------------------------------------------
// [LocalStorage 데이터 저장 및 대시보드 시각화]
// ----------------------------------------------------
const STORAGE_KEY = 'subway_focus_records';
const API_KEY_STORAGE = 'subway_google_api_key';

function getRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveFocusRecord() {
  const records = getRecords();
  
  // 날짜 구하기 (KST 기준 YYYY-MM-DD)
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const date = String(now.getDate()).padStart(2, '0');
  const formattedDate = `${year}-${month}-${date}`;

  let missionLabel = "영어 단어 암기";
  if (selectedCategory === 'newsletter') missionLabel = "뉴스레터 읽기";
  else if (selectedCategory === 'reading') {
    const titleVal = dom.inputBookTitle.value.trim();
    missionLabel = titleVal ? `자유 독서 (${titleVal})` : "자유 독서";
  }

  // 집중 시간 캡처
  const timeSec = elapsedSeconds;

  records.push({
    date: formattedDate,
    mission: missionLabel,
    time: timeSec
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 대시보드 집중 통계 연산 및 막대그래프 반영
function loadDashboardData() {
  const records = getRecords();
  
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11
  
  dom.statsCurrentMonth.textContent = `${currentYear}년 ${currentMonth + 1}월`;

  // 이번 달 기록 필터링
  const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
  const thisMonthRecords = records.filter(r => r.date.startsWith(monthPrefix));

  // 총 시간 합산
  const totalSeconds = thisMonthRecords.reduce((sum, r) => sum + r.time, 0);
  const totalMinutesFloat = totalSeconds / 60;
  
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  dom.statsTotalTime.textContent = `${m}분 ${s}초`;
  dom.statsTotalCount.textContent = `${thisMonthRecords.length}회`;

  // 목표 대비 막대 그래프 (기준: 100분 = 6000초)
  const targetMinutes = 100;
  const percent = Math.min(100, Math.round((totalMinutesFloat / targetMinutes) * 100));
  dom.statsBarFill.style.width = `${percent}%`;
  dom.graphPercentText.textContent = `${percent}%`;

  // 최근 집중 기록 목록 업데이트 (최근 5건)
  const sortedRecords = [...records].reverse().slice(0, 5);
  dom.historyContainer.innerHTML = '';
  
  if (sortedRecords.length === 0) {
    dom.historyContainer.innerHTML = '<div class="no-history">아직 완료한 미션 기록이 없습니다.</div>';
  } else {
    sortedRecords.forEach(r => {
      const item = document.createElement('div');
      item.className = 'history-item';
      
      const mm = Math.floor(r.time / 60);
      const ss = r.time % 60;
      const displayDuration = mm > 0 ? `${mm}분 ${ss}초` : `${ss}초`;
      
      item.innerHTML = `
        <div class="history-info">
          <span>${r.mission}</span>
          <span class="history-meta">${r.date}</span>
        </div>
        <span class="history-time">+${displayDuration}</span>
      `;
      dom.historyContainer.appendChild(item);
    });
  }
}

// ----------------------------------------------------
// [달력 그리기 로직 (미니 캘린더)]
// ----------------------------------------------------
function renderCalendar() {
  const records = getRecords();
  const year = calendarCurrentDate.getFullYear();
  const month = calendarCurrentDate.getMonth();

  dom.calendarMonthYear.textContent = `${year}년 ${month + 1}월`;
  dom.calendarDays.innerHTML = '';

  // 1일의 요일 구하기
  const firstDay = new Date(year, month, 1).getDay();
  // 한 달 총 일수
  const totalDays = new Date(year, month + 1, 0).getDate();

  // 빈 칸 채우기 (첫 주 시작 전)
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'calendar-day empty';
    dom.calendarDays.appendChild(emptyCell);
  }

  // 오늘 날짜 대조용
  const today = new Date();
  const isCurrentYearMonth = (today.getFullYear() === year && today.getMonth() === month);

  // 날짜 하나씩 채우며 스탬프 여부 파악
  for (let day = 1; day <= totalDays; day++) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day';
    dayCell.textContent = day;

    // 해당 날짜 날짜 포맷 (YYYY-MM-DD)
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // 당일에 완료한 기록이 있는지 확인
    const hasMissionCompleted = records.some(r => r.date === formattedDate);

    if (hasMissionCompleted) {
      dayCell.classList.add('has-stamp');
      const stamp = document.createElement('span');
      stamp.className = 'day-stamp';
      stamp.textContent = '🚊';
      dayCell.appendChild(stamp);
    }

    // 오늘인 경우 테두리 표시
    if (isCurrentYearMonth && today.getDate() === day) {
      dayCell.classList.add('today');
    }

    dom.calendarDays.appendChild(dayCell);
  }
}

// ----------------------------------------------------
// [구글 API 키 관리 로직]
// ----------------------------------------------------
function loadApiKey() {
  const storedKey = localStorage.getItem(API_KEY_STORAGE);
  if (storedKey) {
    dom.inputApiKey.value = storedKey;
    dom.apiKeyStatusText.textContent = "✓ 구글 API 키가 등록되어 있습니다.";
    dom.apiKeyStatusText.style.color = "#10b981";
  } else {
    dom.inputApiKey.value = '';
    dom.apiKeyStatusText.textContent = "구글 API 키가 등록되지 않았습니다.";
    dom.apiKeyStatusText.style.color = "#6b7280";
  }
}

function saveApiKey() {
  const key = dom.inputApiKey.value.trim();
  if (key) {
    localStorage.setItem(API_KEY_STORAGE, key);
    dom.apiKeyStatusText.textContent = "✓ 성공적으로 저장되었습니다.";
    dom.apiKeyStatusText.style.color = "#10b981";
    setTimeout(() => {
      dom.settingsModal.classList.remove('active');
      loadApiKey();
    }, 800);
  } else {
    localStorage.removeItem(API_KEY_STORAGE);
    dom.apiKeyStatusText.textContent = "키가 비어 있어 등록 취소되었습니다.";
    dom.apiKeyStatusText.style.color = "#6b7280";
    setTimeout(() => {
      dom.settingsModal.classList.remove('active');
      loadApiKey();
    }, 800);
  }
}

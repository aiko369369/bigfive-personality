(function () {
  'use strict';

  const { TRAITS, TRAIT_ORDER, LIKERT_OPTIONS } = window.BigFiveData;
  const { GROUP_META, MBTI_TYPES, MBTI_ORDER } = window.BigFiveMbti;
  const {
    getQuestionsForMode,
    scoreAssessment,
    buildMbtiReference,
    formatResultText,
    formatShareSnippet
  } = window.BigFiveScoring;

  const STORAGE_KEYS = {
    DRAFT: 'bigfive_draft_v1',
    HISTORY: 'bigfive_history_v1',
    AUTO_ADVANCE: 'bigfive_auto_advance_v1'
  };

  const state = {
    view: 'intro',
    mode: 'full',
    questions: [],
    currentIndex: 0,
    answers: {},
    currentResult: null,
    compareResultId: ''
  };

  let autoAdvanceTimer = null;
  let toastTimer = null;

  const dom = {};

  function cacheDom() {
    dom.brandHomeBtn = document.getElementById('brandHomeBtn');
    dom.openMbtiDirectoryBtn = document.getElementById('openMbtiDirectoryBtn');
    dom.openHistoryBtn = document.getElementById('openHistoryBtn');
    dom.historyCountBadge = document.getElementById('historyCountBadge');

    // Views
    dom.introView = document.getElementById('introView');
    dom.assessmentView = document.getElementById('assessmentView');
    dom.resultsView = document.getElementById('resultsView');

    // Intro
    dom.resumeBanner = document.getElementById('resumeBanner');
    dom.resumeBannerDesc = document.getElementById('resumeBannerDesc');
    dom.resumeBtn = document.getElementById('resumeBtn');
    dom.discardDraftBtn = document.getElementById('discardDraftBtn');
    dom.introTraitsGrid = document.getElementById('introTraitsGrid');
    dom.introOpenMbtiBtn = document.getElementById('introOpenMbtiBtn');
    dom.startBtns = document.querySelectorAll('.start-btn');

    // Assessment
    dom.assessmentModeBadge = document.getElementById('assessmentModeBadge');
    dom.currentQuestionNum = document.getElementById('currentQuestionNum');
    dom.totalQuestionsNum = document.getElementById('totalQuestionsNum');
    dom.autoAdvanceToggle = document.getElementById('autoAdvanceToggle');
    dom.exitAssessmentBtn = document.getElementById('exitAssessmentBtn');
    dom.progressBarFill = document.getElementById('progressBarFill');
    dom.progressPercentText = document.getElementById('progressPercentText');
    dom.milestoneNote = document.getElementById('milestoneNote');
    dom.questionIdLabel = document.getElementById('questionIdLabel');
    dom.answeredStatePill = document.getElementById('answeredStatePill');
    dom.questionText = document.getElementById('questionText');
    dom.likertGroup = document.getElementById('likertGroup');
    dom.prevQuestionBtn = document.getElementById('prevQuestionBtn');
    dom.nextQuestionBtn = document.getElementById('nextQuestionBtn');
    dom.finishAssessmentBtn = document.getElementById('finishAssessmentBtn');
    dom.questionDotsGrid = document.getElementById('questionDotsGrid');
    dom.jumpUnansweredBtn = document.getElementById('jumpUnansweredBtn');

    // Results
    dom.resultModePill = document.getElementById('resultModePill');
    dom.resultDatePill = document.getElementById('resultDatePill');
    dom.copyShareBtn = document.getElementById('copyShareBtn');
    dom.copyResultBtn = document.getElementById('copyResultBtn');
    dom.exportJsonBtn = document.getElementById('exportJsonBtn');
    dom.printResultBtn = document.getElementById('printResultBtn');
    dom.retakeBtn = document.getElementById('retakeBtn');
    dom.archetypeTitle = document.getElementById('archetypeTitle');
    dom.archetypeSubtitle = document.getElementById('archetypeSubtitle');
    dom.archetypeSummary = document.getElementById('archetypeSummary');
    dom.compareSelect = document.getElementById('compareSelect');
    dom.radarChartMount = document.getElementById('radarChartMount');
    dom.compareLegendItem = document.getElementById('compareLegendItem');
    dom.compareLegendLabel = document.getElementById('compareLegendLabel');
    dom.scoreBarsList = document.getElementById('scoreBarsList');
    dom.mbtiGroupPill = document.getElementById('mbtiGroupPill');
    dom.mbtiCodeBadge = document.getElementById('mbtiCodeBadge');
    dom.mbtiTypeTitle = document.getElementById('mbtiTypeTitle');
    dom.mbtiCatchphrase = document.getElementById('mbtiCatchphrase');
    dom.mbtiBorderlineNote = document.getElementById('mbtiBorderlineNote');
    dom.mbtiAxesGrid = document.getElementById('mbtiAxesGrid');
    dom.mbtiAruaruList = document.getElementById('mbtiAruaruList');
    dom.mbtiRelationshipText = document.getElementById('mbtiRelationshipText');
    dom.mbtiCareerText = document.getElementById('mbtiCareerText');
    dom.mbtiMatchList = document.getElementById('mbtiMatchList');
    dom.mbtiPitfallText = document.getElementById('mbtiPitfallText');
    dom.openMbtiFromResultBtn = document.getElementById('openMbtiFromResultBtn');
    dom.insightsGrid = document.getElementById('insightsGrid');
    dom.traitDetailCards = document.getElementById('traitDetailCards');

    // Modals & Toast
    dom.mbtiDirectoryModal = document.getElementById('mbtiDirectoryModal');
    dom.mbtiDirectoryGrid = document.getElementById('mbtiDirectoryGrid');
    dom.mbtiDirectoryDetail = document.getElementById('mbtiDirectoryDetail');
    dom.closeMbtiDirectoryBtn = document.getElementById('closeMbtiDirectoryBtn');
    dom.closeMbtiDirectoryFooterBtn = document.getElementById('closeMbtiDirectoryFooterBtn');
    dom.historyModal = document.getElementById('historyModal');
    dom.historyList = document.getElementById('historyList');
    dom.closeHistoryBtn = document.getElementById('closeHistoryBtn');
    dom.closeHistoryFooterBtn = document.getElementById('closeHistoryFooterBtn');
    dom.clearHistoryBtn = document.getElementById('clearHistoryBtn');
    dom.toast = document.getElementById('toast');
  }

  /* ---------- Storage Helpers ---------- */
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }

  function getHistory() {
    const items = readStorage(STORAGE_KEYS.HISTORY, []);
    return Array.isArray(items) ? items : [];
  }

  function saveHistory(items) {
    writeStorage(STORAGE_KEYS.HISTORY, items.slice(0, 25));
    updateHistoryBadge();
  }

  function saveDraft() {
    writeStorage(STORAGE_KEYS.DRAFT, {
      mode: state.mode,
      currentIndex: state.currentIndex,
      answers: state.answers,
      updatedAt: new Date().toISOString()
    });
  }

  function clearDraft() {
    removeStorage(STORAGE_KEYS.DRAFT);
  }

  /* ---------- UI Helpers ---------- */
  function showToast(message) {
    if (toastTimer) clearTimeout(toastTimer);
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  function formatDateJP(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function switchView(viewName) {
    state.view = viewName;
    dom.introView.hidden = viewName !== 'intro';
    dom.assessmentView.hidden = viewName !== 'assessment';
    dom.resultsView.hidden = viewName !== 'results';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateHistoryBadge() {
    const count = getHistory().length;
    dom.historyCountBadge.textContent = String(count);
    dom.historyCountBadge.hidden = count === 0;
  }

  /* ---------- Intro Rendering ---------- */
  function renderIntroTraits() {
    dom.introTraitsGrid.innerHTML = '';
    TRAIT_ORDER.forEach((key) => {
      const t = TRAITS[key];
      const card = document.createElement('article');
      card.className = 'trait-preview-card';

      const head = document.createElement('div');
      head.className = 'trait-preview-head';

      const dot = document.createElement('span');
      dot.className = 'trait-dot';
      dot.style.backgroundColor = t.color;

      const title = document.createElement('h3');
      title.textContent = t.name;

      head.append(dot, title);

      const en = document.createElement('span');
      en.className = 'trait-en';
      en.textContent = t.enName;

      const desc = document.createElement('p');
      desc.textContent = t.tagline;

      card.append(head, en, desc);
      dom.introTraitsGrid.appendChild(card);
    });
  }

  function renderResumeBanner() {
    const draft = readStorage(STORAGE_KEYS.DRAFT, null);
    if (!draft || !draft.answers || Object.keys(draft.answers).length === 0) {
      dom.resumeBanner.hidden = true;
      return;
    }
    const questions = getQuestionsForMode(draft.mode);
    const answeredCount = questions.filter((q) => draft.answers[q.id]).length;
    if (answeredCount === 0 || answeredCount >= questions.length) {
      dom.resumeBanner.hidden = true;
      return;
    }

    const modeLabel = draft.mode === 'quick' ? 'クイック診断（20問）' : '本格診断（50問）';
    dom.resumeBannerDesc.textContent = `${modeLabel}の途中データがあります（${answeredCount} / ${questions.length} 問回答済み）。`;
    dom.resumeBanner.hidden = false;
  }

  /* ---------- Assessment Flow ---------- */
  function startAssessment(mode, restoredDraft) {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }

    state.mode = mode === 'quick' ? 'quick' : 'full';
    state.questions = getQuestionsForMode(state.mode);
    state.answers = restoredDraft ? { ...restoredDraft.answers } : {};
    state.currentIndex = restoredDraft
      ? Math.min(Math.max(0, restoredDraft.currentIndex || 0), state.questions.length - 1)
      : 0;

    dom.assessmentModeBadge.textContent =
      state.mode === 'quick' ? 'クイック診断（20問）' : '本格診断（50問）';
    dom.totalQuestionsNum.textContent = String(state.questions.length);

    buildQuestionDots();
    renderCurrentQuestion();
    switchView('assessment');
  }

  function buildQuestionDots() {
    dom.questionDotsGrid.innerHTML = '';
    state.questions.forEach((q, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dot-btn';
      btn.textContent = String(idx + 1);
      btn.setAttribute('aria-label', `質問 ${idx + 1} へ移動`);
      btn.addEventListener('click', () => {
        if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
        state.currentIndex = idx;
        renderCurrentQuestion();
      });
      dom.questionDotsGrid.appendChild(btn);
    });
  }

  function getAnsweredCount() {
    return state.questions.reduce((acc, q) => (state.answers[q.id] ? acc + 1 : acc), 0);
  }

  function findFirstUnansweredIndex() {
    return state.questions.findIndex((q) => !state.answers[q.id]);
  }

  function renderCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    const total = state.questions.length;
    const answeredCount = getAnsweredCount();
    const percent = Math.round((answeredCount / total) * 100);
    const selectedValue = state.answers[q.id];

    dom.currentQuestionNum.textContent = String(state.currentIndex + 1);
    dom.questionIdLabel.textContent = `Q${String(state.currentIndex + 1).padStart(2, '0')}`;
    dom.answeredStatePill.hidden = !selectedValue;
    dom.questionText.textContent = q.text;

    dom.progressBarFill.style.width = `${percent}%`;
    dom.progressPercentText.textContent = `${percent}% 完了（${answeredCount} / ${total}問）`;

    if (percent === 100) {
      dom.milestoneNote.textContent = 'すべての質問に回答しました！結果を確認できます';
    } else if (percent >= 75) {
      dom.milestoneNote.textContent = 'あと少しで完了です';
    } else if (percent >= 50) {
      dom.milestoneNote.textContent = '折り返し地点を過ぎました';
    } else {
      dom.milestoneNote.textContent = '直感でテンポよくお答えください';
    }

    // Render Likert options
    dom.likertGroup.innerHTML = '';
    LIKERT_OPTIONS.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'likert-btn' + (selectedValue === opt.value ? ' is-selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', selectedValue === opt.value ? 'true' : 'false');

      const keyBadge = document.createElement('span');
      keyBadge.className = 'likert-key';
      keyBadge.textContent = opt.short;

      const label = document.createElement('span');
      label.className = 'likert-label';
      label.textContent = opt.label;

      btn.append(keyBadge, label);
      btn.addEventListener('click', () => handleSelectAnswer(opt.value));
      dom.likertGroup.appendChild(btn);
    });

    // Navigation buttons
    dom.prevQuestionBtn.disabled = state.currentIndex === 0;
    const isLast = state.currentIndex === total - 1;
    const allAnswered = answeredCount === total;
    dom.nextQuestionBtn.hidden = isLast;
    dom.finishAssessmentBtn.hidden = !(isLast || allAnswered);

    // Update jump-to-unanswered button
    const firstUnanswered = findFirstUnansweredIndex();
    dom.jumpUnansweredBtn.hidden = firstUnanswered === -1 || firstUnanswered === state.currentIndex;

    // Update dots
    const dots = dom.questionDotsGrid.children;
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i];
      const item = state.questions[i];
      dot.classList.toggle('is-current', i === state.currentIndex);
      dot.classList.toggle('is-answered', Boolean(state.answers[item.id]));
    }
  }

  function handleSelectAnswer(value) {
    const q = state.questions[state.currentIndex];
    state.answers[q.id] = value;
    saveDraft();
    renderCurrentQuestion();

    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }

    const isLast = state.currentIndex === state.questions.length - 1;
    if (dom.autoAdvanceToggle.checked && !isLast) {
      autoAdvanceTimer = setTimeout(() => {
        autoAdvanceTimer = null;
        if (state.view === 'assessment' && state.currentIndex < state.questions.length - 1) {
          state.currentIndex += 1;
          renderCurrentQuestion();
        }
      }, 190);
    }
  }

  function completeAssessment() {
    const firstUnanswered = findFirstUnansweredIndex();
    if (firstUnanswered !== -1) {
      state.currentIndex = firstUnanswered;
      renderCurrentQuestion();
      showToast(`未回答の質問（Q${firstUnanswered + 1}）へ移動しました`);
      return;
    }

    const scored = scoreAssessment(state.answers, state.mode);
    const record = {
      id: 'bf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
      ...scored
    };

    const history = getHistory();
    history.unshift(record);
    saveHistory(history);
    clearDraft();
    renderResumeBanner();

    state.currentResult = record;
    state.compareResultId = '';
    renderResultsView();
    switchView('results');
  }

  /* ---------- Results Rendering & SVG Radar Chart ---------- */
  function renderResultsView() {
    const res = state.currentResult;
    if (!res) return;

    dom.resultModePill.textContent =
      res.mode === 'quick' ? 'クイック診断（20問）' : '本格診断（50問）';
    dom.resultDatePill.textContent = formatDateJP(res.createdAt);

    dom.archetypeTitle.textContent = res.profile.archetypeTitle;
    dom.archetypeSubtitle.textContent = res.profile.archetypeSubtitle;
    dom.archetypeSummary.textContent = res.profile.summary;

    populateCompareDropdown();
    renderRadarChart();
    renderScoreBars();
    renderMbtiReferenceSection();
    renderInsights();
    renderTraitDetailCards();
  }

  function createMatchItemNode(match, onSelectCode) {
    const row = document.createElement('div');
    row.className = 'mbti-match-item';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mbti-match-btn';
    btn.textContent = match.code;
    btn.setAttribute('aria-label', `${match.code} の詳細を図鑑で見る`);
    btn.addEventListener('click', () => onSelectCode(match.code));

    const span = document.createElement('span');
    span.textContent = match.reason;

    row.append(btn, span);
    return row;
  }

  function renderMbtiReferenceSection() {
    const res = state.currentResult;
    const mbtiRef =
      (res.profile && res.profile.mbtiReference) || buildMbtiReference(res.scores);
    const { typeInfo, groupMeta, fullCode, axes, borderlineLabels } = mbtiRef;

    dom.mbtiGroupPill.textContent = groupMeta.name;
    dom.mbtiGroupPill.style.backgroundColor = groupMeta.soft;
    dom.mbtiGroupPill.style.color = groupMeta.color;

    dom.mbtiCodeBadge.textContent = fullCode;
    dom.mbtiCodeBadge.style.color = groupMeta.color;

    dom.mbtiTypeTitle.textContent = `${typeInfo.title}（${mbtiRef.baseCode} 傾向）`;
    dom.mbtiCatchphrase.textContent = typeInfo.catchphrase;

    if (borderlineLabels.length > 0) {
      dom.mbtiBorderlineNote.textContent = `境界ハイブリッド傾向: ${borderlineLabels.join(' / ')} 軸が45〜55点付近のため、場面や気分によって両側の特徴を使い分けやすいタイプです（過去の16タイプ診断がブレやすかった理由もここにあります）。`;
      dom.mbtiBorderlineNote.hidden = false;
    } else {
      dom.mbtiBorderlineNote.hidden = true;
    }

    // 5-axis bars
    dom.mbtiAxesGrid.innerHTML = '';
    axes.forEach((ax) => {
      const card = document.createElement('div');
      card.className = 'mbti-axis-item';

      const head = document.createElement('div');
      head.className = 'mbti-axis-head';
      const title = document.createElement('strong');
      title.textContent = ax.title;
      head.appendChild(title);

      if (ax.isBorderline) {
        const tag = document.createElement('span');
        tag.className = 'mbti-borderline-tag';
        tag.textContent = '境界バランス';
        head.appendChild(tag);
      }

      const labels = document.createElement('div');
      labels.className = 'mbti-axis-labels';

      const leftSpan = document.createElement('span');
      leftSpan.textContent = `${ax.left.label} ${ax.left.score}%`;
      if (ax.winner === ax.left.code) leftSpan.classList.add('is-winner');

      const rightSpan = document.createElement('span');
      rightSpan.textContent = `${ax.right.score}% ${ax.right.label}`;
      if (ax.winner === ax.right.code) rightSpan.classList.add('is-winner');

      labels.append(leftSpan, rightSpan);

      const track = document.createElement('div');
      track.className = 'mbti-axis-track';
      const fill = document.createElement('div');
      fill.className = 'mbti-axis-left-fill';
      fill.style.width = `${ax.left.score}%`;
      track.appendChild(fill);

      const basis = document.createElement('div');
      basis.className = 'mbti-axis-basis';
      basis.textContent = ax.basis;

      card.append(head, labels, track, basis);
      dom.mbtiAxesGrid.appendChild(card);
    });

    // Aruaru & Details
    dom.mbtiAruaruList.innerHTML = '';
    typeInfo.aruaru.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      dom.mbtiAruaruList.appendChild(li);
    });

    dom.mbtiRelationshipText.textContent = typeInfo.relationships;
    dom.mbtiCareerText.textContent = typeInfo.career;
    dom.mbtiPitfallText.textContent = typeInfo.pitfall;

    dom.mbtiMatchList.innerHTML = '';
    typeInfo.goodMatch.forEach((m) => {
      dom.mbtiMatchList.appendChild(createMatchItemNode(m, openMbtiDirectoryModal));
    });
  }

  /* ---------- 16-Type Directory Modal ---------- */
  function openMbtiDirectoryModal(initialCode) {
    const fallbackCode =
      state.currentResult &&
      ((state.currentResult.profile && state.currentResult.profile.mbtiReference) ||
        buildMbtiReference(state.currentResult.scores)).baseCode;
    const targetCode = MBTI_TYPES[initialCode] ? initialCode : fallbackCode || 'ENFP';
    renderMbtiDirectoryModal(targetCode);
    dom.mbtiDirectoryModal.hidden = false;
  }

  function closeMbtiDirectoryModal() {
    dom.mbtiDirectoryModal.hidden = true;
  }

  function renderMbtiDirectoryModal(selectedCode) {
    dom.mbtiDirectoryGrid.innerHTML = '';
    MBTI_ORDER.forEach((code) => {
      const t = MBTI_TYPES[code];
      const gm = GROUP_META[t.group];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mbti-dir-btn' + (code === selectedCode ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', code === selectedCode ? 'true' : 'false');

      const codeEl = document.createElement('strong');
      codeEl.textContent = t.code;
      codeEl.style.color = gm.color;

      const titleEl = document.createElement('span');
      titleEl.textContent = t.title;

      btn.append(codeEl, titleEl);
      btn.addEventListener('click', () => renderMbtiDirectoryModal(code));
      dom.mbtiDirectoryGrid.appendChild(btn);
    });

    const info = MBTI_TYPES[selectedCode];
    const gm = GROUP_META[info.group];
    const axisDesc = [
      info.code[0] === 'E' ? '外向性: 高め' : '外向性: 低め',
      info.code[1] === 'N' ? '開放性: 高め' : '開放性: 低め',
      info.code[2] === 'F' ? '協調性: 高め' : '協調性: 低め',
      info.code[3] === 'J' ? '誠実性: 高め' : '誠実性: 低め'
    ].join(' / ');

    dom.mbtiDirectoryDetail.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'mbti-dir-detail-head';
    const h3 = document.createElement('h3');
    h3.textContent = `${info.code}｜${info.title}`;
    const pill = document.createElement('span');
    pill.className = 'pill';
    pill.textContent = gm.name;
    pill.style.backgroundColor = gm.soft;
    pill.style.color = gm.color;
    head.append(h3, pill);

    const catchP = document.createElement('p');
    catchP.className = 'mbti-catchphrase';
    catchP.textContent = info.catchphrase;

    const mapNote = document.createElement('div');
    mapNote.className = 'mbti-dir-mapping-note';
    mapNote.textContent = `Big Five 上の傾向目安: ${axisDesc}`;

    const aruaruBox = document.createElement('div');
    aruaruBox.className = 'mbti-subblock';
    const aruaruTitle = document.createElement('h4');
    aruaruTitle.textContent = 'あるある 3選';
    const ul = document.createElement('ul');
    ul.className = 'mbti-list';
    info.aruaru.forEach((txt) => {
      const li = document.createElement('li');
      li.textContent = txt;
      ul.appendChild(li);
    });
    aruaruBox.append(aruaruTitle, ul);

    const twoCol = document.createElement('div');
    twoCol.className = 'mbti-two-col';

    const relBox = document.createElement('div');
    relBox.className = 'mbti-subblock';
    const relH = document.createElement('h4');
    relH.textContent = '恋愛・人間関係の傾向';
    const relP = document.createElement('p');
    relP.textContent = info.relationships;
    relBox.append(relH, relP);

    const carBox = document.createElement('div');
    carBox.className = 'mbti-subblock';
    const carH = document.createElement('h4');
    carH.textContent = '向いている役割・環境';
    const carP = document.createElement('p');
    carP.textContent = info.career;
    carBox.append(carH, carP);

    twoCol.append(relBox, carBox);

    const matchBox = document.createElement('div');
    matchBox.className = 'mbti-subblock';
    const matchH = document.createElement('h4');
    matchH.textContent = '相性・補い合いやすいタイプ';
    const matchList = document.createElement('div');
    matchList.className = 'mbti-match-list';
    info.goodMatch.forEach((m) => {
      matchList.appendChild(createMatchItemNode(m, renderMbtiDirectoryModal));
    });
    matchBox.append(matchH, matchList);

    dom.mbtiDirectoryDetail.append(head, catchP, mapNote, aruaruBox, twoCol, matchBox);
  }

  function populateCompareDropdown() {
    const history = getHistory().filter((item) => item.id !== state.currentResult.id);
    dom.compareSelect.innerHTML = '';

    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = history.length > 0 ? '過去の診断と比較しない' : '比較できる履歴がありません';
    dom.compareSelect.appendChild(defaultOpt);
    dom.compareSelect.disabled = history.length === 0;

    history.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item.id;
      const modeShort = item.mode === 'quick' ? '20問' : '50問';
      opt.textContent = `${formatDateJP(item.createdAt)} (${modeShort}) - ${item.profile.archetypeTitle}`;
      dom.compareSelect.appendChild(opt);
    });

    dom.compareSelect.value = state.compareResultId || '';
  }

  function renderRadarChart() {
    const res = state.currentResult;
    const compareTarget = state.compareResultId
      ? getHistory().find((item) => item.id === state.compareResultId)
      : null;

    if (compareTarget) {
      dom.compareLegendItem.hidden = false;
      dom.compareLegendLabel.textContent = `過去: ${formatDateJP(compareTarget.createdAt)}`;
    } else {
      dom.compareLegendItem.hidden = true;
    }

    const svgNS = 'http://www.w3.org/2000/svg';
    const sizeW = 420;
    const sizeH = 380;
    const cx = 210;
    const cy = 195;
    const maxR = 118;
    const levels = [20, 40, 60, 80, 100];

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${sizeW} ${sizeH}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'ビッグファイブ5特性のレーダーチャート');

    function getPoint(index, percent) {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
      const r = (percent / 100) * maxR;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        angle
      };
    }

    // Concentric pentagon grids
    levels.forEach((lvl) => {
      const poly = document.createElementNS(svgNS, 'polygon');
      const pts = TRAIT_ORDER.map((_, idx) => {
        const p = getPoint(idx, lvl);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');
      poly.setAttribute('points', pts);
      poly.setAttribute('fill', lvl === 100 ? 'rgba(241, 239, 233, 0.45)' : 'none');
      poly.setAttribute('stroke', lvl === 60 ? 'rgba(15, 23, 42, 0.18)' : 'rgba(15, 23, 42, 0.1)');
      poly.setAttribute('stroke-width', '1');
      svg.appendChild(poly);

      // Ring numeric label along top axis
      const labelPt = getPoint(0, lvl);
      const tick = document.createElementNS(svgNS, 'text');
      tick.setAttribute('x', String(labelPt.x + 4));
      tick.setAttribute('y', String(labelPt.y + 3));
      tick.setAttribute('font-size', '9.5');
      tick.setAttribute('fill', '#64748b');
      tick.textContent = String(lvl);
      svg.appendChild(tick);
    });

    // Axis lines & trait labels
    TRAIT_ORDER.forEach((key, idx) => {
      const outer = getPoint(idx, 100);
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', String(cx));
      line.setAttribute('y1', String(cy));
      line.setAttribute('x2', outer.x.toFixed(1));
      line.setAttribute('y2', outer.y.toFixed(1));
      line.setAttribute('stroke', 'rgba(15, 23, 42, 0.12)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);

      const labelPos = getPoint(idx, 126);
      const traitMeta = TRAITS[key];
      const traitScore = res.scores[key].score;

      let anchor = 'middle';
      if (Math.cos(labelPos.angle) > 0.25) anchor = 'start';
      else if (Math.cos(labelPos.angle) < -0.25) anchor = 'end';

      const textGroup = document.createElementNS(svgNS, 'text');
      textGroup.setAttribute('x', labelPos.x.toFixed(1));
      textGroup.setAttribute('y', labelPos.y.toFixed(1));
      textGroup.setAttribute('text-anchor', anchor);
      textGroup.setAttribute('font-size', '12.5');
      textGroup.setAttribute('font-weight', '700');
      textGroup.setAttribute('fill', '#0f172a');

      const tspanName = document.createElementNS(svgNS, 'tspan');
      tspanName.textContent = traitMeta.name;
      textGroup.appendChild(tspanName);

      const tspanScore = document.createElementNS(svgNS, 'tspan');
      tspanScore.setAttribute('x', labelPos.x.toFixed(1));
      tspanScore.setAttribute('dy', '15');
      tspanScore.setAttribute('font-size', '11');
      tspanScore.setAttribute('font-weight', '600');
      tspanScore.setAttribute('fill', traitMeta.color);
      tspanScore.textContent = `${traitScore}点`;
      textGroup.appendChild(tspanScore);

      svg.appendChild(textGroup);
    });

    // Comparison polygon (drawn behind current)
    if (compareTarget) {
      const cmpPts = TRAIT_ORDER.map((key, idx) => {
        const p = getPoint(idx, compareTarget.scores[key].score);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');

      const cmpPoly = document.createElementNS(svgNS, 'polygon');
      cmpPoly.setAttribute('points', cmpPts);
      cmpPoly.setAttribute('fill', 'rgba(234, 88, 12, 0.14)');
      cmpPoly.setAttribute('stroke', '#ea580c');
      cmpPoly.setAttribute('stroke-width', '2');
      cmpPoly.setAttribute('stroke-dasharray', '5 4');
      svg.appendChild(cmpPoly);
    }

    // Current result polygon
    const curPoints = TRAIT_ORDER.map((key, idx) => getPoint(idx, res.scores[key].score));
    const curPoly = document.createElementNS(svgNS, 'polygon');
    curPoly.setAttribute(
      'points',
      curPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    );
    curPoly.setAttribute('fill', 'rgba(79, 70, 229, 0.22)');
    curPoly.setAttribute('stroke', '#4f46e5');
    curPoly.setAttribute('stroke-width', '2.5');
    curPoly.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(curPoly);

    // Vertex dots
    curPoints.forEach((p, idx) => {
      const key = TRAIT_ORDER[idx];
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('cx', p.x.toFixed(1));
      dot.setAttribute('cy', p.y.toFixed(1));
      dot.setAttribute('r', '4.8');
      dot.setAttribute('fill', TRAITS[key].color);
      dot.setAttribute('stroke', '#ffffff');
      dot.setAttribute('stroke-width', '2');
      svg.appendChild(dot);
    });

    dom.radarChartMount.innerHTML = '';
    dom.radarChartMount.appendChild(svg);
  }

  function renderScoreBars() {
    const res = state.currentResult;
    dom.scoreBarsList.innerHTML = '';

    TRAIT_ORDER.forEach((key) => {
      const t = TRAITS[key];
      const s = res.scores[key];

      const item = document.createElement('div');
      item.className = 'score-bar-item';

      const top = document.createElement('div');
      top.className = 'score-bar-top';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'score-bar-title';

      const dot = document.createElement('span');
      dot.className = 'trait-dot';
      dot.style.backgroundColor = t.color;

      const name = document.createElement('span');
      name.textContent = `${t.name} (${key})`;
      titleWrap.append(dot, name);

      const right = document.createElement('div');
      right.className = 'score-bar-right';

      const bandTag = document.createElement('span');
      bandTag.className = 'score-band-tag';
      bandTag.textContent = s.bandInfo.label;

      const scoreNum = document.createElement('span');
      scoreNum.className = 'score-num';
      scoreNum.style.color = t.color;
      scoreNum.textContent = `${s.score}`;

      right.append(bandTag, scoreNum);
      top.append(titleWrap, right);

      const track = document.createElement('div');
      track.className = 'score-track';
      const fill = document.createElement('div');
      fill.className = 'score-fill';
      fill.style.backgroundColor = t.color;
      fill.style.width = '0%';
      track.appendChild(fill);

      // Animate width after insertion
      requestAnimationFrame(() => {
        fill.style.width = `${s.score}%`;
      });

      const tagline = document.createElement('p');
      tagline.className = 'score-bar-tagline';
      tagline.textContent = t.tagline;

      item.append(top, track, tagline);
      dom.scoreBarsList.appendChild(item);
    });
  }

  function renderInsights() {
    const insights = state.currentResult.profile.insights || [];
    dom.insightsGrid.innerHTML = '';
    insights.forEach((ins) => {
      const card = document.createElement('article');
      card.className = 'insight-card';

      const h3 = document.createElement('h3');
      h3.textContent = ins.title;

      const p = document.createElement('p');
      p.textContent = ins.body;

      card.append(h3, p);
      dom.insightsGrid.appendChild(card);
    });
  }

  function renderTraitDetailCards() {
    const res = state.currentResult;
    dom.traitDetailCards.innerHTML = '';

    TRAIT_ORDER.forEach((key) => {
      const t = TRAITS[key];
      const s = res.scores[key];
      const bandInfo = s.bandInfo;

      const card = document.createElement('article');
      card.className = 'trait-detail-card';
      card.style.borderLeftColor = t.color;

      const head = document.createElement('div');
      head.className = 'trait-detail-head';

      const titleBox = document.createElement('div');
      titleBox.className = 'trait-detail-title';
      const h3 = document.createElement('h3');
      h3.textContent = t.name;
      const enSpan = document.createElement('span');
      enSpan.textContent = `${t.enName} · 平均 ${s.mean} / 5.0`;
      titleBox.append(h3, enSpan);

      const scoreBox = document.createElement('div');
      scoreBox.className = 'trait-detail-score';
      const pill = document.createElement('span');
      pill.className = 'pill pill-slate';
      pill.textContent = bandInfo.label;
      const num = document.createElement('strong');
      num.style.color = t.color;
      num.textContent = `${s.score} / 100`;
      scoreBox.append(pill, num);

      head.append(titleBox, scoreBox);

      const summary = document.createElement('p');
      summary.className = 'trait-detail-summary';
      summary.textContent = bandInfo.summary;

      const cols = document.createElement('div');
      cols.className = 'trait-detail-columns';

      // Strengths
      const col1 = document.createElement('div');
      col1.className = 'trait-subbox';
      const h4a = document.createElement('h4');
      h4a.textContent = '主な強み・傾向';
      const ul = document.createElement('ul');
      bandInfo.strengths.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
      });
      col1.append(h4a, ul);

      // Tips
      const col2 = document.createElement('div');
      col2.className = 'trait-subbox';
      const h4b = document.createElement('h4');
      h4b.textContent = '活かし方のヒント';
      const pTips = document.createElement('p');
      pTips.textContent = bandInfo.tips;
      col2.append(h4b, pTips);

      // Work style
      const col3 = document.createElement('div');
      col3.className = 'trait-subbox';
      const h4c = document.createElement('h4');
      h4c.textContent = 'フィットしやすい環境';
      const pWork = document.createElement('p');
      pWork.textContent = bandInfo.workStyle;
      col3.append(h4c, pWork);

      cols.append(col1, col2, col3);
      card.append(head, summary, cols);
      dom.traitDetailCards.appendChild(card);
    });
  }

  /* ---------- History Modal ---------- */
  function openHistoryModal() {
    renderHistoryList();
    dom.historyModal.hidden = false;
  }

  function closeHistoryModal() {
    dom.historyModal.hidden = true;
  }

  function renderHistoryList() {
    const history = getHistory();
    dom.historyList.innerHTML = '';
    dom.clearHistoryBtn.hidden = history.length === 0;

    if (history.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = '保存された診断履歴はまだありません。診断を完了すると自動的に保存されます。';
      dom.historyList.appendChild(empty);
      return;
    }

    history.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'history-item';

      const meta = document.createElement('div');
      meta.className = 'history-item-meta';

      const title = document.createElement('h3');
      title.textContent = item.profile.archetypeTitle;

      const sub = document.createElement('div');
      sub.className = 'history-item-sub';
      const modeText = item.mode === 'quick' ? 'クイック診断（20問）' : '本格診断（50問）';
      sub.textContent = `${formatDateJP(item.createdAt)} · ${modeText}`;

      const chips = document.createElement('div');
      chips.className = 'history-mini-scores';
      TRAIT_ORDER.forEach((key) => {
        const chip = document.createElement('span');
        chip.className = 'mini-chip';
        chip.textContent = `${TRAITS[key].name} ${item.scores[key].score}`;
        chips.appendChild(chip);
      });

      meta.append(title, sub, chips);

      const actions = document.createElement('div');
      actions.className = 'history-item-actions';

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn btn-secondary btn-sm';
      viewBtn.textContent = '表示';
      viewBtn.addEventListener('click', () => {
        state.currentResult = item;
        state.compareResultId = '';
        closeHistoryModal();
        renderResultsView();
        switchView('results');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-sm text-danger';
      delBtn.textContent = '削除';
      delBtn.addEventListener('click', () => {
        const updated = getHistory().filter((h) => h.id !== item.id);
        saveHistory(updated);
        if (state.compareResultId === item.id) {
          state.compareResultId = '';
          if (state.view === 'results') renderRadarChart();
        }
        renderHistoryList();
        if (state.view === 'results') populateCompareDropdown();
      });

      actions.append(viewBtn, delBtn);
      row.append(meta, actions);
      dom.historyList.appendChild(row);
    });
  }

  /* ---------- Export / Copy ---------- */
  async function copyTextToClipboard(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMessage);
    } catch {
      showToast('コピーに失敗しました');
    }
  }

  function downloadResultJson() {
    if (!state.currentResult) return;
    const blob = new Blob([JSON.stringify(state.currentResult, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = state.currentResult.createdAt.slice(0, 10).replace(/-/g, '');
    a.href = url;
    a.download = `bigfive-result-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('JSONファイルをダウンロードしました');
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    dom.brandHomeBtn.addEventListener('click', () => {
      if (state.view === 'assessment') {
        saveDraft();
        renderResumeBanner();
        showToast('回答を一時保存してトップへ戻りました');
      }
      switchView('intro');
    });

    dom.startBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        startAssessment(mode, null);
      });
    });

    dom.resumeBtn.addEventListener('click', () => {
      const draft = readStorage(STORAGE_KEYS.DRAFT, null);
      if (draft) {
        startAssessment(draft.mode, draft);
      }
    });

    dom.discardDraftBtn.addEventListener('click', () => {
      clearDraft();
      renderResumeBanner();
      showToast('中断データを破棄しました');
    });

    dom.autoAdvanceToggle.checked = readStorage(STORAGE_KEYS.AUTO_ADVANCE, true);
    dom.autoAdvanceToggle.addEventListener('change', () => {
      writeStorage(STORAGE_KEYS.AUTO_ADVANCE, dom.autoAdvanceToggle.checked);
    });

    dom.exitAssessmentBtn.addEventListener('click', () => {
      saveDraft();
      renderResumeBanner();
      switchView('intro');
      showToast('回答を一時保存しました');
    });

    dom.prevQuestionBtn.addEventListener('click', () => {
      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        renderCurrentQuestion();
      }
    });

    dom.nextQuestionBtn.addEventListener('click', () => {
      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
      if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex += 1;
        renderCurrentQuestion();
      }
    });

    dom.jumpUnansweredBtn.addEventListener('click', () => {
      const idx = findFirstUnansweredIndex();
      if (idx !== -1) {
        state.currentIndex = idx;
        renderCurrentQuestion();
      }
    });

    dom.finishAssessmentBtn.addEventListener('click', completeAssessment);

    // Keyboard shortcuts during assessment
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (!dom.mbtiDirectoryModal.hidden) {
          closeMbtiDirectoryModal();
          return;
        }
        if (!dom.historyModal.hidden) {
          closeHistoryModal();
          return;
        }
      }
      if (
        state.view !== 'assessment' ||
        !dom.historyModal.hidden ||
        !dom.mbtiDirectoryModal.hidden
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key >= '1' && event.key <= '5') {
        event.preventDefault();
        handleSelectAnswer(Number(event.key));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (state.currentIndex > 0) {
          if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
          state.currentIndex -= 1;
          renderCurrentQuestion();
        }
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (state.currentIndex < state.questions.length - 1) {
          if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
          state.currentIndex += 1;
          renderCurrentQuestion();
        }
      }
    });

    // Results actions
    dom.compareSelect.addEventListener('change', () => {
      state.compareResultId = dom.compareSelect.value;
      renderRadarChart();
    });

    dom.copyShareBtn.addEventListener('click', () => {
      if (!state.currentResult) return;
      copyTextToClipboard(
        formatShareSnippet(state.currentResult),
        'SNSシェア用の短文をコピーしました'
      );
    });
    dom.copyResultBtn.addEventListener('click', () => {
      if (!state.currentResult) return;
      copyTextToClipboard(
        formatResultText(state.currentResult),
        '診断結果をクリップボードにコピーしました'
      );
    });
    dom.exportJsonBtn.addEventListener('click', downloadResultJson);
    dom.printResultBtn.addEventListener('click', () => window.print());
    dom.retakeBtn.addEventListener('click', () => {
      renderResumeBanner();
      switchView('intro');
    });

    // 16-type directory modal
    dom.openMbtiDirectoryBtn.addEventListener('click', () => openMbtiDirectoryModal());
    dom.introOpenMbtiBtn.addEventListener('click', () => openMbtiDirectoryModal());
    dom.openMbtiFromResultBtn.addEventListener('click', () => openMbtiDirectoryModal());
    dom.closeMbtiDirectoryBtn.addEventListener('click', closeMbtiDirectoryModal);
    dom.closeMbtiDirectoryFooterBtn.addEventListener('click', closeMbtiDirectoryModal);
    dom.mbtiDirectoryModal.addEventListener('click', (e) => {
      if (e.target === dom.mbtiDirectoryModal) closeMbtiDirectoryModal();
    });

    // History modal
    dom.openHistoryBtn.addEventListener('click', openHistoryModal);
    dom.closeHistoryBtn.addEventListener('click', closeHistoryModal);
    dom.closeHistoryFooterBtn.addEventListener('click', closeHistoryModal);
    dom.historyModal.addEventListener('click', (e) => {
      if (e.target === dom.historyModal) closeHistoryModal();
    });
    dom.clearHistoryBtn.addEventListener('click', () => {
      saveHistory([]);
      state.compareResultId = '';
      renderHistoryList();
      if (state.view === 'results') {
        populateCompareDropdown();
        renderRadarChart();
      }
      showToast('履歴をすべて削除しました');
    });
  }

  function init() {
    cacheDom();
    renderIntroTraits();
    renderResumeBanner();
    updateHistoryBadge();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

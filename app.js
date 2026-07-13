(function () {
    'use strict';
  
    // ─── URL에 ?reset=1 붙이면 데이터 초기화 ───
    if (location.search.indexOf('reset=1') > -1) {
      localStorage.removeItem('stampData');
      location.href = location.pathname;
      return;
    }
  
    // ─── 설정 ───
    var STAMP_COUNT = { back: 12, face: 10 };
    var CAT_LABEL = { back: '등', face: '얼굴' };
  
    // ─── 데이터 ───
    function loadData() {
      try {
        return JSON.parse(localStorage.getItem('stampData')) || { cards: [] };
      } catch (e) {
        return { cards: [] };
      }
    }
  
    function saveData(data) {
      localStorage.setItem('stampData', JSON.stringify(data));
    }
  
    // ─── 초기 데이터 세팅 (최초 1회만) ───
    function buildInitStamps(total, checkedDates) {
      var stamps = [];
      for (var i = 0; i < total; i++) {
        var date = checkedDates[i];
        stamps.push(date ? { checked: true, date: date } : { checked: false, date: null });
      }
      return stamps;
    }

    function initDefaultData() {
      var data = loadData();
      if (data.cards.length > 0) return;

      var backDates = [
        '2026-03-02T00:00:00.000Z',
        '2026-03-20T00:00:00.000Z',
        '2026-04-10T00:00:00.000Z',
        '2026-04-30T00:00:00.000Z',
        '2026-05-14T00:00:00.000Z',
        '2026-06-01T00:00:00.000Z',
        '2026-06-15T00:00:00.000Z',
        '2026-07-06T00:00:00.000Z'
      ];

      var faceDates = [
        '2026-02-20T00:00:00.000Z',
        '2026-03-13T00:00:00.000Z',
        '2026-04-02T00:00:00.000Z',
        '2026-04-20T00:00:00.000Z',
        '2026-05-08T00:00:00.000Z',
        '2026-05-25T00:00:00.000Z',
        '2026-06-08T00:00:00.000Z',
        '2026-06-29T00:00:00.000Z'
      ];

      data.cards.push({
        id: 'init_back_1',
        category: 'back',
        seq: 1,
        stamps: buildInitStamps(STAMP_COUNT.back, backDates),
        completed: false,
        createdAt: backDates[0],
        completedAt: null
      });

      data.cards.push({
        id: 'init_face_1',
        category: 'face',
        seq: 1,
        stamps: buildInitStamps(STAMP_COUNT.face, faceDates),
        completed: false,
        createdAt: faceDates[0],
        completedAt: null
      });

      saveData(data);
    }
  
    // ─── DOM ───
    var backBtn = document.getElementById('backBtn');
    var headerTitle = document.getElementById('headerTitle');
    var manageBtn = document.getElementById('manageBtn');
    var mainView = document.getElementById('mainView');
    var manageView = document.getElementById('manageView');
    var cardArea = document.getElementById('cardArea');
    var manageList = document.getElementById('manageList');
    var createBtn = document.getElementById('createBtn');
  
    var modal = document.getElementById('modal');
    var modalMsg = document.getElementById('modalMsg');
    var modalCancel = document.getElementById('modalCancel');
    var modalConfirm = document.getElementById('modalConfirm');
  
    var stampModal = document.getElementById('stampModal');
    var stampModalMsg = document.getElementById('stampModalMsg');
    var stampDatePicker = document.getElementById('stampDatePicker');
    var stampDateInput = document.getElementById('stampDateInput');
    var stampModalDelete = document.getElementById('stampModalDelete');
    var stampModalEdit = document.getElementById('stampModalEdit');
    var stampModalCancel = document.getElementById('stampModalCancel');
  
    var currentCat = 'back';
    var modalCallback = null;
  
    var editingCardId = null;
    var editingStampIdx = null;
    var isDatePickerMode = false;
  
    // ─── 탭 ───
    function initTabs(container, onChange) {
      var tabs = container.querySelectorAll('.tab');
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          tabs.forEach(function (t) { t.classList.remove('active'); });
          tab.classList.add('active');
          onChange(tab.dataset.cat);
        });
      });
    }
  
    // ─── 뷰 전환 ───
    function showView(view) {
      mainView.classList.toggle('active', view === 'main');
      manageView.classList.toggle('active', view === 'manage');
      backBtn.classList.toggle('hidden', view === 'main');
      manageBtn.classList.toggle('hidden', view === 'manage');
      headerTitle.textContent = view === 'main' ? '스탬프 카드' : '관리';
      createBtn.style.display = view === 'main' ? '' : 'none';
      if (view === 'manage') renderManageList();
    }
  
    // ─── 활성 카드 ───
    function getActiveCard(cat) {
      var data = loadData();
      return data.cards.find(function (c) {
        return c.category === cat && !c.completed;
      });
    }

    // ─── 카테고리별 카드 목록 (진행 중 먼저, 완료 이력은 회차 내림차순) ───
    function getCategoryCards(cat) {
      var data = loadData();
      return data.cards
        .filter(function (c) { return c.category === cat; })
        .sort(function (a, b) {
          if (!a.completed && b.completed) return -1;
          if (a.completed && !b.completed) return 1;
          return b.seq - a.seq;
        });
    }
  
    // ─── 날짜 포맷 ───
    function fmtDate(iso) {
      var d = new Date(iso);
      return (d.getMonth() + 1) + '/' + d.getDate();
    }
  
    function fmtDateFull(iso) {
      var d = new Date(iso);
      return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
    }
  
    function toDateInputValue(iso) {
      var d = new Date(iso);
      var month = ('0' + (d.getMonth() + 1)).slice(-2);
      var day = ('0' + d.getDate()).slice(-2);
      return d.getFullYear() + '-' + month + '-' + day;
    }
  
    // ─── 단일 카드 HTML 생성 ───
    function buildCardHTML(card) {
      var total = STAMP_COUNT[card.category];
      var checked = card.stamps.filter(function (s) { return s.checked; }).length;
      var pct = Math.round((checked / total) * 100);
      var isCompletedCard = card.completed;
      var completedClass = isCompletedCard ? ' completed' : '';

      var stampsHTML = '';
      for (var i = 0; i < total; i++) {
        var s = card.stamps[i];
        var checkedClass = s.checked ? 'checked' : '';
        var dateStr = s.checked ? fmtDate(s.date) : '';
        stampsHTML +=
          '<div class="stamp ' + checkedClass + '" data-idx="' + i + '">' +
            '<span class="stamp-num">' + (i + 1) + '</span>' +
            '<span class="stamp-date">' + dateStr + '</span>' +
          '</div>';
      }

      var statusLabel = isCompletedCard
        ? '<div class="stamp-card-actions">' +
            '<span class="stamp-card-badge">완료</span>' +
            '<button type="button" class="stamp-card-delete" data-id="' + card.id + '">삭제</button>' +
          '</div>'
        : '<span class="stamp-card-count">' + checked + ' / ' + total + '</span>';

      return (
        '<div class="stamp-card' + completedClass + '" data-cat="' + card.category + '" data-id="' + card.id + '">' +
          '<div class="stamp-card-header">' +
            '<span class="stamp-card-title">' + CAT_LABEL[card.category] + ' ' + card.seq + '회차</span>' +
            statusLabel +
          '</div>' +
          '<div class="stamp-card-progress">' +
            '<div class="stamp-card-progress-fill" style="width:' + pct + '%"></div>' +
          '</div>' +
          '<div class="stamp-grid">' + stampsHTML + '</div>' +
        '</div>'
      );
    }

    // ─── 카드 렌더링 (진행 중 + 완료 이력 모두 표시) ───
    function renderCard() {
      var cards = getCategoryCards(currentCat);

      if (!cards.length) {
        cardArea.innerHTML =
          '<div class="empty-state">' +
            '<div class="icon">' + (currentCat === 'back' ? '🧴' : '🪞') + '</div>' +
            '<p>' + CAT_LABEL[currentCat] + ' 카드가 없습니다.<br>아래 버튼으로 새 카드를 생성해주세요.</p>' +
          '</div>';
        return;
      }

      cardArea.innerHTML = cards.map(buildCardHTML).join('');

      cardArea.querySelectorAll('.stamp-card-delete').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          deleteCard(btn.dataset.id);
        });
      });

      cardArea.querySelectorAll('.stamp-card').forEach(function (cardEl) {
        var cardId = cardEl.dataset.id;
        if (cardEl.classList.contains('completed')) return;

        cardEl.querySelectorAll('.stamp').forEach(function (el) {
          el.addEventListener('click', function () {
            onStampClick(cardId, parseInt(el.dataset.idx));
          });
        });
      });
    }
  
    // ─── 스탬프 클릭 ───
    function onStampClick(cardId, idx) {
      var data = loadData();
      var card = data.cards.find(function (c) { return c.id === cardId; });
      if (!card) return;

      var stamp = card.stamps[idx];

      if (stamp.checked) {
        showStampModal(cardId, idx, stamp.date);
      } else if (!card.completed) {
        stamp.checked = true;
        stamp.date = new Date().toISOString();
        saveData(data);
        renderCard();

        var allChecked = card.stamps.every(function (s) { return s.checked; });
        if (allChecked) {
          setTimeout(function () {
            showModal(
              CAT_LABEL[card.category] + ' ' + card.seq + '회차 완료!\n새 ' + CAT_LABEL[card.category] + ' 카드를 생성하시겠습니까?',
              function () {
                var freshData = loadData();
                var freshCard = freshData.cards.find(function (c) { return c.id === cardId; });
                if (freshCard) {
                  freshCard.completed = true;
                  freshCard.completedAt = new Date().toISOString();
                  saveData(freshData);
                }
                createCard(card.category);
              }
            );
          }, 400);
        }
      }
    }
  
    // ─── 스탬프 편집 모달 ───
    function showStampModal(cardId, idx, currentDate) {
      var data = loadData();
      var card = data.cards.find(function (c) { return c.id === cardId; });
      if (!card) return;

      editingCardId = cardId;
      editingStampIdx = idx;
      isDatePickerMode = false;

      stampModalMsg.textContent = fmtDate(currentDate) + ' 체크를 수정하시겠습니까?';
      stampDatePicker.classList.add('hidden');
      stampDateInput.value = toDateInputValue(currentDate);
      stampModalEdit.textContent = '수정';
      stampModalDelete.classList.toggle('hidden', card.completed);

      stampModal.classList.remove('hidden');
    }
  
    stampModalDelete.addEventListener('click', function () {
      var data = loadData();
      var card = data.cards.find(function (c) { return c.id === editingCardId; });
      if (card && !card.completed) {
        card.stamps[editingStampIdx].checked = false;
        card.stamps[editingStampIdx].date = null;
        saveData(data);
        renderCard();
      }
      closeStampModal();
    });
  
    stampModalEdit.addEventListener('click', function () {
      if (!isDatePickerMode) {
        isDatePickerMode = true;
        stampDatePicker.classList.remove('hidden');
        stampModalEdit.textContent = '저장';
        stampModalMsg.textContent = '날짜를 선택해주세요';
      } else {
        var newDate = stampDateInput.value;
        if (!newDate) return;
  
        var data = loadData();
        var card = data.cards.find(function (c) { return c.id === editingCardId; });
        if (card) {
          card.stamps[editingStampIdx].date = new Date(newDate + 'T00:00:00').toISOString();
          saveData(data);
          renderCard();
        }
        closeStampModal();
      }
    });
  
    stampModalCancel.addEventListener('click', function () {
      closeStampModal();
    });
  
    stampModal.addEventListener('click', function (e) {
      if (e.target === stampModal) {
        closeStampModal();
      }
    });
  
    function closeStampModal() {
      stampModal.classList.add('hidden');
      stampModalDelete.classList.remove('hidden');
      editingCardId = null;
      editingStampIdx = null;
      isDatePickerMode = false;
    }

    // ─── 카드 삭제 ───
    function deleteCard(cardId) {
      var data = loadData();
      var target = data.cards.find(function (c) { return c.id === cardId; });
      if (!target) return;

      var label = CAT_LABEL[target.category] + ' ' + target.seq + '회차';
      showModal(label + ' 카드를 삭제하시겠습니까?', function () {
        var d = loadData();
        var deletedCard = d.cards.find(function (c) { return c.id === cardId; });
        var deletedCat = deletedCard ? deletedCard.category : null;

        d.cards = d.cards.filter(function (c) { return c.id !== cardId; });

        if (deletedCat) {
          var seq = 1;
          d.cards
            .filter(function (c) { return c.category === deletedCat; })
            .sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); })
            .forEach(function (c) { c.seq = seq++; });
        }

        saveData(d);
        renderCard();
        if (manageView.classList.contains('active')) renderManageList();
      }, 'OK');
    }
  
    // ─── 카드 생성 ───
    function createCard(cat) {
      var data = loadData();
      var sameCards = data.cards.filter(function (c) { return c.category === cat; });
      var seq = sameCards.length + 1;
      var total = STAMP_COUNT[cat];
      var stamps = [];
  
      for (var i = 0; i < total; i++) {
        stamps.push({ checked: false, date: null });
      }
  
      data.cards.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        category: cat,
        seq: seq,
        stamps: stamps,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null
      });
  
      saveData(data);
      currentCat = cat;
  
      mainView.querySelectorAll('.tab').forEach(function (t) {
        t.classList.toggle('active', t.dataset.cat === cat);
      });
  
      renderCard();
    }
  
    // ─── 관리 리스트 ───
    function renderManageList() {
      var data = loadData();
      var cards = data.cards.slice().sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  
      if (!cards.length) {
        manageList.innerHTML =
          '<div class="empty-state">' +
            '<div class="icon">📋</div>' +
            '<p>카드 이력이 없습니다.</p>' +
          '</div>';
        return;
      }
  
      manageList.innerHTML = cards.map(function (c) {
        var checked = c.stamps.filter(function (s) { return s.checked; }).length;
        var total = STAMP_COUNT[c.category];
        var status = c.completed ? '완료' : '진행 중 (' + checked + '/' + total + ')';
        var dateStr = c.completed && c.completedAt
          ? '완료: ' + fmtDateFull(c.completedAt)
          : '생성: ' + fmtDateFull(c.createdAt);
        var badgeClass = c.category === 'back' ? 'back' : 'face';
  
        return (
          '<div class="manage-item">' +
            '<div class="manage-item-info">' +
              '<h3>' + CAT_LABEL[c.category] + ' ' + c.seq + '회차</h3>' +
              '<p>' + status + ' · ' + dateStr + '</p>' +
            '</div>' +
            '<span class="manage-item-badge ' + badgeClass + '">' +
              (c.completed ? '완료' : '진행') +
            '</span>' +
            '<button class="manage-item-delete" data-id="' + c.id + '">삭제</button>' +
          '</div>'
        );
      }).join('');
  
      manageList.querySelectorAll('.manage-item-delete').forEach(function (btn) {
        btn.addEventListener('click', function () {
          deleteCard(btn.dataset.id);
        });
      });
    }
  
    // ─── 기본 모달 ───
    function showModal(msg, onConfirm, confirmLabel) {
      modalMsg.textContent = msg;
      modalConfirm.textContent = confirmLabel || '확인';
      modal.classList.remove('hidden');
      modalCallback = onConfirm;
    }
  
    modalCancel.addEventListener('click', function () {
      modal.classList.add('hidden');
      modalCallback = null;
    });
  
    modalConfirm.addEventListener('click', function () {
      modal.classList.add('hidden');
      if (modalCallback) modalCallback();
      modalCallback = null;
    });
  
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        modal.classList.add('hidden');
        modalCallback = null;
      }
    });
  
    // ─── 이벤트 ───
    initTabs(mainView, function (cat) {
      currentCat = cat;
      renderCard();
    });
  
    createBtn.addEventListener('click', function () {
      var existing = getActiveCard(currentCat);
      if (existing) {
        showModal(
          '이미 진행 중인 ' + CAT_LABEL[currentCat] + ' 카드가 있습니다.\n그래도 새로 생성하시겠습니까?',
          function () { createCard(currentCat); }
        );
        return;
      }
      createCard(currentCat);
    });
  
    manageBtn.addEventListener('click', function () { showView('manage'); });
    backBtn.addEventListener('click', function () { showView('main'); renderCard(); });
  
    // ─── 초기화 ───
    initDefaultData();
    renderCard();
  
    // ─── 서비스워커 ───
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  
  })();
  
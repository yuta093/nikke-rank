const STORAGE_KEY = 'nikke_top10_ranking_v3';
  let rankingData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

  function init() {
    document.querySelectorAll('.rank-select').forEach(select => {
      let options = '<option value="">順位を選択</option>';
      for (let i = 1; i <= 10; i++) {
        options += `<option value="${i}">${i}位</option>`;
      }
      select.innerHTML = options;
    });
    renderRanking();
  }

  function assignRank(selectEl) {
    const card = selectEl.closest('.nikke-card');
    const charId = card.dataset.id;
    const selectedRank = selectEl.value;

    for (let r = 1; r <= 10; r++) {
      if (rankingData[r] === charId) {
        delete rankingData[r];
      }
    }

    if (selectedRank) {
      rankingData[selectedRank] = charId;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(rankingData));
    renderRanking();
  }

  // 結果表示の開閉とスクロール
  function toggleResult(open) {
    const section = document.getElementById('ranking-section');
    if (open) {
      section.classList.add('is-open');
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      section.classList.remove('is-open');
    }
  }

  function renderRanking() {
    const listEl = document.getElementById('ranking-list');
    listEl.innerHTML = '';

    // プルダウン表示の同期
    document.querySelectorAll('.nikke-card').forEach(card => {
      const charId = card.dataset.id;
      const select = card.querySelector('.rank-select');
      let assignedRank = '';
      for (let r = 1; r <= 10; r++) {
        if (rankingData[r] === charId) {
          assignedRank = String(r);
          break;
        }
      }
      select.value = assignedRank;
      select.classList.toggle('selected', Boolean(assignedRank));
    });

    const rankedCards = [];

    // 1位〜10位の描画（ここで初めてバストサイズを解禁！）
    for (let r = 1; r <= 10; r++) {
      const charId = rankingData[r];
      const slot = document.createElement('div');
      slot.className = 'rank-slot';
      slot.dataset.rank = r;

      if (charId) {
        const card = document.querySelector(`.nikke-card[data-id="${charId}"]`);
        if (card) {
          rankedCards.push(card);
          const imgEl = card.querySelector('.img-box img');
          const thumbHtml = imgEl ? `<img src="${imgEl.src}" alt="">` : 'NO IMG';
          slot.innerHTML = `
            <div class="rank-num">${r}位</div>
            <div class="rank-thumb">${thumbHtml}</div>
            <div class="rank-info">
              <div class="rank-name">${card.dataset.name}</div>
              <div class="rank-meta">
                部隊: ${card.dataset.squad} ／ 身長: 約${card.dataset.height}cm ／ 銃: ${card.dataset.gun} ／ 
                <span class="rank-cup-highlight">バスト(推定): ${card.dataset.cup}カップ</span>
              </div>
            </div>
          `;
        }
      } else {
        slot.innerHTML = `
          <div class="rank-num">${r}位</div>
          <div class="rank-empty">未選択</div>
        `;
      }
      listEl.appendChild(slot);
    }
const top10Cards = getRankedCards();
generateCommanderDiagnosis(top10Cards);

    // 下部バーのカウントとボタン制御（1人以上選んでいれば押せる）
    const count = rankedCards.length;
    document.getElementById('bar-count').textContent = count;
    const resultBtn = document.getElementById('show-result-btn');
    resultBtn.disabled = (count === 0);

    updateStats(rankedCards);
  }

  function updateStats(cards) {
    document.getElementById('selected-count').textContent = `現在 ${cards.length} / 10人 選択中`;

    const heightBuckets = {
      '〜149cm': 0,
      '150〜159cm': 0,
      '160〜169cm': 0,
      '170cm〜': 0
    };

    const cupCounts = {};

    cards.forEach(card => {
      const h = parseInt(card.dataset.height, 10);
      if (!isNaN(h)) {
        if (h < 150) heightBuckets['〜149cm']++;
        else if (h < 160) heightBuckets['150〜159cm']++;
        else if (h < 170) heightBuckets['160〜169cm']++;
        else heightBuckets['170cm〜']++;
      }

      const cup = (card.dataset.cup || '').toUpperCase();
      if (cup) {
        cupCounts[cup] = (cupCounts[cup] || 0) + 1;
      }
    });

    const heightStatsEl = document.getElementById('height-stats');
    heightStatsEl.innerHTML = Object.entries(heightBuckets).map(([label, count]) => `
      <div class="stat-tag ${count > 0 ? 'active' : ''}">
        <span>${label}</span>
        <strong>${count}人</strong>
      </div>
    `).join('');

    const cupStatsEl = document.getElementById('cup-stats');
    const sortedCups = Object.keys(cupCounts).sort();
    if (sortedCups.length === 0) {
      cupStatsEl.innerHTML = `<span style="color:#6b7280; font-size:0.82rem;">未選択</span>`;
    } else {
      cupStatsEl.innerHTML = sortedCups.map(cup => `
        <div class="stat-tag cup-active">
          <span>${cup}カップ</span>
          <strong>${cupCounts[cup]}人</strong>
        </div>
      `).join('');
    }
  }

  function resetRanking() {
    if (confirm('1位〜10位のランキングをすべてリセットしますか？')) {
      rankingData = {};
      localStorage.removeItem(STORAGE_KEY);
      renderRanking();
      toggleResult(false);

      // 診断結果も初期状態に戻す
  document.getElementById('diag-title').textContent = '『---』';
  document.getElementById('diag-style').textContent = '---';
  document.getElementById('diag-squad').textContent = '---';
    }
  }

  init();

    /**
 * 選ばれたTOP10カードの配列（.nikke-card要素の配列）から診断結果を生成して画面に反映する
 */
function generateCommanderDiagnosis(selectedCards) {
  if (!selectedCards || selectedCards.length === 0) return;

  const total = selectedCards.length;

  // カップ数を数値化して比較できるようにするマップ
  const cupScoreMap = {
    'AA': 0, 'A': 1, 'B': 2, 'C': 3, 'D': 4,
    'E': 5, 'F': 6, 'G': 7, 'H': 8, 'I': 9, 'J': 10, 'K': 11
  };

  let bigCupCount = 0;      // Gカップ以上
  let slimCupCount = 0;     // Cカップ以下
  let totalHeight = 0;
  let variantCount = 0;     // 別Ver.・オーバースペック数

  const gunCounts = {};     // 武器種カウント
  const squadCounts = {};   // 部隊カウント

  selectedCards.forEach(card => {
    const id = card.dataset.id || '';
    const height = parseFloat(card.dataset.height) || 160;
    const cup = (card.dataset.cup || 'D').toUpperCase();
    const gun = card.dataset.gun || 'アサルトライフル';
    const squad = card.dataset.squad || '不明';

    // 1. バスト・身長の集計
    const cupVal = cupScoreMap[cup] !== undefined ? cupScoreMap[cup] : 4;
    if (cupVal >= 7) bigCupCount++;   // G以上
    if (cupVal <= 3) slimCupCount++;  // C以下
    totalHeight += height;

    // 2. 別Ver.・オーバースペック判定（_base や _r_ 以外をカウント）
    if (!id.endsWith('_base') && !id.includes('_r_')) {
      variantCount++;
    }

    // 3. 武器種カウント
    gunCounts[gun] = (gunCounts[gun] || 0) + 1;

    // 4. 部隊カウント
    squadCounts[squad] = (squadCounts[squad] || 0) + 1;
  });

  const avgHeight = totalHeight / total;

  // --- ① 称号（5タイプ判定） ---
  let title = '『全領域対応の博愛主義指揮官』'; // デフォルト：バランス型

  if (variantCount >= Math.ceil(total * 0.5)) {
    // 別Ver.・オーバースペック偏重型（半分以上）
    title = '『限定ガチャに魂を売った廃課金指揮官』';
  } else if (bigCupCount >= Math.ceil(total * 0.5)) {
    // 巨乳・爆乳偏重型（G以上が半分以上）
    title = '『重装甲フェチの欲張り指揮官』';
  } else if (avgHeight >= 167) {
    // 高身長・お姉さん偏重型（平均167cm以上）
    title = '『見上げたい系・尻に敷かれ指揮官』';
  } else if (avgHeight <= 156 || slimCupCount >= Math.ceil(total * 0.5)) {
    // スレンダー・ロリ偏重型（平均156cm以下 または C以下が半分以上）
    title = '『守りたくなる小柄専属指揮官』';
  }

  // --- ② 戦闘スタイル（武器種傾向） ---
  const gunShortMap = {
    'アサルトライフル': 'AR',
    'サブマシンガン': 'SMG',
    'マシンガン': 'MG',
    'スナイパーライフル': 'SR',
    'ランチャー': 'RL',
    'ショットガン': 'SG'
  };

  let topGun = '';
  let maxGunCount = 0;
  for (const [gun, count] of Object.entries(gunCounts)) {
    if (count > maxGunCount) {
      maxGunCount = count;
      topGun = gun;
    }
  }

  const shortGun = gunShortMap[topGun] || topGun;
  let styleText = `バランス型オールラウンド部隊（${shortGun}多め）`;

  if (topGun === 'スナイパーライフル' || topGun === 'ランチャー') {
    styleText = `超遠距離スナイプ部隊（${shortGun}多め）`;
  } else if (topGun === 'ショットガン') {
    styleText = `距離感バグり散らかし突撃部隊（${shortGun}多め）`;
  } else if (topGun === 'マシンガン' || topGun === 'アサルトライフル' || topGun === 'サブマシンガン') {
    styleText = `弾幕こそ正義！脳筋制圧部隊（${shortGun}多め）`;
  }

  // --- ③ 推し部隊（最多選出部隊） ---
  let topSquad = '';
  let maxSquadCount = 0;
  for (const [squad, count] of Object.entries(squadCounts)) {
    if (count > maxSquadCount) {
      maxSquadCount = count;
      topSquad = squad;
    }
  }

  let squadText = `${topSquad}（${maxSquadCount}名選出）`;
  if (maxSquadCount === 1 && total >= 5) {
    squadText = `オールスター混成部隊（すべて別部隊から選出）`;
  }

  // HTMLへ反映
  document.getElementById('diag-title').textContent = title;
  document.getElementById('diag-style').textContent = styleText;
  document.getElementById('diag-squad').textContent = squadText;
}
// 例：.rank-select の選択値（1〜10）から 1位〜10位のカードを並べる場合
function getRankedCards() {
  const rankedList = [];
  document.querySelectorAll('.nikke-card').forEach(card => {
    const select = card.querySelector('.rank-select');
    const rankVal = select ? parseInt(select.value, 10) : NaN;
    if (rankVal >= 1 && rankVal <= 10) {
      rankedList.push({ rank: rankVal, card: card });
    }
  });
  // 1位 → 10位の順にソートしてカード要素だけを返す
  return rankedList.sort((a, b) => a.rank - b.rank).map(item => item.card);


}


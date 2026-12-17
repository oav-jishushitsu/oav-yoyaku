/**
 * OAV自習室 フロントエンド共通設定・通信モジュール
 * ★初回セットアップ時は、下の API_URL と LIFF_CONFIG の5箇所だけを書き換えてください
 */

// 1. GASをデプロイして発行されたウェブアプリURL
const API_URL = 'https://script.google.com/macros/s/AKfycbwsQtUQBDn1w3GHamhA83bhOeP4K93XDGVlWsC0MDJuyZ6hgCWOb1ePktBFjgtAB9JH/exec';

// 2. LINE Developersで作成した各LIFF ID（使う分だけ設定してください）
const LIFF_CONFIG = {
  reserve: '2013253092-Ki3xpPru',
  trial: '2013253092-5kWIREgh',
  check: '2013253092-vqARY4m3',
  cancel: '2013253092-oRW7QL3f'
};

// プラン料金マスタ
const PLAN_PRICES = {
  '2時間まで': 500,
  '2時間〜3時間': 750,
  '無料体験': 0
};

/**
 * API通信用ラッパー関数
 * GASのCORS制約を回避するため、POST(text/plain)で送信します
 */
async function apiFetch(action, data = {}, retries = null) {
  if (retries === null) {
    const readActions = ['getSchedule', 'getAdminData', 'getReservationDetail', 'getUserReservations', 'login'];
    retries = readActions.includes(action) ? 3 : 0;
  }

  const payload = { action: action, ...data };

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Network response was not ok');
      return await response.json();
    } catch (error) {
      console.error(`API Error (attempt ${attempt + 1}):`, error);
      if (attempt === retries) {
        return { status: 'error', message: 'サーバーと通信できませんでした。しばらく時間をおいてから再度お試しください。' };
      }
      await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 1000));
    }
  }
}

function showLoader(elementId) {
  const el = document.getElementById(elementId);
  if (el) {
    el.innerHTML = '<div class="loader"></div>';
    el.classList.remove('hidden');
  }
}

function hideLoader(elementId) {
  const el = document.getElementById(elementId);
  if (el) {
    el.classList.add('hidden');
    el.innerHTML = '';
  }
}

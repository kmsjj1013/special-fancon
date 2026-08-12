/**
 * =========================================================
 * ILLIT 'Do the Dance' PASTEL DREAMY THEME - Interactive Script
 * - YouTube IFrame API Integration
 * - NFC Ticket Simulation & Media Control
 * - Stage Glow & Cheer Sparkle Animations
 * =========================================================
 */

// 전역 변수 및 플레이어 상태 관리
let player = null;
let isApiReady = false;
let pendingVideoId = null;

// DOM 요소를 가져옵니다.
const stageArea = document.querySelector(".stage-area");
const stage = document.getElementById("stage");
const stageLogoBanner = document.getElementById("stageLogoBanner");
const ticketButton = document.getElementById("ticketButton");
const startButton = document.getElementById("startButton");
const resetButton = document.getElementById("resetButton");
const nfcMessage = document.getElementById("nfcMessage");
const stageStatus = document.getElementById("stageStatus");
const nowPlaying = document.getElementById("nowPlaying");
const songs = document.querySelectorAll(".song");
const playerWrapper = document.getElementById("playerWrapper");

const nowPlayingBar = document.getElementById("nowPlayingBar");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const cheerBtn = document.getElementById("cheerBtn");
const cheerLayer = document.getElementById("cheerLayer");

/* =========================================================
   1. YOUTUBE IFRAME API 동적 로드 및 초기화
========================================================= */
const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

// YouTube API가 준비되면 자동으로 호출되는 함수
window.onYouTubeIframeAPIReady = function() {
    isApiReady = true;
    if (pendingVideoId) {
        initPlayer(pendingVideoId);
        pendingVideoId = null;
    }
};

// YouTube 플레이어 생성
function initPlayer(videoId) {
    player = new YT.Player('youtubePlayer', {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
            'autoplay': 1,
            'rel': 0,
            'playsinline': 1,
            'modestbranding': 1
        },
        events: {
            'onStateChange': onPlayerStateChange
        }
    });
}

// 플레이어 재생 상태 변경 감지
function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        setPlaybackUI(true);
    } else if (event.data === YT.PlayerState.PAUSED) {
        setPlaybackUI(false);
    } else if (event.data === YT.PlayerState.ENDED) {
        setPlaybackUI(false);
        playNextSong(); // 곡이 끝나면 다음 곡 자동 재생
    }
}

/* =========================================================
   2. UI 및 무대 조명 상태 제어
========================================================= */
function setPlaybackUI(isPlaying) {
    if (isPlaying) {
        if (nowPlayingBar) nowPlayingBar.classList.add("is-playing");
        if (stage) stage.classList.add("is-playing");
        if (stageArea) stageArea.classList.add("is-playing");
        
        if (playPauseBtn) playPauseBtn.innerText = "❚❚";
        if (startButton) startButton.innerText = "⏸ PAUSE SHOW";
        
        if (stageStatus) {
            stageStatus.innerText = "STAGE ON";
            stageStatus.style.background = "linear-gradient(135deg, #ffb8d9 0%, #c7a3ff 100%)";
            stageStatus.style.color = "#ffffff";
            stageStatus.style.boxShadow = "0 4px 15px rgba(220, 150, 210, 0.4)";
        }
    } else {
        if (nowPlayingBar) nowPlayingBar.classList.remove("is-playing");
        if (stage) stage.classList.remove("is-playing");
        if (stageArea) stageArea.classList.remove("is-playing");
        
        if (playPauseBtn) playPauseBtn.innerText = "▶";
        if (startButton) startButton.innerText = "▶ RESUME SHOW";
        
        if (stageStatus && stageStatus.innerText === "STAGE ON") {
            stageStatus.innerText = "STAGE PAUSED";
            stageStatus.style.background = "linear-gradient(135deg, #8ec5fc 0%, #e0c3fc 100%)";
            stageStatus.style.color = "#2b3a55";
            stageStatus.style.boxShadow = "0 4px 15px rgba(130, 170, 230, 0.3)";
        }
    }
}

/* =========================================================
   3. 세트리스트 및 재생 제어
========================================================= */
// 다음 곡 재생
function playNextSong() {
    const currentActive = document.querySelector(".song.active");
    if (!currentActive) return;

    let nextSong = currentActive.nextElementSibling;
    if (!nextSong || !nextSong.classList.contains("song")) {
        nextSong = songs[0]; // 마지막 곡이면 첫 곡으로
    }

    if (nextSong) playSongByElement(nextSong);
}

// 이전 곡 재생
function playPrevSong() {
    const currentActive = document.querySelector(".song.active");
    if (!currentActive) return;

    let prevSong = currentActive.previousElementSibling;
    if (!prevSong || !prevSong.classList.contains("song")) {
        prevSong = songs[songs.length - 1]; // 첫 곡이면 마지막 곡으로
    }

    if (prevSong) playSongByElement(prevSong);
}

// 선택된 곡 재생
function playSongByElement(songElement) {
    const songName = songElement.dataset.song;
    const youtubeId = songElement.dataset.youtube;

    // Active 스타일 활성화
    songs.forEach(item => item.classList.remove("active"));
    songElement.classList.add("active");

    // 곡 제목 반영 및 비디오 표시
    if (nowPlaying) nowPlaying.innerText = songName;
    if (playerWrapper) playerWrapper.style.display = "block";

    // 유튜브 비디오 로드
    if (youtubeId) {
        if (player && typeof player.loadVideoById === 'function') {
            player.loadVideoById(youtubeId);
        } else if (isApiReady) {
            initPlayer(youtubeId);
        } else {
            pendingVideoId = youtubeId;
        }
    }

    // 메인 로고 숨기기 및 티켓 상태 업데이트
    if (stageLogoBanner) stageLogoBanner.style.display = "none";
    if (nfcMessage) nfcMessage.innerText = "🎫 NFC 인증 완료 · 재생 중: " + songName;

    if (ticketButton) {
        ticketButton.innerText = "✓ TICKET CONNECTED";
        ticketButton.style.background = "linear-gradient(135deg, #ffb8d9 0%, #c7a3ff 100%)";
        ticketButton.style.color = "#ffffff";
        ticketButton.style.boxShadow = "0 6px 20px rgba(220, 150, 210, 0.5)";
    }
}

// 재생 / 일시정지 토글
function togglePlayPause() {
    if (!player || typeof player.getPlayerState !== 'function') {
        const activeSong = document.querySelector(".song.active") || songs[0];
        if (activeSong) playSongByElement(activeSong);
        return;
    }

    const state = player.getPlayerState();
    if (state === YT.PlayerState.PLAYING) {
        player.pauseVideo();
    } else {
        player.playVideo();
    }
}

// 무대 리셋
function resetShow() {
    setPlaybackUI(false);

    if (stageStatus) {
        stageStatus.innerText = "STAGE READY";
        stageStatus.style.background = "#ffffff";
        stageStatus.style.color = "#2b3a55";
        stageStatus.style.boxShadow = "0 4px 12px rgba(100, 130, 190, 0.15)";
    }

    if (nfcMessage) nfcMessage.innerText = "🎫 NFC 티켓을 연결하여 콘서트를 시작하세요.";

    if (ticketButton) {
        ticketButton.innerText = "◉ TAP TICKET TO START";
        ticketButton.style.background = "linear-gradient(135deg, #ffffff 0%, #e6f0ff 100%)";
        ticketButton.style.color = "#2b3a55";
        ticketButton.style.boxShadow = "0 4px 15px rgba(100, 130, 190, 0.2)";
    }

    if (startButton) startButton.innerText = "▶ START SHOW";
    
    const firstSongName = songs.length > 0 ? songs[0].dataset.song : "빌려온 고양이 (Do the Dance)";
    if (nowPlaying) nowPlaying.innerText = firstSongName;

    if (player && typeof player.stopVideo === 'function') {
        player.stopVideo();
    }

    if (playerWrapper) playerWrapper.style.display = "none";
    if (stageLogoBanner) stageLogoBanner.style.display = "flex";

    songs.forEach(song => song.classList.remove("active"));
    if (songs.length > 0) songs[0].classList.add("active");
}

/* =========================================================
   4. 파스텔 응원 효과 (Sparkle 애니메이션)
========================================================= */
function triggerCheerEffect() {
    if (!cheerLayer) return;

    const sparkles = ["✨", "💖", "🩵", "🌸", "🎉", "💗", "🌟", "☁️"];
    
    for (let i = 0; i < 8; i++) {
        const el = document.createElement("span");
        el.className = "sparkle";
        el.innerText = sparkles[Math.floor(Math.random() * sparkles.length)];
        el.style.left = (Math.random() * 80 + 10) + "%";
        el.style.bottom = "10px";
        
        cheerLayer.appendChild(el);

        // 애니메이션 완료 후 삭제
        setTimeout(() => {
            el.remove();
        }, 1200);
    }
}

/* =========================================================
   5. 이벤트 리스너 등록 & 초기화
========================================================= */
// 버튼 클릭 이벤트
if (ticketButton) ticketButton.addEventListener("click", togglePlayPause);
if (startButton) startButton.addEventListener("click", togglePlayPause);
if (resetButton) resetButton.addEventListener("click", resetShow);

if (playPauseBtn) playPauseBtn.addEventListener("click", togglePlayPause);
if (prevBtn) prevBtn.addEventListener("click", playPrevSong);
if (nextBtn) nextBtn.addEventListener("click", playNextSong);
if (cheerBtn) cheerBtn.addEventListener("click", triggerCheerEffect);

// 수록곡 목록 클릭 이벤트
songs.forEach(function(song) {
    song.addEventListener("click", function() {
        playSongByElement(song);
    });
});

// 페이지 로드 시 NFC 파라미터 감지 (?nfc=true)
window.addEventListener("load", function() {
    const firstSongName = songs.length > 0 ? songs[0].dataset.song : "빌려온 고양이 (Do the Dance)";
    if (nowPlaying) nowPlaying.innerText = firstSongName;

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("nfc") === "true" || urlParams.get("autostart") === "true") {
        const activeSong = document.querySelector(".song.active") || songs[0];
        if (activeSong) playSongByElement(activeSong);
        if (nfcMessage) nfcMessage.innerText = "📡 ARDUINO NFC CONNECTED · ILLIT Special FAN CONCERT in Seoul";
    }
});
// 전역 함수들을 먼저 정의 (HTML onclick에서 접근 가능하게)
window.lord_setting_page = function(){
    console.log('=== SETTING ICON CLICKED VIA ONCLICK! ===');
    
    // DOM 요소들이 로드되었는지 확인
    const firstPage = document.querySelector(".header-page__Auto-Mode");
    const settingsPage = document.querySelector(".settings-page");
    const backIcon = document.querySelector(".back-icon");
    
    if (!firstPage || !settingsPage || !backIcon) {
        console.error('DOM elements not ready yet!', {firstPage, settingsPage, backIcon});
        return;
    }
    
    // 제목 컴포넌트 숨기기
    firstPage.classList.add('hidden');
    
    // 세팅 컴포넌트 보이기
    settingsPage.classList.remove('hidden');
    
    // 백 아이콘 보이기
    backIcon.classList.remove('hidden');
    
    console.log('Settings page opened');
}

window.lord_first_page = function(){
    console.log('Back button clicked!');
    
    const settingsPage = document.querySelector(".settings-page");
    const backIcon = document.querySelector(".back-icon");
    const firstPage = document.querySelector(".header-page__Auto-Mode");
    
    // 세팅 컴포넌트 숨기기
    settingsPage.classList.add('hidden');
    
    // 백 아이콘 숨기기
    backIcon.classList.add('hidden');
    
    // 제목 컴포넌트 보이기
    firstPage.classList.remove('hidden');
    
    console.log('Returned to title page');
}

// 전역 변수 선언 (파일 최상단에 추가)
let ab, bc, cd;
let currentBPM;

// DOM 요소들
const first_page = document.querySelector(".header-page__Auto-Mode");
const main_page = document.querySelector(".main-page");
const add = document.querySelector(".settings-page__container_title__add-chord");
const remove = document.querySelector(".settings-page__container_title__remove-chord");

const codename = document.querySelector(".code_name");
const formname = document.querySelector(".form_name");
const precodename = document.querySelector(".pre_code_name");
const preformname = document.querySelector(".pre_form_name");
const container = document.querySelector(".settings-page__container:nth-child(2)");
const container_notes = document.querySelectorAll(".settings-page__container-codes");
const container_codes = document.querySelectorAll(".settings-page__container-codes");
const setting_icon = document.querySelector(".setting-icon");
const settings_page = document.querySelector(".settings-page");
const back_icon = document.querySelector(".back-icon");
const mute_Form = document.querySelector(".bell");

// TTS 요소들 (tts.js에서 이미 정의됨)
// txtInput과 btnSpeak는 tts.js에서 선언됨

const HIDDEN = "hidden";
const KEY1 = "satkey";
const KEY2 = "keepactive";

let piano_codes_storage = [];
let active_codes_storage = [];

const whole = [
    {display:'C',sounds:'C',type:'Notes'},
{display:'Db',sounds:'D Flat',type:'Notes'},
{display:'D',sounds:'D',type:'Notes'},
{display:'Eb',sounds:'E Flat',type:'Notes'},
{display:'E',sounds:'E',type:'Notes'},
{display:'F',sounds:'F',type:'Notes'},
{display:'Gb',sounds:'G Flat',type:'Notes'},
{display:'G',sounds:'G',type:'Notes'},
{display:'Ab',sounds:'Ae Flat',type:'Notes'},
{display:'A',sounds:'Ae',type:'Notes'},
{display:'Bb',sounds:'B Flat',type:'Notes'},
{display:'B',sounds:'B',type:'Notes'},
{display:'C#',sounds:'C sharp',type:'Notes'},
{display:'D#',sounds:'D sharp',type:'Notes'},
{display:'F#',sounds:'F sharp',type:'Notes'},
{display:'G#',sounds:'G sharp',type:'Notes'},
{display:'A#',sounds:'Ae sharp',type:'Notes'},
{display:'Maj7',sounds:'Major seven',type:'Chords'},
{display:'min7',sounds:'Minor seven',type:'Chords'},
{display:'7',sounds:'seven',type:'Chords'},
    {display:'A form',type:'Form'},
    {display:'B form',type:'Form'}
];

const piano_Notes_active = [
    {display:'C',sounds:'C',type:'Notes'},
{display:'Db',sounds:'D Flat',type:'Notes'},
{display:'D',sounds:'D',type:'Notes'},
{display:'Eb',sounds:'E Flat',type:'Notes'},
{display:'E',sounds:'E',type:'Notes'},
{display:'F',sounds:'F',type:'Notes'},
{display:'Gb',sounds:'G Flat',type:'Notes'},
{display:'G',sounds:'G',type:'Notes'},
{display:'Ab',sounds:'Ae Flat',type:'Notes'},
{display:'A',sounds:'Ae',type:'Notes'},
{display:'Bb',sounds:'B Flat',type:'Notes'},
{display:'B',sounds:'B',type:'Notes'},
{display:'C#',sounds:'C sharp',type:'Notes'},
{display:'D#',sounds:'D sharp',type:'Notes'},
{display:'F#',sounds:'F sharp',type:'Notes'},
{display:'G#',sounds:'G sharp',type:'Notes'},
{display:'A#',sounds:'Ae sharp',type:'Notes'},
];

const piano_Notes_unactive = [];

let piano_Chords_active = [
    {display:'Maj7',sounds:'Major seven',type:'Chords'},
    {display:'min7',sounds:'Minor seven',type:'Chords'},
    {display:'7',sounds:'seven',type:'Chords'}
];

let piano_Chords_unactive = [];

const piano_form_active = [
    {display:'A form',sounds:'Ae form',type:'Form'},
    {display:'B form',sounds:'Be form',type:'Form'}
];

const piano_form_unactive = [];

let precodes = [-1,-1,-1];
 
// 박자 시각화 변수들
let currentBeat = 1;
let beatInterval = null;
let chordInterval = null;
let isPlaying = false;
let currentTempo = 80;

// 박자 점 애니메이션 함수들
function updateBeatIndicator(beat) {
    const dots = document.querySelectorAll('.beat-dot');
    dots.forEach((dot, index) => {
        dot.classList.remove('active');
        if (index + 1 === beat) {
            dot.classList.add('active');
        }
    });
}

function playBeatSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
        console.warn('Audio context error:', error);
    }
}

function startBeatAnimation(tempo) {
    console.log('Starting beat animation with tempo:', tempo);
    
    // 기존 애니메이션이 있다면 정리
    if (beatInterval) {
        clearInterval(beatInterval);
        beatInterval = null;
    }
    
    // 메트로놈 속도 수정: 각 박자 간격을 더 길게 (느리게)
    const beatDuration = (60000 / tempo) * 2; // 각 박자를 2배 느리게
    console.log('Beat duration:', beatDuration, 'ms');
    
    currentBeat = 1;
    updateBeatIndicator(currentBeat);
    playBeatSound(); // 첫 번째 박자 소리
    
    beatInterval = setInterval(() => {
        currentBeat++;
        if (currentBeat > 4) {
            currentBeat = 1;
            // 4번째 박자가 끝나면 코드 변경
            console.log('4 beats completed, changing chord...');
            prechangetext();
            changetext();
            click();
        }
        updateBeatIndicator(currentBeat);
        playBeatSound(); // 각 박자마다 소리
    }, beatDuration);
    
    console.log('Beat animation started successfully');
}

function stopBeatAnimation() {
    console.log('Stopping beat animation...');
    
    if (beatInterval) {
        clearInterval(beatInterval);
        beatInterval = null;
        console.log('Beat interval cleared');
    }
    
    // 모든 점 비활성화
    const dots = document.querySelectorAll('.beat-dot');
    dots.forEach(dot => {
        dot.classList.remove('active');
    });
    currentBeat = 1;
    
    console.log('Beat animation stopped, all dots reset');
}

// 수정된 start 함수
function start() {
    console.log('Starting practice...');
    
    const inputString = prompt('Enter BPM (1-220)\nEach chord plays for 4 beats (1 measure)\nRecommended: 60-80 for comfortable practice');
    
    if (inputString === null) {
        console.log('User cancelled');
        return;
    }
    
    if (inputString === undefined || inputString === "") {
        alert("Please enter a BPM value!");
        return;
    }

    const bpmValue = parseInt(inputString);
    console.log('Input BPM:', bpmValue);
    
    if (Number.isNaN(bpmValue) || bpmValue < 1 || bpmValue > 220) {
        alert("Please enter a valid BPM between 1-220!\nEach chord plays for 4 beats (1 measure)");
        return;
    }

    // 입력받은 BPM 값으로 설정
    currentTempo = bpmValue;
    currentBPM = bpmValue;
    chordInterval = (60000 / bpmValue) * 8; // 코드 변경 간격을 2배 느리게
    
    console.log('Setting tempo to:', bpmValue);
    console.log('Chord interval:', chordInterval);

    // 템포 슬라이더에 입력된 값 즉시 반영
    updateTempoSlider(bpmValue);

    try {
        // 필수 요소 존재 확인
        if (!first_page || !main_page || !back_icon) {
            throw new Error('Required DOM elements not found');
        }

        if (piano_Notes_active.length === 0 || piano_Chords_active.length === 0 || piano_form_active.length === 0) {
            throw new Error('No active musical elements found');
        }

        console.log('All validation checks passed');

        // 제목 컴포넌트에서 메인 동작 컴포넌트로 전환
        first_page.classList.add(HIDDEN);
        main_page.classList.remove(HIDDEN);
        back_icon.classList.remove(HIDDEN);
        console.log('Switched to main practice page');

        // 첫 번째 코드 표시
        prechangetext();
        console.log('First chord displayed');
        
        // 박자 애니메이션 시작 (입력받은 템포로) - 코드 변경도 포함
        startBeatAnimation(currentTempo);
        console.log('Beat animation started with BPM:', currentTempo, '- chord changes included');
        
        // 통계 기록 시작 (함수가 정의되어 있다면)
        if (typeof startSessionStats === 'function') {
            startSessionStats();
            console.log('Session stats started');
        }
        
        isPlaying = true;
        console.log('Practice started successfully with BPM:', bpmValue);
        
    } catch (error) {
        console.error('Error starting practice:', error);
        alert('Failed to start practice: ' + error.message);
        stop();
    }
}

// 템포 슬라이더 업데이트 함수
function updateTempoSlider(bpmValue) {
    const tempoSlider = document.getElementById('tempo-slider');
    const tempoValue = document.getElementById('tempo-value');
    
    if (tempoSlider && tempoValue) {
        tempoSlider.value = bpmValue;
        tempoValue.textContent = bpmValue;
        console.log('Tempo slider updated to:', bpmValue);
    }
}

// 수정된 실시간 템포 업데이트 함수
function updateTempo(newTempo) {
    console.log('Updating tempo from', currentTempo, 'to', newTempo);
    
    currentTempo = newTempo;
    currentBPM = newTempo;
    chordInterval = (60000 / newTempo) * 8; // 코드 변경 간격도 2배 느리게
    
    if (isPlaying) {
        console.log('Practice is playing, restarting beat animation...');
        
        // 기존 박자 애니메이션 완전 정리
        stopBeatAnimation();
        
        // 새로운 속도로 박자 애니메이션 재시작 (코드 변경 포함)
        startBeatAnimation(currentTempo);
        
        console.log('Beat animation restarted with new tempo:', newTempo);
        
        console.log('Tempo updated to:', newTempo, 'Chord interval:', chordInterval);
    }
}

// 수정된 간단한 설정 초기화
function initSimpleSettings() {
    const tempoSlider = document.getElementById('tempo-slider');
    const tempoValue = document.getElementById('tempo-value');
    
    if (tempoSlider && tempoValue) {
        tempoSlider.addEventListener('input', function() {
            const newTempo = parseInt(this.value);
            tempoValue.textContent = this.value;
            
            // 실시간으로 속도 변경
            updateTempo(newTempo);
        });
        
        // 초기 값 설정
        tempoSlider.value = currentTempo;
        tempoValue.textContent = currentTempo;
        console.log('Tempo slider initialized with:', currentTempo);
    }
}

// 수정된 stop 함수
function stop() {
    console.log("Stopping practice...");
    
    // 박자 애니메이션 중지
    stopBeatAnimation();
    
    // 메인 동작 컴포넌트에서 제목 컴포넌트로 전환
    main_page.classList.add(HIDDEN);
    back_icon.classList.add(HIDDEN);
    first_page.classList.remove(HIDDEN);
    
    precodes = [-1, -1, -1];
    isPlaying = false;
    
    console.log("Returned to title page");
}

// 수정된 prechangetext 함수
function prechangetext() {
    try {
        if (piano_Notes_active.length === 0 || piano_Chords_active.length === 0 || piano_form_active.length === 0) {
            console.warn('No active elements available');
            return;
        }

        const prepicknotesnumber = Math.floor(Math.random() * piano_Notes_active.length);
        
        let filteredChords = piano_Chords_active;
        
        const settingsPage = document.querySelector('.settings-page');
        if (settingsPage && !settingsPage.classList.contains('hidden')) {
            const filtered = getFilteredChords();
            if (filtered.length > 0) {
                filteredChords = filtered;
            }
        }
        
        const prepickcchordsnumber = Math.floor(Math.random() * filteredChords.length);
        const prepickform = Math.floor(Math.random() * piano_form_active.length);
        
        if (precodename && preformname) {
            precodename.innerText = `${piano_Notes_active[prepicknotesnumber].display}${filteredChords[prepickcchordsnumber].display}`;
            preformname.innerText = `${piano_form_active[prepickform].display}`;
        }
        
        precodes.push(prepicknotesnumber, prepickcchordsnumber, prepickform);
        console.log('Selected chord:', prepicknotesnumber, prepickcchordsnumber, prepickform);
        
    } catch (error) {
        console.error('Error in prechangetext:', error);
    }
}

// 수정된 changetext 함수
function changetext() {
    try {
        if (precodes.length < 6) {
            console.warn('Not enough precodes available');
            return;
        }

        const picknotesnumber = precodes[precodes.length - 6];
        const pickcchordsnumber = precodes[precodes.length - 5];
        const pickform = precodes[precodes.length - 4];

        if (picknotesnumber < 0 || picknotesnumber >= piano_Notes_active.length ||
            pickcchordsnumber < 0 || pickcchordsnumber >= piano_Chords_active.length ||
            pickform < 0 || pickform >= piano_form_active.length) {
            console.warn('Invalid chord indexes');
            return;
        }

        if (!codename || !formname) {
            console.warn('Required DOM elements not found');
            return;
        }

        codename.innerText = `${piano_Notes_active[picknotesnumber].display}${piano_Chords_active[pickcchordsnumber].display}`;

        // txtInput은 tts.js에서 전역으로 선언됨
        if (typeof txtInput !== 'undefined') {
            if (mute_Form && mute_Form.classList.contains("mute")) {
                txtInput.value = `${piano_Notes_active[picknotesnumber].sounds} ${piano_Chords_active[pickcchordsnumber].sounds}`;
                formname.innerText = `${piano_form_active[pickform].display}`;
            } else {
                txtInput.value = `${piano_Notes_active[picknotesnumber].sounds} ${piano_Chords_active[pickcchordsnumber].sounds} ${piano_form_active[pickform].sounds}`;
                formname.innerText = `${piano_form_active[pickform].display}`;
            }
        }

        if (precodes.length > 100) {
            precodes = precodes.slice(50);
        }

    } catch (error) {
        console.error('Error in changetext:', error);
    }
}

function click() {
    if (typeof btnSpeak !== 'undefined') {
        btnSpeak.click();
    }
}

// 나머지 기존 함수들...
function savechords() {
    localStorage.setItem(KEY1, JSON.stringify(piano_codes_storage));
}

function save_active() {
    localStorage.setItem(KEY2, JSON.stringify(active_codes_storage));
    console.log("complete");
}

function active(event) {
    let selected_notes = (event.target);
    selected_notes.classList.toggle("activee");
    
    if (!selected_notes.classList.contains("activee")) {
        let active_index = piano_Notes_active.findIndex(i => i.display == (`${selected_notes.innerText}`));
        
        if (active_index === -1) {
            active_index = piano_Chords_active.findIndex(i => i.display == (`${selected_notes.innerText}`));
            
            if (active_index === -1) {
                active_index = piano_form_active.findIndex(i => i.display == (`${selected_notes.innerText}`));

                    piano_form_unactive.push(piano_form_active[active_index]);
                piano_form_active.splice(active_index, 1);
                active_codes_storage = piano_form_unactive.concat(piano_Chords_unactive).concat(piano_Notes_unactive);
                
                save_active();
                return;
            }
            
            piano_Chords_unactive.push(piano_Chords_active[active_index]);
            piano_Chords_active.splice(active_index, 1);
            active_codes_storage = piano_form_unactive.concat(piano_Chords_unactive).concat(piano_Notes_unactive);
        } else {
            piano_Notes_unactive.push(piano_Notes_active[active_index]);
            piano_Notes_active.splice(active_index, 1);
            active_codes_storage = piano_form_unactive.concat(piano_Chords_unactive).concat(piano_Notes_unactive);
        }
    } else {
        let unactive_index = piano_Notes_unactive.findIndex(i => i.display == (`${selected_notes.innerText}`));
        
        if (unactive_index === -1) {
            unactive_index = piano_Chords_unactive.findIndex(i => i.display == (`${selected_notes.innerText}`));
            
            if (unactive_index === -1) {
                unactive_index = piano_form_unactive.findIndex(i => i.display == (`${selected_notes.innerText}`));
                
                        piano_form_active.push(piano_form_unactive[unactive_index]);
                piano_form_unactive.splice(unactive_index, 1);
                active_codes_storage = piano_form_unactive.concat(piano_Chords_unactive).concat(piano_Notes_unactive);

                save_active();
                return;
            }
            
            piano_Chords_active.push(piano_Chords_unactive[unactive_index]);
            piano_Chords_unactive.splice(unactive_index, 1);
            active_codes_storage = piano_form_unactive.concat(piano_Chords_unactive).concat(piano_Notes_unactive);
        } else {
            piano_Notes_active.push(piano_Notes_unactive[unactive_index]);
            piano_Notes_unactive.splice(unactive_index, 1);
            active_codes_storage = piano_form_unactive.concat(piano_Chords_unactive).concat(piano_Notes_unactive);
        }
    }
    save_active();
}

function getFilteredChords() {
    try {
        const activeChords = document.querySelectorAll('.settings-page__container-codes.activee');
        if (!activeChords || activeChords.length === 0) {
            return [...piano_Chords_active];
        }
        
        const selectedChordNames = Array.from(activeChords).map(chord => chord.textContent.trim());
        
        let filteredChords = piano_Chords_active.filter(chord => 
            selectedChordNames.some(selectedName => 
                chord.display.toLowerCase().includes(selectedName.toLowerCase()) ||
                selectedName.toLowerCase().includes(chord.display.toLowerCase())
            )
        );
        
        return filteredChords.length > 0 ? filteredChords : [...piano_Chords_active];
        
    } catch (error) {
        console.error('Error in getFilteredChords:', error);
        return [...piano_Chords_active];
    }
}

function get_new_chords() {
    const newChord = prompt("Enter new chord name:");
    if (newChord && newChord.trim() !== "") {
        piano_Chords_active.push({display: newChord.trim(), sounds: newChord.trim(), type: 'Chords'});
        console.log("New chord added:", newChord);
    }
}

function reveal_cancel() {
    const chordToRemove = prompt("Enter chord name to remove:");
    if (chordToRemove && chordToRemove.trim() !== "") {
        const index = piano_Chords_active.findIndex(chord => chord.display === chordToRemove.trim());
        if (index !== -1) {
            piano_Chords_active.splice(index, 1);
            console.log("Chord removed:", chordToRemove);
        } else {
            alert("Chord not found!");
        }
    }
}

function handleMute() {
    mute_Form.classList.toggle("mute");
}

// 전역 함수로 만들어서 HTML onclick에서 접근 가능하게 함
window.lord_setting_page = function(){
    console.log('=== SETTING ICON CLICKED VIA ONCLICK! ===');

    // 설정 페이지가 현재 숨겨져 있는지 확인
    const isSettingsHidden = settings_page.classList.contains(HIDDEN);
    
    if (isSettingsHidden) {
        // 설정 페이지가 숨겨져 있으면 보이게 하기
        console.log('Opening settings page...');
        
        // 제목 컴포넌트 숨기기
    first_page.classList.add(HIDDEN);
        setting_icon.classList.add(HIDDEN);
        // 세팅 컴포넌트 보이기
        settings_page.classList.remove(HIDDEN);
        
        // 백 아이콘 보이기
        back_icon.classList.remove(HIDDEN);
        
        console.log('Settings page opened');
    } else {
        // 설정 페이지가 보이고 있으면 숨기기
        console.log('Closing settings page...');
        
        // 세팅 컴포넌트 숨기기
        settings_page.classList.add(HIDDEN);
        
        // 백 아이콘 숨기기
        back_icon.classList.add(HIDDEN);
        
        // 제목 컴포넌트 보이기
        first_page.classList.remove(HIDDEN);
        
        // 설정 아이콘 강제로 보이기
        setting_icon.classList.remove(HIDDEN);
        setting_icon.style.display = 'block';
        setting_icon.style.visibility = 'visible';
        setting_icon.style.opacity = '1';
        
        console.log('Settings page closed');
    }
}

function lord_first_page(){
    console.log('Back button clicked!');
    
    // 현재 메인 페이지가 보이고 있는지 확인
    const isMainPageVisible = !main_page.classList.contains(HIDDEN);
    // 현재 설정 페이지가 보이고 있는지 확인
    const isSettingsPageVisible = !settings_page.classList.contains(HIDDEN);
    
    if (isMainPageVisible) {
        // 메인 페이지에서 제목 페이지로 돌아가기
        console.log('Returning from main to title page...');
        
        // 메인 페이지 숨기기
        main_page.classList.add(HIDDEN);
        
        // 백 아이콘 숨기기
        back_icon.classList.add(HIDDEN);
        
        // 제목 페이지 보이기
        first_page.classList.remove(HIDDEN);
        
        // 설정 아이콘 강제로 보이기
        setting_icon.classList.remove(HIDDEN);
        setting_icon.style.display = 'block';
        setting_icon.style.visibility = 'visible';
        setting_icon.style.opacity = '1';
        
        // 연습 중지
        stop();
        
        console.log('Returned to title page from main');
    } else if (isSettingsPageVisible) {
        // 설정 페이지에서 제목 페이지로 돌아가기
        console.log('Returning from settings to title page...');
        
        // 세팅 컴포넌트 숨기기
        settings_page.classList.add(HIDDEN);
        
        // 백 아이콘 숨기기
        back_icon.classList.add(HIDDEN);
        
        // 제목 컴포넌트 보이기
        first_page.classList.remove(HIDDEN);
        
        // 설정 아이콘 강제로 보이기
        setting_icon.classList.remove(HIDDEN);
        setting_icon.style.display = 'block';
        setting_icon.style.visibility = 'visible';
        setting_icon.style.opacity = '1';
        
        console.log('Returned to title page from settings');
    }
}

// 이벤트 리스너 설정
if (container_notes) {
    container_notes.forEach(function(event) {
        event.addEventListener("click", active);
    });
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== DOM LOADED! ===');
    console.log('Initializing settings...');
    
    // 모든 주요 요소 확인
    console.log('first_page:', first_page);
    console.log('main_page:', main_page);
    console.log('settings_page:', settings_page);
    console.log('back_icon:', back_icon);
    
    // 페이지 초기 상태 설정 - 제목 컴포넌트만 보이기
    console.log('Setting initial page states...');
    if (first_page) {
        first_page.classList.remove(HIDDEN);
        console.log('Title page shown');
    }
    if (main_page) {
        main_page.classList.add(HIDDEN);
        console.log('Main page hidden');
    }
    if (settings_page) {
        settings_page.classList.add(HIDDEN);
        console.log('Settings page hidden');
    }
    if (back_icon) {
        back_icon.classList.add(HIDDEN);
        console.log('Back icon hidden');
    }
    
    initSimpleSettings();
    
    // 이벤트 리스너 설정
    if (first_page) first_page.addEventListener("click", start);
    if (add) add.addEventListener("click", get_new_chords);
    if (remove) remove.addEventListener("click", reveal_cancel);
    const settingIcon = document.querySelector('.setting-icon');
    console.log('Looking for setting icon...');
    console.log('Found setting icon:', settingIcon);
    
    if (settingIcon) {
        console.log('Setting icon found, adding click listener');
        settingIcon.addEventListener("click", function(e) {
            console.log('=== CLICK EVENT TRIGGERED! ===');
     
            lord_setting_page();
        });
        
        // 추가로 gear 아이콘에도 이벤트 리스너 추가
        const gearIcon = settingIcon.querySelector('i');
        if (gearIcon) {
            console.log('Gear icon found, adding click listener');
            gearIcon.addEventListener("click", function(e) {
                console.log('=== GEAR ICON CLICKED! ===');
        
                lord_setting_page();
            });
        }
    } else {
        console.error('Setting icon not found!');
        console.log('All elements:', document.querySelectorAll('*'));
    }
    if (back_icon) {
        back_icon.addEventListener("click", lord_first_page);
        back_icon.addEventListener("click", stop);
    }
    if (mute_Form) mute_Form.addEventListener("click", handleMute);
    
    console.log('Initialization completed');
});
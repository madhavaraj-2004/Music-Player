 /* --- JavaScript Logic --- */
        
        // Get all the DOM elements
        const audioPlayer = document.getElementById('audio-player');
        const playPauseBtn = document.getElementById('play-pause-btn');
        const muteBtn = document.getElementById('mute-btn');
        const loopBtn = document.getElementById('loop-btn');
        const importFile = document.getElementById('import-file');
        const songTitle = document.getElementById('song-title');
        const currentTimeEl = document.getElementById('current-time');
        const durationEl = document.getElementById('duration');
        const searchBar = document.getElementById('search-bar');
        const playlistEl = document.getElementById('playlist');
        const seekBar = document.getElementById('seek-bar'); // --- ADDED ---
        // --- REMOVED ---
        // const vocalFilterBtn = document.getElementById('vocal-filter-btn');
        // const bgmFilterBtn = document.getElementById('bgm-filter-btn');
        // --- END REMOVED ---
        const fxBtn = document.getElementById('fx-btn');
        const fxList = document.getElementById('fx-list');
        // --- END NEW ---

        let playlist = []; // Array to store File objects
        let currentSongIndex = -1;

        // --- Basic Controls ---

        // Play/Pause
        playPauseBtn.addEventListener('click', () => {
            if (currentSongIndex === -1 && playlist.length > 0) {
                 // If no song is loaded, play the first one
                loadSong(0);
                audioPlayer.play();
                playPauseBtn.textContent = 'Pause';
            } else if (audioPlayer.paused) {
                audioPlayer.play();
                playPauseBtn.textContent = 'Pause';
            } else {
                audioPlayer.pause();
                playPauseBtn.textContent = 'Play';
            }
        });

        // Mute/Unmute
        muteBtn.addEventListener('click', () => {
            audioPlayer.muted = !audioPlayer.muted;
            muteBtn.textContent = audioPlayer.muted ? 'Unmute' : 'Mute';
        });

        // Loop
        loopBtn.addEventListener('click', () => {
            audioPlayer.loop = !audioPlayer.loop;
            loopBtn.classList.toggle('active', audioPlayer.loop);
        });

        // --- REMOVED: Filter Buttons (UI Only) ---
        // All event listeners and functions related to
        // vocalFilterBtn, bgmFilterBtn, and showFilterWarning
        // have been removed.
        // --- END REMOVED ---

        // --- NEW: FX Dropdown Logic ---
        let fxWarningShown = false;

        fxBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevents window click from firing
            fxList.classList.toggle('show');
        });

        fxList.addEventListener('click', (e) => {
            e.preventDefault(); // Stop the link from navigating
            if (e.target.tagName === 'A') {
                const effectName = e.target.textContent.split('–')[0].trim(); // Get just the name
                const effectKey = e.target.dataset.fx;
                
                // Update button text to show selection
                if (effectKey === 'none') {
                    fxBtn.textContent = 'Sound FX';
                } else {
                    fxBtn.textContent = `FX: ${effectName}`;
                }
                fxList.classList.remove('show'); // Hide dropdown

                // This is a placeholder for the *very* complex Web Audio API logic
                if (effectKey !== 'none' && !fxWarningShown) {
                    console.warn(
                        "Madvibe Player Note: Sound Effects are advanced features. " +
                        "Implementing this requires creating a complex Web Audio API graph, " +
                        "often using a ConvolverNode with impulse responses for reverbs. " +
                        "This is a UI placeholder."
                    );
                    fxWarningShown = true;
                }
                
                // Here you would call the function to change the audio graph
                // e.g., applySoundEffect(effectKey);
                console.log(`Selected FX: ${effectKey}`);
            }
        });

        // Close dropdown when clicking anywhere else on the page
        window.addEventListener('click', () => {
            if (fxList.classList.contains('show')) {
                fxList.classList.remove('show');
            }
        });
        // --- END NEW FX Dropdown Logic ---

        // --- NEW: Seek Bar ---
        seekBar.addEventListener('input', () => {
            audioPlayer.currentTime = seekBar.value;
        });
        // --- END NEW ---

        // Update time display
        audioPlayer.addEventListener('timeupdate', () => {
            currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
            // --- ADDED ---
            if (!isNaN(audioPlayer.duration)) {
                seekBar.value = audioPlayer.currentTime;
            }
            // --- END ADDED ---
        });

        // Update duration when song is loaded
        audioPlayer.addEventListener('loadedmetadata', () => {
            durationEl.textContent = formatTime(audioPlayer.duration || 0);
            // --- ADDED ---
            if (!isNaN(audioPlayer.duration)) {
                seekBar.max = audioPlayer.duration;
            }
            // --- END ADDED ---
        });

        function formatTime(seconds) {
            const minutes = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
        }

        // --- Playlist and Import ---

        importFile.addEventListener('change', (e) => {
            const files = e.target.files;
            let firstSongLoaded = playlist.length === 0;
            
            for (const file of files) {
                playlist.push(file);
                const li = document.createElement('li');
                li.textContent = file.name;
                li.dataset.index = playlist.length - 1;
                playlistEl.appendChild(li);
            }

            if (firstSongLoaded && playlist.length > 0) {
                loadSong(0);
            }
        });

        function loadSong(index) {
            if (index < 0 || index >= playlist.length) return;

            currentSongIndex = index;
            const file = playlist[index];
            const objectURL = URL.createObjectURL(file);
            
            audioPlayer.src = objectURL;
            songTitle.textContent = file.name;
            
            // Highlight active song in playlist
            document.querySelectorAll('#playlist li').forEach(li => {
                li.classList.remove('active');
                if (li.dataset.index == index) {
                    li.classList.add('active');
                }
            });
        }

        // Play song from playlist on click
        playlistEl.addEventListener('click', (e) => {
            if (e.target.tagName === 'LI') {
                const index = e.target.dataset.index;
                loadSong(index);
                audioPlayer.play();
                playPauseBtn.textContent = 'Pause';
            }
        });

        // Search Bar
        searchBar.addEventListener('keyup', (e) => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('#playlist li').forEach(li => {
                if (li.textContent.toLowerCase().includes(query)) {
                    li.style.display = 'block';
                } else {
                    li.style.display = 'none';
                }
            });
        });

        // When song ends, play next (if not looping)
        audioPlayer.addEventListener('ended', () => {
            if (audioPlayer.loop) return; // If looping, it will restart automatically
            
            if (currentSongIndex < playlist.length - 1) {
                loadSong(currentSongIndex + 1);
                audioPlayer.play();
            } else {
                // Reached end of playlist
                loadSong(0); // Go back to first song
                playPauseBtn.textContent = 'Play';
            }
        });

        /* --- Advanced Web Audio API Setup --- */

        // 1. Create AudioContext
        // We must create this *after* a user gesture (like 'play')
        let audioContext;
        let sourceNode;
        let isAudioContextSetup = false;

        // 2. Create nodes (placeholders)
        let gainNode;
        const filters = {};

        function setupAudioContext() {
            if (isAudioContextSetup) return;

            audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // 3. Create nodes
            gainNode = audioContext.createGain(); // Main volume/gain

            // Create 5 BiquadFilterNodes for the 5-band EQ
            filters.low = audioContext.createBiquadFilter();
            filters.lowMid = audioContext.createBiquadFilter();
            filters.mid = audioContext.createBiquadFilter();
            filters.highMid = audioContext.createBiquadFilter();
            filters.high = audioContext.createBiquadFilter();
            filters.superHigh = audioContext.createBiquadFilter(); // --- NEW ---

            // 4. Set filter properties
            filters.low.type = 'lowshelf';
            filters.low.frequency.value = 60;

            filters.lowMid.type = 'peaking';
            filters.lowMid.frequency.value = 250;

            filters.mid.type = 'peaking';
            filters.mid.frequency.value = 1000; // 1kHz

            filters.highMid.type = 'peaking';
            filters.highMid.frequency.value = 4000; // 4kHz

            filters.high.type = 'peaking'; // --- CHANGED from highshelf
            filters.high.frequency.value = 10000; // 10kHz
            
            // --- NEW ---
            filters.superHigh.type = 'highshelf'; 
            filters.superHigh.frequency.value = 16000; // 16kHz
            // --- END NEW ---

            // 5. Connect the graph:
            // source -> gain -> low -> lowMid -> mid -> highMid -> high -> superHigh -> destination
            sourceNode = audioContext.createMediaElementSource(audioPlayer);
            sourceNode.connect(gainNode);
            gainNode.connect(filters.low);
            filters.low.connect(filters.lowMid);
            filters.lowMid.connect(filters.mid);
            filters.mid.connect(filters.highMid);
            filters.highMid.connect(filters.high);
            filters.high.connect(filters.superHigh); // --- NEW ---
            filters.superHigh.connect(audioContext.destination); // --- CHANGED ---

            isAudioContextSetup = true;
        }

        // 5. Connect the audio element to the graph
        // We do this the first time the user hits 'play'
        audioPlayer.addEventListener('play', setupAudioContext);

        // 6. Connect HTML sliders to the filter/gain nodes
        document.getElementById('gain').addEventListener('input', (e) => {
            if (!gainNode) return;
            const db = parseFloat(e.target.value);
            // Convert Decibels to linear amplitude
            gainNode.gain.value = Math.pow(10, db / 20); 
        });

        document.getElementById('low').addEventListener('input', (e) => {
            if (filters.low) filters.low.gain.value = e.target.value;
        });
        document.getElementById('low-mid').addEventListener('input', (e) => {
            if (filters.lowMid) filters.lowMid.gain.value = e.target.value;
        });
        document.getElementById('mid').addEventListener('input', (e) => {
            if (filters.mid) filters.mid.gain.value = e.target.value;
        });
        document.getElementById('high-mid').addEventListener('input', (e) => {
            if (filters.highMid) filters.highMid.gain.value = e.target.value;
        });
        document.getElementById('high').addEventListener('input', (e) => {
            if (filters.high) filters.high.gain.value = e.target.value;
        });
        
        // --- NEW ---
        document.getElementById('super-high').addEventListener('input', (e) => {
            if (filters.superHigh) filters.superHigh.gain.value = e.target.value;
        });
        // --- END NEW ---

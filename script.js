const audio = document.getElementById("audio");
const songName = document.getElementById("song-name");
const playPauseBtn = document.getElementById("play-pause");
const progressBar = document.getElementById("progress-bar");

const queueList = document.getElementById("queue-list");
const playAllBtn = document.getElementById("play-all");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");


let currentSong = null;
let isPlaying = false;

// Card click → play song
document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", () => {
        const song = card.getAttribute("data-song");
        const title = card.querySelector("h2").innerText;

        if (song) {
            audio.src = song;
            audio.play();
            songName.textContent = title;
            isPlaying = true;
            playPauseBtn.innerHTML = `<img style="width:30px;" src="/Svg Files/pause.svg" alt="Pause">`;
            currentSong = song;
        }
    });
});

// Play / Pause button
playPauseBtn.addEventListener("click", () => {
    if (!currentSong) return; // agar song load hi nahi hua

    if (isPlaying) {
        audio.pause();
        playPauseBtn.innerHTML = `<img style="width:30px;" src="/Svg Files/play.svg" alt="Play">`;
    } else {
        audio.play();
        playPauseBtn.innerHTML = `<img style="width:30px;" src="/Svg Files/pause.svg" alt="Pause">`;
    }
    isPlaying = !isPlaying;
});

// Update progress bar
audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        progressBar.value = (audio.currentTime / audio.duration) * 100;
    }
});

// Seek song position
progressBar.addEventListener("input", () => {
    if (audio.duration) {
        audio.currentTime = (progressBar.value / 100) * audio.duration;
    }
});



const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");

// Function to format time (sec → min:sec)
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

// Update duration when song loads
audio.addEventListener("loadedmetadata", () => {
    durationEl.textContent = formatTime(audio.duration);
});

// Update current time + progress bar
audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        progressBar.value = (audio.currentTime / audio.duration) * 100;
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }
});






const rewindBtn = document.getElementById("rewind");
const forwardBtn = document.getElementById("forward");

// Rewind 10 seconds
rewindBtn.addEventListener("click", () => {
    if (audio.currentTime > 10) {
        audio.currentTime -= 10;
    } else {
        audio.currentTime = 0; // agar 10s se kam play hua hai to start pe le aao
    }
});

// Forward 10 seconds
forwardBtn.addEventListener("click", () => {
    if (audio.currentTime + 10 < audio.duration) {
        audio.currentTime += 10;
    } else {
        audio.currentTime = audio.duration; // agar end ke paas hai to last pe le jao
    }
});





let queueSongs = []; // {title, song}
let currentQueueIndex = -1;

// Helper: play song
function playSong(song, title) {
    audio.src = song;
    audio.play();
    songName.textContent = title;
    isPlaying = true;
    playPauseBtn.innerHTML = `<img style="width:30px;" src="/Svg Files/pause.svg" alt="Pause">`;
    currentSong = song;
}

// Add to queue (from card play button)
document.querySelectorAll(".card .play").forEach(playBtn => {
    playBtn.addEventListener("click", (e) => {
        e.stopPropagation();

        const card = playBtn.closest(".card");
        const song = card.getAttribute("data-song");
        const title = card.querySelector("h2").innerText;

        // ✅ Duplicate check
        if (queueSongs.some(item => item.song === song)) {
            return; // skip if already in queue
        }

        // Add to array
        queueSongs.push({ title, song });

        // Add to UI
        const li = document.createElement("li");
        li.innerHTML = `
          <span>${title}</span>
          <button class="remove-btn">✖</button>
        `;
        li.setAttribute("data-song", song);
        queueList.appendChild(li);

        // Click on song name → play
        li.querySelector("span").addEventListener("click", () => {
            currentQueueIndex = queueSongs.findIndex(item => item.song === song);
            playSong(song, title);
        });

        // Remove button click
        li.querySelector(".remove-btn").addEventListener("click", (ev) => {
            ev.stopPropagation();
            li.remove();
            queueSongs = queueSongs.filter(item => item.song !== song);

            // Agar removed song hi chal raha tha
            if (currentSong === song) {
                audio.pause();
                songName.textContent = "No song playing";
                currentSong = null;
                isPlaying = false;
                playPauseBtn.innerHTML = `<img style="width:30px;" src="/Svg Files/play.svg" alt="Play">`;
            }
        });
    });
});

// Play All button
playAllBtn.addEventListener("click", () => {
    if (queueSongs.length > 0) {
        currentQueueIndex = 0;
        playSong(queueSongs[currentQueueIndex].song, queueSongs[currentQueueIndex].title);
    }
});

// Next button
nextBtn.addEventListener("click", () => {
    if (queueSongs.length > 0) {
        currentQueueIndex++;
        if (currentQueueIndex >= queueSongs.length) {
            currentQueueIndex = 0;
        }
        playSong(queueSongs[currentQueueIndex].song, queueSongs[currentQueueIndex].title);
    }
});

// Previous button
prevBtn.addEventListener("click", () => {
    if (queueSongs.length > 0) {
        currentQueueIndex--;
        if (currentQueueIndex < 0) {
            currentQueueIndex = queueSongs.length - 1;
        }
        playSong(queueSongs[currentQueueIndex].song, queueSongs[currentQueueIndex].title);
    }
});

// Auto-play next when song ends
audio.addEventListener("ended", () => {
    if (queueSongs.length > 0) {
        currentQueueIndex++;
        if (currentQueueIndex >= queueSongs.length) {
            currentQueueIndex = 0; // loop
        }
        playSong(queueSongs[currentQueueIndex].song, queueSongs[currentQueueIndex].title);
    }
});
const volumeSlider = document.getElementById("volume");
const speedSelect = document.getElementById("speed");

// Volume control
volumeSlider.addEventListener("input", () => {
    audio.volume = volumeSlider.value; // 0.0 → mute, 1.0 → full
});

// Speed control
speedSelect.addEventListener("change", () => {
    audio.playbackRate = speedSelect.value; // 0.5x, 1x, 1.5x, etc.
});

var Recorder = {
    filename: 'registro.wav',
    recording: false,
    mediaRecorder: null,
    chunks: [],

    isSupported: function () {
        return typeof MediaRecorder !== 'undefined';
    },

    start: function () {
        if (this.recording || !this.isSupported()) return;

        AudioEngine.resume();

        if (!AudioEngine.recDest) {
            alert('Audio no disponible.');
            return;
        }

        var stream = AudioEngine.recDest.stream;
        var options = {};

        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) {
            options.mimeType = 'audio/webm';
        }

        this.chunks = [];
        this.mediaRecorder = new MediaRecorder(stream, options);

        var self = this;

        this.mediaRecorder.ondataavailable = function (e) {
            if (e.data && e.data.size > 0) {
                self.chunks.push(e.data);
            }
        };

        this.mediaRecorder.onstop = function () {
            self._finish();
        };

        this.mediaRecorder.start(250);
        this.recording = true;
    },

    stop: function () {
        if (!this.recording || !this.mediaRecorder) return;

        this.recording = false;

        try {
            this.mediaRecorder.stop();
        } catch (e) {}
    },

    _finish: function () {
        if (!AudioEngine.ctx) {
            alert('Audio no disponible.');
            return;
        }

        var mime = this.mediaRecorder && this.mediaRecorder.mimeType ? this.mediaRecorder.mimeType : 'audio/webm';
        var blob = new Blob(this.chunks, { type: mime });

        blob.arrayBuffer()
            .then(function (arrayBuffer) {
                return AudioEngine.ctx.decodeAudioData(arrayBuffer);
            })
            .then(function (audioBuffer) {
                var rate = +document.getElementById('rec-rate').value;
                if (!rate || rate === audioBuffer.sampleRate) return audioBuffer;
                var off = new OfflineAudioContext(audioBuffer.numberOfChannels, Math.ceil(audioBuffer.duration * rate), rate);
                var src = off.createBufferSource();
                src.buffer = audioBuffer;
                src.connect(off.destination);
                src.start();
                return off.startRendering();
            })
            .then(function (buffer) {
                var wavBlob = encodeWav(buffer);
                downloadBlob(wavBlob, Recorder.filename);
            })
            .catch(function (err) {
                console.error(err);
                alert('No se pudo generar el archivo WAV.');
            });
    }
};

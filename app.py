
from flask import Flask, render_template, jsonify
from vosk import Model, KaldiRecognizer
import sounddevice as sd
import json
import threading
import queue

app = Flask(__name__)

sales = []
voice_queue = queue.Queue()
listening = False

print("Loading offline Vosk model...")

model = Model("english_model")
recognizer = KaldiRecognizer(model, 16000)

print("VoiceShop is ready!")


def voice_listener():

    def callback(indata, frames, time, status):

        if listening:
            if recognizer.AcceptWaveform(bytes(indata)):
                result = json.loads(recognizer.Result())
                spoken_text = result.get("text", "")

                if spoken_text:
                    print("You said:", spoken_text)
                    voice_queue.put(spoken_text)

    with sd.RawInputStream(
        samplerate=16000,
        blocksize=8000,
        dtype="int16",
        channels=1,
        callback=callback
    ):
        while True:
            sd.sleep(100)


@app.route("/")
def home():
    return render_template("index.html", sales=sales)


@app.route("/start-listening")
def start_listening():
    global listening
    listening = True
    return jsonify({"status": "listening"})


@app.route("/stop-listening")
def stop_listening():
    global listening
    listening = False
    return jsonify({"status": "stopped"})


@app.route("/voice-result")
def voice_result():

    if not voice_queue.empty():
        return jsonify({"text": voice_queue.get()})

    return jsonify({"text": ""})


if __name__ == "__main__":

    thread = threading.Thread(
        target=voice_listener,
        daemon=True
    )

    thread.start()

    app.run(debug=True, use_reloader=False)

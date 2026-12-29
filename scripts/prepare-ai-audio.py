"""Master original AI-generated recordings for the existing Web Audio player.

Supply the seven named score WAVs, four timed Foley reels, and monster-death.wav in a directory.
The source WAVs are preserved. NumPy and FFmpeg are required.
"""
import argparse
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

MUSIC = ("title", "village", "road", "estuary", "level", "combat", "boss")
REELS = {
    "steps": (2, ("step", "step-stone-2", "step-stone-3", "step-earth-1", "step-earth-2", "step-earth-3")),
    "weapons": (2, ("slash-1", "slash-2", "slash-3", "slash-4", "hit")),
    "magic": (2, ("frost", "heal", "fracture")),
    "interactions": (3, ("gate", "reward", "meridian-bronze", "meridian-glass", "meridian-stone")),
}
RATE = 48000
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "audio"


def decode(path, channels):
    data = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path),
        "-f", "f32le", "-ac", str(channels), "-ar", str(RATE), "-"])
    return np.frombuffer(data, dtype="<f4").reshape(-1, channels).copy()


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)))


def peak(x):
    return float(np.max(np.abs(x)))


def active_bounds(x, relative=0.035, absolute=0.0007):
    n = RATE // 100
    envelope = np.sqrt(np.mean(x[:len(x)//n*n].reshape(-1,n,x.shape[1])**2, axis=(1,2)))
    indices = np.flatnonzero(envelope > max(absolute, float(envelope.max())*relative))
    if not len(indices):
        raise ValueError("No sound in requested cue")
    return max(0,int(indices[0])*n-n), min(len(x),(int(indices[-1])+2)*n)


def fade(x, start=0.005, end=0.05):
    n = min(len(x)//3, int(start*RATE))
    m = min(len(x)//3, int(end*RATE))
    if n: x[:n] *= np.linspace(0,1,n)[:,None]
    if m: x[-m:] *= np.linspace(1,0,m)[:,None]
    return x


def master(x, target, limit):
    x -= np.mean(x, axis=0)
    x *= min(target / max(rms(x),1e-8), limit / max(peak(x),1e-8))
    return x


def encode(name, x, work, music):
    wav = work / (name + ".wav")
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((x.clip(-1,1)*32767).astype("<i2").tobytes())
    result = {"seconds":len(x)/RATE,"sample_rate":RATE,"channels":x.shape[1],
              "peak":peak(x),"rms":rms(x),"renderer":"AI audio synthesis"}
    if music:
        result.update(loop_seconds=len(x)/RATE,seam_jump=peak(x[0]-x[-1]))
    for ext, codec, options in [
        ("ogg", "libopus", ["-b:a","112k" if music else "48k","-vbr","on"]),
        ("m4a", "aac", ["-b:a","112k" if music else "64k","-movflags","+faststart"]),
    ]:
        dest=OUT / f"{name}.{ext}"
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(wav),"-c:a",codec,*options,str(dest)],check=True)
        decoded=decode(dest,x.shape[1])
        if abs(len(decoded)-len(x))/RATE > .055 or peak(decoded)>=.99 or rms(decoded)<.008:
            raise ValueError(f"{name}.{ext} failed decoding/level/duration check")
        result.setdefault("decoded_peaks",{})[ext]=peak(decoded)
    return result


def monster_death(path, work):
    x=decode(path,1)
    start,end=active_bounds(x,relative=.02,absolute=.0008)
    return encode("monster-death", master(fade(x[start:end],end=.065),.105,.62),work,False)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources",type=Path)
    args=parser.parse_args()
    manifest={"sample_rate":RATE,"music":{},"effects":{},"source":"Original AI-generated recordings; edited for in-game loops and cues"}
    with tempfile.TemporaryDirectory() as tmp:
        work=Path(tmp)
        for name in MUSIC:
            x=decode(args.sources/f"{name}.wav",2)
            start,end=active_bounds(x,relative=.02,absolute=.001)
            x=x[start:end]
            # Wrap the source with a short overlap; the final sample connects
            # to the beginning exactly as it did in the unedited recording.
            n=int(RATE*(.55 if name in ("boss","combat","road") else 1.4))
            ramp=(.5-.5*np.cos(np.linspace(0,np.pi,n))).astype(np.float32)[:,None]
            x=np.concatenate((x[-n:]*(1-ramp)+x[:n]*ramp,x[n:-n]),axis=0)
            x=master(x,.12,.72)
            manifest["music"][name]=encode(name,x,work,True)
        for reel,(spacing,cues) in REELS.items():
            source=decode(args.sources/f"{reel}.wav",1)
            for i,name in enumerate(cues):
                x=source[i*spacing*RATE:(i+1)*spacing*RATE].copy()
                start,end=active_bounds(x)
                if reel=="steps":
                    start,_=active_bounds(x,relative=.12,absolute=.001)
                # The generated healing cue starts late, and the bronze
                # resonance leaks into the start of the next glass cue.
                if name=="heal": start=max(start,int(.94*RATE))
                if name=="meridian-glass": start=max(start,int(.24*RATE))
                x=x[start:end]
                if reel=="steps":
                    # Preserve the individual footfall and keep it shorter than
                    # the walking cadence. A brief tail pad avoids clipping quiet steps.
                    duration=int(RATE*.43)
                    x=x[:duration]
                    x=fade(x,end=.045)
                    x=np.pad(x,((0,max(0,duration-len(x))),(0,0)))
                    x=master(x,.052,.25 if name.startswith("step-earth") else .28)
                else:
                    x=fade(x,end=.07)
                    x=master(x,.12 if reel=="weapons" else .13,.68 if reel=="weapons" else .62)
                manifest["effects"][name]=encode(name,x,work,False)
        manifest["effects"]["monster-death"]=monster_death(args.sources/"monster-death.wav",work)
    (OUT/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
    print("Mastered",len(manifest["music"]),"scores and",len(manifest["effects"]),"effects")


if __name__=="__main__":
    main()

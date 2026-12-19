"""Procedural mono 48 kHz PCM. No samples, network or workstation state."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write

OUT = Path(__file__).resolve().parents[1] / "public" / "sfx"
OUT.mkdir(exist_ok=True, parents=True)
SR = 48000
rng = np.random.default_rng(1328)

def clock(sec):
    return np.arange(round(sec * SR)) / SR

def wave(hz, t):
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(hz, t.shape)) / SR)

def noise(t, band):
    return sosfilt(butter(3, band, "bandpass", fs=SR, output="sos"), rng.normal(size=len(t)))

def save(name, x, db, loop=False):
    if not loop:
        edge = min(120, len(x)//15)
        x[:edge] *= np.linspace(0, 1, edge)
        x[-edge:] *= np.linspace(1, 0, edge)
    x = x / np.max(np.abs(x)) * 10**(db / 20)
    write(OUT / (name + ".wav"), SR, np.round(32767 * x).astype("<i2"))

t = clock(.22)
u = t / .22
save("whoosh", (noise(t, [340, 1200]) * (1-u) + noise(t, [1100, 3700]) * u*.42) * np.sin(np.pi*u)**2.6, -16)
t = clock(.08)
save("pop", wave(340 + 320*(1-np.exp(-42*t)), t) * np.sin(np.pi*t/.08)**1.6 * np.exp(-20*t), -18)
t = clock(.03)
save("click", (noise(t,[1800,6000]) + .33*wave(1440,t))*np.exp(-178*t), -17)
t = clock(.45)
save("sub_boom", (wave(44+99*np.exp(-25*t),t)+.24*wave(89+103*np.exp(-18*t),t))*np.exp(-9*t)*(1-np.exp(-310*t)), -9)
t = clock(.35)
save("chime", sum(a*wave(h,t)*np.exp(-d*t) for a,h,d in [(1,880,12),(.37,1320,15),(.15,2202,20)])*(1-np.exp(-310*t)), -17)
# Integer FFT bins make the bed periodic, including the noise component.
t = clock(30)
freq = np.fft.rfftfreq(len(t),1/SR)
bins = np.exp(-((freq-180)/105)**2) * np.exp(2j*np.pi*rng.random(len(freq)))
bins[freq<52] = 0
air = np.fft.irfft(bins)
bed = air/air.std()*.24 + sum(a*np.sin(2*np.pi*h*t+np.sin(2*np.pi*n*t/30)*.42) for a,h,n in [(1,73.4,3),(.52,110,2),(.32,146.8,5),(.19,220,7)])
save("ambient_bed",bed,-32,True)

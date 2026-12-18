"""Compress portfolio reels for the web + build the 16:9 background showreel.
Run: python make_videos.py   (outputs into site/assets/video)"""
import random, subprocess, json
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "site" / "assets" / "video"
OUT.mkdir(parents=True, exist_ok=True)
SL = "E:/1 SL Editz/Client/Saloni Khanna"
DL = "C:/Users/minmo/Downloads/Portfolio Template/Raw"

REELS = {  # key: source file
    "sexetalks_8.9M": f"{SL}/1709/Reel 4/Saloni Reel 4 Before You have Sex Know This V_01.mp4",
    "sexetalks_4.9M": str(ROOT / "src_videos/sexetalks_4.9M.mp4"),
    "sexetalks_3.3M": str(ROOT / "src_videos/sexetalks_3.3M.mp4"),
    "sexetalks_2.1M": f"{SL}/1709/Reel 3/Reel 3_Is Pain During Sex Normal_V_01.mp4",
    "sexetalks_2M": f"{SL}/2810/Video 02/5 Things to Check_V_01.mp4",
    "sexetalks_1.1M": f"{SL}/1709/Reel 07/Reel 7 Oral Sex V_01.mp4",
    "apoorva_119K": f"{DL}/Reel 16 Final Edited VIdeo.mp4",
    "candice_56K": str(ROOT / "src_videos/candice_56K.mkv"),
    "kavisha_15K": "E:/1 SL Editz/Client/Kavisha/Astra Reel/Astra Reel V_03.mp4",
}
SCALE = "scale=540:960:force_original_aspect_ratio=increase,crop=540:960,setsar=1"


def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", f]).decode())


def web(src, dst, extra=()):
    run(["-i", src, *extra, "-vf", SCALE + ",fps=30", "-c:v", "libx264", "-crf", "28", "-preset", "slow",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(dst)])


durations = {}
for key, src in REELS.items():
    durations[key] = dur(src)
    if not (OUT / f"{key}.mp4").exists():
        web(src, OUT / f"{key}.mp4")
    run(["-ss", "2", "-i", str(OUT / f"{key}.mp4"), "-frames:v", "1", "-q:v", "4", str(OUT / f"{key}.jpg")])
    print("done", key)

# before/after: Apoorva raw matched the edit 1:1 (see Portfolio_Template/projects/02_apoorva_119K)
web(f"{DL}/Reel 16 Raw.mp4", OUT / "ba_raw.mp4", ["-t", "28.35", "-an"])
web(f"{DL}/Reel 16 Final Edited VIdeo.mp4", OUT / "ba_edit.mp4", ["-t", "28.35"])

# showreel: 3 vertical columns, 12 cuts of 2.5 s each (30 s), muted, loops in the hero
random.seed(7)
keys = list(REELS)
cols = []
inputs, filters, n = [], [], 0
for c in range(3):
    segs = []
    for i in range(12):
        k = keys[(i * 3 + c * 4) % len(keys)]
        t = round(random.uniform(3, durations[k] - 6), 2)
        inputs += ["-ss", str(t), "-t", "2.5", "-i", str(OUT / f"{k}.mp4")]
        filters.append(f"[{n}:v]scale=405:720,setsar=1,fps=30,trim=duration=2.5,setpts=PTS-STARTPTS[v{n}]")
        segs.append(f"[v{n}]")
        n += 1
    filters.append(f"{''.join(segs)}concat=n=12:v=1:a=0[c{c}]")
filters.append("[c0][c1][c2]hstack=3,pad=1280:720:(ow-iw)/2:0:black[out]")
run([*inputs, "-filter_complex", ";".join(filters), "-map", "[out]", "-c:v", "libx264", "-crf", "30",
     "-preset", "slow", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", str(OUT / "showreel.mp4")])
run(["-i", str(OUT / "showreel.mp4"), "-frames:v", "1", "-q:v", "5", str(OUT / "showreel.jpg")])

json.dump(durations, open(ROOT / "durations.json", "w"), indent=1)  # kept outside site/ so it is not uploaded
print("all done")

#!/usr/bin/env python3
"""Makes a student's testimonial video for the site, with the subtitles in the picture.

  python3 tools/make-testimonial.py original.mov assets/testimonials/full-name.vtt assets/testimonials/full-name.mp4 [crop]

A square or wide video keeps its middle 2:3. To choose the part yourself, for example when the face is low
in the picture and the words would cover it, add the crop as width:height:x:y in the original's pixels, such as 400:600:445:120.

The words are part of the picture because phones differ in whether they show separate subtitles,
and an iPhone refused videos that had a subtitle track. Needs ffmpeg with libass, and the font Inter.
"""
import json, os, re, subprocess, sys, tempfile

source, vtt, target = sys.argv[1:4]
info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_side_data=rotation", "-of", "json", source]))["streams"][0]
w, h = info["width"], info["height"]
if any(abs(int(d.get("rotation", 0))) % 180 == 90 for d in info.get("side_data_list", [])):
    w, h = h, w  # a phone video stored sideways; ffmpeg turns it upright before the crop
crop = ""
if len(sys.argv) > 4:
    w, h = map(int, sys.argv[4].split(":")[:2])
    crop = f"crop={sys.argv[4]},"
elif h < w * 1.5:  # a square or wide video: keep the middle 2:3, or the words would be cut off at the sides
    w = int(h / 1.5) // 2 * 2
    crop = f"crop={w}:{h},"
W = 720
H = round(h * W / w / 8) * 8
SHOWN = 1080  # the Home page shows the middle 2:3 of the picture; the words stay inside it, above the player's buttons
margin = max(0, (H - SHOWN) // 2) + 185


def stamp(t):
    s = 0
    for part in t.split(":"):
        s = s * 60 + float(part)
    return f"{int(s // 3600)}:{int(s // 60 % 60):02d}:{s % 60:05.2f}"


ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: D,Inter,50,&H00FFFFFF,&H00FFFFFF,&H00141414,&H00141414,1,0,0,0,100,100,0,0,1,5,0,2,36,36,{margin},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open(vtt, encoding="utf-8") as f:
    for m in re.finditer(r"([\d:.]+) --> ([\d:.]+).*\n((?:.+\n?)+)", f.read()):
        ass += f"Dialogue: 0,{stamp(m[1])},{stamp(m[2])},D,,0,0,0,," + m[3].strip().replace("\n", "\\N") + "\n"

with tempfile.TemporaryDirectory() as d:
    with open(os.path.join(d, "words.ass"), "w", encoding="utf-8") as f:
        f.write(ass)
    # A plain format that every phone accepts: H.264 Main, no B-frames, steady 30 frames a second, nothing but picture and sound.
    subprocess.check_call([
        "ffmpeg", "-v", "error", "-y", "-i", os.path.abspath(source), "-map", "0:v:0", "-map", "0:a:0", "-map_metadata", "-1", "-map_chapters", "-1",
        "-vf", f"{crop}scale={W}:{H}:flags=lanczos,setsar=1,fps=30,ass=words.ass,format=yuv420p",
        "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-profile:v", "main", "-level:v", "3.1", "-bf", "0", "-g", "60",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100:async=1:first_pts=0", "-ac", "2", "-c:a", "aac", "-b:a", "96k",
        "-shortest", "-brand", "mp42", "-movflags", "+faststart", os.path.abspath(target)], cwd=d)

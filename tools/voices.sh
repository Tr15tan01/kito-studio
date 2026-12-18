#!/bin/bash
# Usage: tools/voices.sh episodes/<name>   -> synthesizes voice/*.mp3 + voice/manifest.json from lines.json
set -e
EP=$1; T=$(dirname $0)/tts; P=$T/piper_linux_x86_64/piper/piper
declare -A MODEL=( [kito]=$T/voice-en-us-ryan-high/en-us-ryan-high.onnx [boss]=$T/voice-en-us-libritts-high/en-us-libritts-high.onnx [sales]=$T/voice-en-us-libritts-high/en-us-libritts-high.onnx [narr]=$T/voice-en-us-libritts-high/en-us-libritts-high.onnx [man]=$T/voice-en-us-libritts-high/en-us-libritts-high.onnx [woman]=$T/voice-en-us-libritts-high/en-us-libritts-high.onnx )
declare -A SPK=( [kito]=0 [boss]=498 [sales]=42 [man]=90 [woman]=100 [narr]=186 )
mkdir -p $EP/voice; echo "{" > $EP/voice/manifest.json; first=1
python3 -c "import json,sys;[print('\t'.join(map(str,l))) for l in json.load(open('$EP/lines.json'))]" | while IFS=$'\t' read id who text ls; do
  echo "$text" | $P -m ${MODEL[$who]} -s ${SPK[$who]} --length_scale $ls --sentence_silence 0.15 -f /tmp/v_$id.wav >/dev/null 2>&1
  ffmpeg -nostdin -loglevel error -y -i /tmp/v_$id.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5" -ar 44100 -ac 1 -b:a 128k $EP/voice/$id.mp3
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $EP/voice/$id.mp3)
  [ $first = 1 ] && first=0 || echo "," >> $EP/voice/manifest.json
  printf '"%s":%.3f' $id $d >> $EP/voice/manifest.json
  echo "$id $who $d  $text"
done
echo "}" >> $EP/voice/manifest.json

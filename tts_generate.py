"""
TTS 음성 생성 스크립트
- scenes.json의 모든 narration을 reference.mp3 기반 voice clone으로 생성
- 생성 후 각 wav 파일의 재생 시간을 측정하여 scenes.json에 audioDuration 추가
- TTS 전 한글 변환 안전장치 포함 (영문/숫자 → 한글 발음)

사용법: python tts_generate.py
conda 환경: C:/Users/xxx/miniconda3/envs/qwen3-tts/python.exe tts_generate.py
"""

import json
import os
import re
import subprocess
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

import torch
import soundfile as sf
from qwen_tts import Qwen3TTSModel


# === 설정 ===
REFERENCE_AUDIO = "reference.mp3"
SCENES_JSON = "src/data/scenes.json"
OUTPUT_DIR = "public/audio"

# VRAM 6GB 이상: 1.7B, 미만: 0.6B
MODEL_NAME = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
# MODEL_NAME = "Qwen/Qwen3-TTS-12Hz-0.6B-Base"  # VRAM 부족 시 주석 해제


# === 한글 변환 안전장치 ===
# narration 작성 시 놓친 영문/숫자를 TTS 직전에 한글로 변환

KOREAN_DIGITS = {
    "0": "영", "1": "일", "2": "이", "3": "삼", "4": "사",
    "5": "오", "6": "육", "7": "칠", "8": "팔", "9": "구",
}

UNITS_MAP = {
    "%": "퍼센트", "$": "달러", "€": "유로", "¥": "엔",
    "£": "파운드", "₩": "원", "°": "도", "km": "킬로미터",
    "kg": "킬로그램", "GB": "기가바이트", "MB": "메가바이트",
    "TB": "테라바이트", "mm": "밀리미터", "cm": "센티미터",
}

COMMON_ABBREV = {
    "AI": "에이아이", "CEO": "씨이오", "CTO": "씨티오",
    "CFO": "씨에프오", "API": "에이피아이", "UI": "유아이",
    "UX": "유엑스", "IT": "아이티", "IoT": "아이오티",
    "USB": "유에스비", "GPS": "지피에스", "VR": "브이알",
    "AR": "에이알", "MR": "엠알", "XR": "엑스알",
    "B2B": "비투비", "B2C": "비투씨", "SaaS": "사스",
    "KPI": "케이피아이", "ROI": "알오아이", "ESG": "이에스지",
    "GDP": "지디피", "IMF": "아이엠에프", "UN": "유엔",
    "NATO": "나토", "WSOP": "더블유에스오피", "MVP": "엠브이피",
    "R&D": "알앤디", "M&A": "엠앤에이", "PR": "피알",
    "HR": "에이치알", "QA": "큐에이", "FAQ": "에프에이큐",
    "PDF": "피디에프", "URL": "유알엘", "SDK": "에스디케이",
    "LLM": "엘엘엠", "GPT": "지피티", "NLP": "엔엘피",
}


def number_to_korean(n_str):
    """숫자 문자열을 한국어로 변환 (기본 변환)"""
    # 소수점 처리
    if "." in n_str:
        parts = n_str.split(".", 1)
        int_part = number_to_korean(parts[0])
        dec_part = "".join(KOREAN_DIGITS.get(c, c) for c in parts[1])
        return f"{int_part}점{dec_part}"

    # 콤마 제거
    n_str = n_str.replace(",", "")
    if not n_str.isdigit():
        return n_str

    n = int(n_str)
    if n == 0:
        return "영"

    units = ["", "만", "억", "조", "경"]
    parts = []
    group_idx = 0

    while n > 0:
        group = n % 10000
        if group > 0:
            group_str = ""
            th = group // 1000
            hu = (group % 1000) // 100
            te = (group % 100) // 10
            on = group % 10

            if th == 1:
                group_str += "천"
            elif th > 1:
                group_str += KOREAN_DIGITS[str(th)] + "천"
            if hu == 1:
                group_str += "백"
            elif hu > 1:
                group_str += KOREAN_DIGITS[str(hu)] + "백"
            if te == 1:
                group_str += "십"
            elif te > 1:
                group_str += KOREAN_DIGITS[str(te)] + "십"
            if on > 0:
                group_str += KOREAN_DIGITS[str(on)]

            parts.append(group_str + units[group_idx])
        group_idx += 1
        n //= 10000

    return "".join(reversed(parts))


def convert_to_korean_phonetic(text):
    """TTS 직전 한글 변환 안전장치"""

    # 1. 영문 약어 변환 (긴 것부터 매칭)
    for eng, kor in sorted(COMMON_ABBREV.items(), key=lambda x: -len(x[0])):
        text = re.sub(rf'\b{re.escape(eng)}\b', kor, text)

    # 2. 단위 기호 변환
    for symbol, kor in UNITS_MAP.items():
        text = text.replace(symbol, f" {kor}")

    # 3. 숫자+단위 패턴 (예: 30퍼센트, 500달러)
    def replace_number_unit(m):
        num = number_to_korean(m.group(1))
        unit = m.group(2) if m.group(2) else ""
        return f"{num}{unit}"

    text = re.sub(r'(\d[\d,.]*)([\uAC00-\uD7A3]*)', replace_number_unit, text)

    # 4. 남은 순수 영문 단어는 그대로 둠 (고유명사일 수 있음)
    # 단, 1~3글자 대문자는 약어로 간주하여 알파벳 읽기
    def spell_out_short_upper(m):
        word = m.group(0)
        if word.isupper() and len(word) <= 4:
            alpha_map = {
                "A": "에이", "B": "비", "C": "씨", "D": "디", "E": "이",
                "F": "에프", "G": "지", "H": "에이치", "I": "아이", "J": "제이",
                "K": "케이", "L": "엘", "M": "엠", "N": "엔", "O": "오",
                "P": "피", "Q": "큐", "R": "알", "S": "에스", "T": "티",
                "U": "유", "V": "브이", "W": "더블유", "X": "엑스", "Y": "와이",
                "Z": "제트",
            }
            return "".join(alpha_map.get(c, c) for c in word)
        return word

    text = re.sub(r'\b[A-Z]{1,4}\b', spell_out_short_upper, text)

    # 5. 공백 정리
    text = re.sub(r'\s+', ' ', text).strip()

    return text


def get_duration(filepath):
    """ffprobe로 wav 재생 시간(초) 측정"""
    try:
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", filepath],
            capture_output=True, text=True, timeout=10,
        )
        return round(float(r.stdout.strip()), 2)
    except Exception:
        # ffprobe 없으면 파일 크기로 추정 (16bit 24kHz mono 기준)
        try:
            size = os.path.getsize(filepath)
            return round(size / (24000 * 2), 2)
        except Exception:
            return 4.0


def main():
    # 사전 확인
    if not os.path.exists(REFERENCE_AUDIO):
        print(f"❌ {REFERENCE_AUDIO} 없음. TTS를 건너뜁니다.")
        sys.exit(1)

    if not os.path.exists(SCENES_JSON):
        print(f"❌ {SCENES_JSON} 없음. Step 2를 먼저 실행하세요.")
        sys.exit(1)

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # 모델 로드
    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if torch.cuda.is_available() else torch.float32
    print(f"디바이스: {device}, 모델: {MODEL_NAME}")
    print("모델 로딩 중...")

    try:
        model = Qwen3TTSModel.from_pretrained(
            MODEL_NAME, device_map=device, dtype=dtype,
        )
    except Exception:
        print("flash_attention_2 실패 → sdpa로 재시도...")
        model = Qwen3TTSModel.from_pretrained(
            MODEL_NAME, device_map=device, dtype=dtype,
            attn_implementation="sdpa",
        )
    print("✅ 모델 로드 완료\n")

    # scenes.json 로드
    with open(SCENES_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    # 각 장면별 음성 생성
    success_count = 0
    fail_count = 0

    for scene in data["scenes"]:
        narration = scene.get("narration", "").strip()
        if not narration:
            continue

        scene_id = scene["id"]
        output_path = os.path.join(OUTPUT_DIR, f"scene_{scene_id}.wav")

        # TTS 직전 한글 변환 안전장치
        narration_kr = convert_to_korean_phonetic(narration)
        if narration_kr != narration:
            print(f"  [변환] {narration[:30]}...")
            print(f"      → {narration_kr[:30]}...")

        print(f"생성 중: scene_{scene_id} - {narration_kr[:40]}...")

        try:
            wavs, sr = model.generate_voice_clone(
                text=narration_kr,
                ref_audio=REFERENCE_AUDIO,
                ref_text="레퍼런스 오디오 텍스트입니다.",
            )
            sf.write(output_path, wavs[0], sr)

            size = os.path.getsize(output_path)
            if size > 0:
                duration = get_duration(output_path)
                scene["audioDuration"] = max(duration, 4.0)  # 최소 4초
                print(f"  ✅ {size:,} bytes, {duration}초")
                success_count += 1
            else:
                print(f"  ❌ 빈 파일")
                fail_count += 1
        except Exception as e:
            print(f"  ❌ 에러: {e}")
            fail_count += 1

    # audioDuration 업데이트된 scenes.json 저장
    with open(SCENES_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"\n{'=' * 50}")
    print(f"TTS 생성 완료: ✅ {success_count}개 성공, ❌ {fail_count}개 실패")
    print(f"scenes.json에 audioDuration 업데이트 완료")
    print(f"{'=' * 50}")


if __name__ == "__main__":
    main()

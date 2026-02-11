"""
TTS 환경 자동 설정 스크립트
- reference.mp3 확인
- qwen-tts 패키지 설치
- Qwen3-TTS 모델 다운로드
- voice clone 테스트

사용법: python tts_setup.py
"""

import subprocess
import sys
import os
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')


def check_reference_audio():
    """① reference.mp3 존재 확인"""
    ref = "reference.mp3"
    if os.path.exists(ref):
        size = os.path.getsize(ref)
        print(f"✅ reference.mp3 발견 ({size:,} bytes)")
        return True
    else:
        print("❌ reference.mp3 없음!")
        print("   프로젝트 루트에 reference.mp3를 넣어주세요.")
        print("   TTS 없이 진행합니다.")
        return False


def install_qwen_tts():
    """② qwen-tts 패키지 확인 및 설치"""
    try:
        from qwen_tts import Qwen3TTSModel
        print("✅ qwen-tts 이미 설치됨")
        return True
    except ImportError:
        print("qwen-tts 미설치 → 설치를 시작합니다...")
        try:
            subprocess.check_call(
                [sys.executable, "-m", "pip", "install", "qwen-tts"],
                stdout=subprocess.DEVNULL,
            )
            print("✅ qwen-tts 설치 완료")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ qwen-tts 설치 실패: {e}")
            print("   수동 설치를 시도하세요: pip install qwen-tts")
            return False


def check_conda_env():
    """기존 conda 환경에 TTS가 설치되어 있는지 확인"""
    home = os.path.expanduser("~")
    for base in ["miniconda3", "anaconda3", "Miniconda3", "Anaconda3"]:
        env_dir = os.path.join(home, base, "envs")
        if os.path.isdir(env_dir):
            for d in os.listdir(env_dir):
                if any(k in d.lower() for k in ["qwen", "tts", "cosy"]):
                    full = os.path.join(env_dir, d)
                    py = os.path.join(
                        full,
                        "Scripts" if os.name == "nt" else "bin",
                        "python",
                    )
                    if os.name == "nt":
                        py += ".exe"
                    if os.path.exists(py):
                        print(f"✅ conda 환경 발견: {d}")
                        print(f"   Python 경로: {py}")
                        return py
    return None


def test_voice_clone():
    """④ reference.mp3로 voice clone 테스트"""
    try:
        import torch
        import soundfile as sf
        from qwen_tts import Qwen3TTSModel

        os.makedirs("public/audio", exist_ok=True)

        device = "cuda:0" if torch.cuda.is_available() else "cpu"
        dtype = torch.bfloat16 if torch.cuda.is_available() else torch.float32

        print(f"디바이스: {device}")
        print("모델 로딩 중... (최초 실행 시 모델 다운로드에 수 분 소요)")

        # flash_attention_2 시도 → 실패 시 sdpa fallback
        try:
            model = Qwen3TTSModel.from_pretrained(
                "Qwen/Qwen3-TTS-12Hz-1.7B-Base",
                device_map=device,
                dtype=dtype,
            )
        except Exception:
            print("flash_attention_2 실패 → sdpa로 재시도...")
            model = Qwen3TTSModel.from_pretrained(
                "Qwen/Qwen3-TTS-12Hz-1.7B-Base",
                device_map=device,
                dtype=dtype,
                attn_implementation="sdpa",
            )

        print("테스트 음성 생성 중...")
        wavs, sr = model.generate_voice_clone(
            text="안녕하세요, 테스트 음성입니다.",
            ref_audio="reference.mp3",
            ref_text="레퍼런스 오디오 텍스트입니다.",
        )
        sf.write("public/audio/test.wav", wavs[0], sr)

        size = os.path.getsize("public/audio/test.wav")
        if size > 0:
            print(f"✅ TTS 테스트 성공! ({size:,} bytes)")
            print("   jake 보이스 클론이 정상 동작합니다.")
            return True
        else:
            print("❌ 출력 파일이 비어있습니다.")
            return False

    except Exception as e:
        print(f"❌ TTS 테스트 실패: {e}")
        print()
        print("해결 방법:")
        print("  - VRAM 부족 시: tts_setup.py에서 모델을 0.6B로 변경")
        print("    Qwen/Qwen3-TTS-12Hz-0.6B-Base")
        print("  - GPU 없음: CPU 모드로 자동 실행 (느림)")
        return False


def main():
    print("=" * 50)
    print("TTS 환경 자동 설정")
    print("=" * 50)
    print()

    # ① reference.mp3 확인
    if not check_reference_audio():
        return False

    print()

    # conda 환경 확인
    conda_python = check_conda_env()
    if conda_python:
        print(f"  → tts_generate.py 실행 시 이 경로를 사용하세요:")
        print(f"    {conda_python} tts_generate.py")
        print()

    # ② qwen-tts 설치
    if not install_qwen_tts():
        if conda_python:
            print(f"  → conda 환경의 qwen-tts를 사용합니다: {conda_python}")
        else:
            print("  → TTS 없이 진행합니다.")
            return False

    print()

    # ④ voice clone 테스트
    success = test_voice_clone()

    print()
    print("=" * 50)
    if success:
        print("✅ TTS 설정 완료! tts_generate.py로 음성을 생성하세요.")
    else:
        print("⚠️ TTS 설정 실패. 음성 없이 영상을 생성합니다.")
    print("=" * 50)

    return success


if __name__ == "__main__":
    main()

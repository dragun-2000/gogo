"""Install / check the local toolchain. Run with a normal Python 3.12.

  py -3.12 setup.py            install everything that is missing
  py -3.12 setup.py --check    only report what is present

Everything lives in %USERPROFILE%\\video-to-3d (override: V3D_HOME).
All downloads come from the projects' own release hosts and are SHA-256 checked.
Windows' own curl.exe is used because it trusts the Windows certificate store
(antivirus HTTPS scanning breaks curl/requests builds with a private CA bundle).
"""
import hashlib, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path

HOME = Path(os.environ.get("V3D_HOME", Path.home() / "video-to-3d"))
DL, TOOLS, MODELS = HOME / "downloads", HOME / "tools", HOME / "models"
WIN = os.name == "nt"
EXE = ".exe" if WIN else ""
VENV_PY = HOME / "venv" / ("Scripts/python.exe" if WIN else "bin/python")
CURL = r"C:\Windows\System32\curl.exe" if WIN else "curl"
BLENDER_V = "4.5.18"
BL = f"https://download.blender.org/release/Blender4.5/blender-{BLENDER_V}"
OPENMVS = ("https://github.com/cdcseacave/openMVS/releases/download/v2.4.0/OpenMVS_Windows_x64.zip",
           "0c31660c15c9ebc4c106873cf67564d9570d404aef7a6403451da1b6178b2167") if WIN else (
           "https://github.com/cdcseacave/openMVS/releases/download/v2.4.0/OpenMVS_Ubuntu_x64.zip",
           "7104ae1ddd6ca38fbca9e0e4a70b20af59e21e0b497eb7181c864fbf38ca8d00")
TSR_SHA = "107cefdc244c39106fa830359024f6a2f1c78871"
TSR_CKPT = ("https://huggingface.co/stabilityai/TripoSR/resolve/main/model.ckpt",
            "429e2c6b22a0923967459de24d67f05962b235f79cde6b032aa7ed2ffcd970ee")
MP = "https://storage.googleapis.com/mediapipe-models"
PIP = ["torch==2.16.0",  # the Windows wheel on PyPI is CPU-only
       "mediapipe==1.5.0", "pycolmap==4.2.1", "rembg==2.0.98", "onnxruntime==1.32.0",
       "opencv-python-headless", "trimesh", "scikit-image", "scipy", "pillow", "truststore",
       "omegaconf==2.3.0", "einops", "transformers<5", "huggingface-hub", "xatlas", "fast-simplification", "rtree", "numba"]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 22), b""):
            h.update(b)
    return h.hexdigest()


def get(url, dest, digest=None):
    dest = Path(dest)
    if dest.exists() and (digest is None or sha(dest) == digest):
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_name(dest.name + ".part")
    print("download", url, flush=True)
    subprocess.run([CURL, "-fsSL", "--retry", "3", "-C", "-", "-o", str(tmp), url], check=True)
    if digest and sha(tmp) != digest:
        tmp.unlink()
        raise SystemExit(f"SHA-256 mismatch for {url}; nothing installed from it")
    tmp.replace(dest)
    return dest


def find(name):
    return next((p for p in TOOLS.rglob(name + EXE) if p.is_file()), None) if TOOLS.exists() else None


def unzip(z, dest):
    if str(z).endswith(".tar.xz"):
        import tarfile
        with tarfile.open(z) as f:
            return f.extractall(dest, filter="tar")
    with zipfile.ZipFile(z) as f:
        f.extractall(dest)


def status():
    ok = {
        "ffmpeg": shutil.which("ffmpeg"), "python venv": VENV_PY.exists() and VENV_PY,
        "blender": find("blender"), "OpenMVS": find("DensifyPointCloud"),
        "pose model": next(iter(MODELS.glob("pose_landmarker_heavy.task")), None),
        "TripoSR code": next(iter(TOOLS.glob("TripoSR-*/tsr/system.py")), None),
        "TripoSR weights": next(iter((MODELS / "triposr").glob("model.ckpt")), None),
        "background model": next(iter((MODELS / "u2net").glob("*.onnx")), None),
    }
    for k, v in ok.items():
        print(f"{'OK     ' if v else 'MISSING'} {k:18} {v or ''}")
    if VENV_PY.exists():
        r = subprocess.run([str(VENV_PY), "-c",
            "import mediapipe,pycolmap,rembg,torch,trimesh,cv2,skimage,transformers;"
            "print('OK      python packages    torch',torch.__version__,'cuda',torch.cuda.is_available())"],
            capture_output=True, text=True)
        print(r.stdout.strip() or "MISSING python packages\n" + r.stderr[-600:])
        ok["pkgs"] = r.returncode == 0
    return all(ok.values())


def install():
    for d in (DL, TOOLS, MODELS):
        d.mkdir(parents=True, exist_ok=True)
    if not shutil.which("ffmpeg"):
        print("ffmpeg missing: run  " + ("winget install Gyan.FFmpeg" if WIN else "sudo apt install ffmpeg"))
    if not VENV_PY.exists():
        subprocess.run([sys.executable, "-m", "venv", str(HOME / "venv")], check=True)
    # the venv's bundled pip predates Windows certificate-store support; upgrade it from outside
    subprocess.run([sys.executable, "-m", "pip", "--python", str(VENV_PY), "install", "-q", "-U", "pip"], check=True)
    pip = [str(VENV_PY), "-m", "pip", "install", "--disable-pip-version-check", "-q"]
    if not WIN:  # the plain Linux wheel drags in CUDA
        subprocess.run(pip + [PIP[0], "--index-url", "https://download.pytorch.org/whl/cpu"], check=True)
    subprocess.run(pip + PIP, check=True)
    if not find("DensifyPointCloud"):
        unzip(get(OPENMVS[0], DL / "OpenMVS.zip", OPENMVS[1]), TOOLS / "OpenMVS")
        if not WIN:  # zip drops the executable bit
            for p in (TOOLS / "OpenMVS").rglob("*"):
                if p.is_file():
                    p.chmod(0o755)
    if not find("blender"):
        sums = get(BL + ".sha256", DL / "blender.sha256").read_text()
        digest = re.search(r"([0-9a-f]{64})\s+\S*" + ("windows-x64\\.zip" if WIN else "linux-x64\\.tar\\.xz"), sums).group(1)
        unzip(get(BL + ("-windows-x64.zip" if WIN else "-linux-x64.tar.xz"), DL / ("blender.zip" if WIN else "blender.tar.xz"), digest), TOOLS)
    get(f"{MP}/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task",
        MODELS / "pose_landmarker_heavy.task")
    if not (TOOLS / f"TripoSR-{TSR_SHA}").exists():
        unzip(get(f"https://codeload.github.com/VAST-AI-Research/TripoSR/zip/{TSR_SHA}",
                  DL / "TripoSR.zip"), TOOLS)
    get("https://huggingface.co/stabilityai/TripoSR/resolve/main/config.yaml", MODELS / "triposr" / "config.yaml")
    get(TSR_CKPT[0], MODELS / "triposr" / "model.ckpt", TSR_CKPT[1])
    get("https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx",
        MODELS / "u2net" / "isnet-general-use.onnx")
    shutil.rmtree(DL, ignore_errors=True)  # archives are only needed once


if __name__ == "__main__":
    if "--check" not in sys.argv:
        install()
    sys.exit(0 if status() else 1)

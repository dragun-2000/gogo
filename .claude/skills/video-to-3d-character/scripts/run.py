"""One entry point; picks the right interpreter for each step.
   py -3.12 run.py {setup|check|analyze|image|single|multi|motion|feet|mocap|animate|compare} ARGS..."""
import os, subprocess, sys
from pathlib import Path
here = Path(__file__).resolve().parent
home = Path(os.environ.get("V3D_HOME", Path.home() / "video-to-3d"))
win = os.name == "nt"
py = home / "venv" / ("Scripts/python.exe" if win else "bin/python")
cmd, args = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
files = dict(analyze="analyze.py", motion="motion.py", single="single_view.py", multi="multi_view.py", compare="compare.py", mocap="mocap.py", feet="feet.py", image="single_view.py")
if cmd in ("setup", "check"):
    c = [sys.executable, here / "setup.py"] + (["--check"] if cmd == "check" else args)
elif cmd == "animate":
    b = next((x for x in (home / "tools").rglob("blender.exe" if win else "blender") if x.is_file()), None)
    if not b:
        sys.exit("Blender not installed: run.py setup")
    c = [b, "-b", "--factory-startup", "--python-exit-code", "1", "-P", here / "animate.py", "--"] + args
elif cmd in files:
    if not py.exists():
        sys.exit("toolchain not installed: run.py setup")
    c = [py, here / files[cmd]] + args
else:
    sys.exit(__doc__)
sys.exit(subprocess.run([str(x) for x in c], env={**os.environ, "PYTHONUTF8": "1", "GLOG_minloglevel": "2"}).returncode)

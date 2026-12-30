# Đường dẫn dùng chung, mọi tệp .sh ở đây tự nạp. Đổi chỗ bằng biến môi trường V3D_HOME (công cụ) và S (thư mục làm việc).
_d="$(cd "$(dirname "${BASH_SOURCE[0]}")" && (pwd -W 2>/dev/null || pwd))"
export CCNV="$_d" GOC="${GOC:-$(cd "$_d/../../../.." && (pwd -W 2>/dev/null || pwd))}" V3D_HOME="${V3D_HOME:-$HOME/video-to-3d}" PYTHONUTF8=1
export S="${S:-$GOC/art-source/mau-8/dung-3d/lam-viec}"; mkdir -p "$S"
case "$(uname -s)" in MINGW*|MSYS*) PYC="$V3D_HOME/venv/Scripts/python.exe"; PYV="$V3D_HOME/venv-draw/Scripts/python.exe"; _b=blender.exe;; *) PYC="$V3D_HOME/venv/bin/python"; PYV="$V3D_HOME/venv-draw/bin/python"; _b=blender;; esac
BLD="$(find "$V3D_HOME/tools" -name "$_b" -type f 2>/dev/null | head -1)"; export PYC PYV BLD

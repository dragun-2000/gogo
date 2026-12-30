// Lấy nguồn hình (tranh, khối gốc, khung xương) từ nhánh nguon-hinh về art-source/. Chỉ cần khi sửa hình 3D; chơi và sửa game không cần.
import {execFileSync} from 'node:child_process';
import {existsSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const GOC = fileURLToPath(new URL('../../', import.meta.url)), DICH = path.join(GOC, 'art-source');
const git = (...a) => execFileSync('git', a, {cwd: GOC, stdio: 'inherit'});
if (existsSync(path.join(DICH, '.git'))) {
  execFileSync('git', ['pull', '--ff-only'], {cwd: DICH, stdio: 'inherit'});
} else {
  if (existsSync(DICH) && readdirSync(DICH).length) throw Error('Đã có thư mục art-source/ với tệp bên trong. Đổi tên nó rồi chạy lại, sau đó chép phần cần giữ vào.');
  git('fetch', 'origin', '+refs/heads/nguon-hinh:refs/remotes/origin/nguon-hinh');
  git('worktree', 'prune');
  git('worktree', 'add', '-B', 'nguon-hinh', 'art-source', 'origin/nguon-hinh');
}
console.log('Nguồn hình ở', DICH);

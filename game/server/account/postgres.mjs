// Kho tài khoản trên Postgres, dùng khi có DATABASE_URL (mật khẩu có thể để riêng trong PGPASSWORD).
// Mọi bảng nằm trong lược đồ "lac_hong", tự tạo lúc mở máy chủ lần đầu, nên dùng chung được database với ứng dụng khác mà không đụng bảng của họ.
//   tai_khoan: cột riêng cho thứ hay tra; phần còn lại (anh hùng, chỗ đứng, lượt truy cập) nằm trong cột "them"
//   phien:     mã phiên đã băm; xóa tài khoản thì phiên mất theo
//   cai_dat:   công tắc mở, tắt trò chơi của người quản trị (switches.mjs)
// Đăng kí thì ghi ngay và chờ xong. Việc khác gom lại ghi sau, kho hỏng thì giữ trong hàng rồi ghi bù.
import pg from 'pg';

const GOM = 400, LAU = 12000, CHO_LAI = [2000, 5000, 15000, 30000]; // mili giây
const cho = ms => new Promise(r => setTimeout(r, ms));
const BANG = `
  create table if not exists tai_khoan (
    id   integer primary key,
    dn   text not null unique,
    ten  text not null,
    muoi text not null,
    mk   text not null,
    khoa boolean not null default false,
    tao  timestamptz not null,
    vao  timestamptz not null,
    them jsonb not null default '{}'
  );
  create table if not exists phien (
    ma  text primary key,
    tk  integer not null references tai_khoan (id) on delete cascade,
    het timestamptz not null
  );
  create index if not exists phien_tk on phien (tk);
  create table if not exists cai_dat (
    khoa    text primary key,
    gia_tri jsonb not null
  );`;
const COT = 'id integer, dn text, ten text, muoi text, mk text, khoa boolean, tao timestamptz, vao timestamptz, them jsonb';

const raHang = ({id, dn, ten, muoi, mk, khoa, tao, vao, ...them}) => ({id, dn, ten, muoi, mk, khoa: !!khoa, tao: new Date(tao), vao: new Date(vao), them});
const tuHang = ({them, tao, vao, khoa, ...q}) => ({...q, ...them, tao: tao.getTime(), vao: vao.getTime(), ...(khoa && {khoa})});
// 22: dữ liệu không hợp lệ, 23: trái ràng buộc. Gửi lại bao nhiêu lần cũng hỏng, khác với mất kết nối
const hongHan = e => /^2[23]/.test(e.code || '');
// Postgres chưa mở xong (máy vừa khởi động lại) thì chờ; sai mật khẩu hay sai tên kho thì báo ngay
const chuaMo = e => !e.code || /^(E[A-Z]+|08...|57P03)$/.test(e.code);

// luocDo: bài thử dùng lược đồ khác, không đụng tài khoản thật
export async function khoPostgres(url, {gom = GOM, lai = CHO_LAI, luocDo = 'lac_hong'} = {}) {
  const be = new pg.Pool({connectionString: url, max: 4, connectionTimeoutMillis: 5000, query_timeout: LAU, statement_timeout: LAU, application_name: 'lac-hong', options: `-c search_path=${luocDo}`});
  be.on('error', e => console.error('Kho tài khoản:', e.message)); // đường dây rảnh bị đứt; lần hỏi sau tự nối lại
  const tron = async viec => {
    const c = await be.connect();
    let hong;
    try {
      await c.query('begin');
      const x = await viec(c);
      await c.query('commit');
      return x;
    } catch (e) {
      await c.query('rollback').catch(x => { hong = x; });
      throw e;
    } finally { c.release(hong); }
  };

  for (let i = 0; ; i++)
    try {
      await tron(async c => {
        await c.query('select pg_advisory_xact_lock(20270102)'); // hai máy chủ mở cùng lúc thì tạo bảng lần lượt
        if (!(await c.query('select 1 from pg_namespace where nspname = $1', [luocDo])).rowCount) await c.query(`create schema ${luocDo}`);
        await c.query(BANG);
      });
      break;
    } catch (e) {
      if (i >= lai.length || !chuaMo(e)) { await be.end(); throw e; }
      console.error('Chờ Postgres:', e.message || e.code);
      await cho(lai[i]);
    }

  // ---- hàng chờ ghi: 'q|<id>' hoặc 'p|<mã phiên>' → dữ liệu, null là xóa
  let hang = new Map(), hen = 0, hong = 0, chay = Promise.resolve();
  const gui = L => tron(async c => {
    const suaTk = [], xoaTk = [], themP = [], xoaP = [];
    for (const [k, v] of L) {
      const khoa = k.slice(2);
      if (k[0] === 'q') v ? suaTk.push(v) : xoaTk.push(+khoa);
      else v ? themP.push(v) : xoaP.push(khoa);
    }
    if (xoaP.length) await c.query('delete from phien where ma = any($1)', [xoaP]);
    if (xoaTk.length) await c.query('delete from tai_khoan where id = any($1)', [xoaTk]);
    // chỉ sửa dòng đang có: máy chủ cũ ghi muộn cũng không làm tài khoản đã xóa sống lại
    if (suaTk.length) await c.query(`update tai_khoan t set ten = x.ten, muoi = x.muoi, mk = x.mk, khoa = x.khoa, vao = x.vao, them = x.them from jsonb_to_recordset($1::jsonb) as x(${COT}) where t.id = x.id`, [JSON.stringify(suaTk)]);
    if (themP.length) await c.query('insert into phien (ma, tk, het) select x.ma, x.tk, x.het from jsonb_to_recordset($1::jsonb) as x(ma text, tk integer, het timestamptz) join tai_khoan t on t.id = x.tk on conflict (ma) do update set het = excluded.het', [JSON.stringify(themP)]);
  });
  const guiHet = async L => {
    try { await gui(L); } catch (e) {
      if (!hongHan(e)) throw e;
      if (L.size === 1) return console.error('Kho tài khoản, bỏ một lần ghi hỏng:', e.message);
      for (const o of L) await guiHet(new Map([o])); // một dòng hỏng không được chặn những dòng khác
    }
  };
  const henXa = ms => { hen ||= setTimeout(xa, ms); };
  const xa = () => {
    clearTimeout(hen);
    hen = 0;
    return chay = chay.then(async () => {
      const L = hang;
      hang = new Map();
      if (!L.size) return;
      try { await guiHet(L); hong = 0; } catch (e) {
        for (const [k, v] of L) if (!hang.has(k)) hang.set(k, v); // giữ lại để gửi sau, trừ khi đã có bản mới hơn
        console.error('Kho tài khoản, sẽ ghi lại:', e.message || e.code);
        henXa(lai[Math.min(hong++, lai.length - 1)]);
      }
    });
  };
  const dat = (k, v) => { hang.set(k, v); henXa(gom); };

  return {
    ten: 'Postgres',
    async taiHet() {
      const [a, b] = await Promise.all([be.query('select * from tai_khoan'), be.query('select ma, tk, het from phien')]);
      return {tk: a.rows.map(tuHang), phien: b.rows.map(p => ({...p, het: p.het.getTime()}))};
    },
    // moi: tài khoản vừa đăng kí, phải ghi xong mới báo cho người chơi
    async luuTk(q, moi) {
      const h = raHang(q);
      if (!moi) return dat('q|' + q.id, structuredClone(h)); // chép ra: q còn đổi trong lúc chờ
      try {
        await be.query('insert into tai_khoan (id, dn, ten, muoi, mk, khoa, tao, vao, them) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [h.id, h.dn, h.ten, h.muoi, h.mk, h.khoa, h.tao, h.vao, JSON.stringify(h.them)]);
      } catch (e) {
        // đứt giữa chừng thì không biết đã ghi chưa: xóa đi, kẻo lát sau tài khoản tự hiện ra. Trùng mã hay trùng tên thì chắc chắn chưa ghi, và dòng đang có là của người khác
        if (!hongHan(e)) dat('q|' + q.id, null);
        throw e;
      }
    },
    xoaTk: id => { dat('q|' + id, null); return xa(); }, // kho đang hỏng thì lệnh xóa nằm trong hàng và sẽ gửi lại
    async luuPhien(ma, id, het) { dat('p|' + ma, {ma, tk: id, het: new Date(het)}); },
    async xoaPhien(ma) { dat('p|' + ma, null); },
    docCai: async () => (await be.query("select gia_tri from cai_dat where khoa = 'cong_tac'")).rows[0]?.gia_tri ?? null,
    luuCai: async x => { await be.query("insert into cai_dat (khoa, gia_tri) values ('cong_tac', $1) on conflict (khoa) do update set gia_tri = excluded.gia_tri", [JSON.stringify(x)]); },
    async dong() { await xa(); clearTimeout(hen); await be.end(); }
  };
}

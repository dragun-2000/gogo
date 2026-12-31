# Dựng phim: python tools/film/edit.py THƯ_MỤC_CẢNH NHẠC.wav RA.mp4 [--doc]   (cần biến FFMPEG, Pillow)
# --doc: bản dọc 1080x1920 cho điện thoại, hình phủ kín, chữ to và đặt trên vùng nút bấm của các ứng dụng xem phim.
# --chu=THƯ_MỤC: chỉ ghi các tấm chữ ra để xem, không dựng.
# Nối cảnh bằng chuyển mờ, chỉnh màu, quầng sáng, chữ kể chuyện, ghép nhạc. Khung 1920x1080, hình 1920x804 giữa hai dải đen.
import os, subprocess, sys, tempfile
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

VAO, NHAC, RA = sys.argv[1:4]
DOC = '--doc' in sys.argv
FF = os.environ['FFMPEG']
FPS, W, H, TREN, CAO = (24, 1080, 1920, 0, 1920) if DOC else (24, 1920, 1080, 138, 804)  # CAO: bề cao của hình, TREN: dải đen trên
CANH = [('nui', 10), ('song', 6), ('tienxuong', 9), ('dauchan', 11), ('thac', 10), ('nuoc', 5), ('cau', 8), ('guong', 5),
        ('nhasan', 6), ('bannha', 5.4), ('cong', 5.6), ('det', 5.4), ('mamcom', 5.2), ('con', 8.6),
        ('ban', 5.4), ('thachlam', 4.4), ('thcs', 4.2), ('vuon', 5.5), ('vuoncong', 4), ('vuonhoa', 4.9),
        ('nga', 5.3), ('benxe', 4.2), ('cho', 4.2), ('chosap', 4.4), ('nvh', 4.2), ('nhatho', 4.6), ('truong', 4.2), ('tieuhoc', 4.2), ('benhvien', 4.2), ('yte', 4), ('phongkham', 4.2), ('uyban', 6.3), ('ket', 14)]
NGAN = {'vuoncong', 'thachlam', 'thcs', 'benxe', 'nhatho', 'cho', 'chosap', 'nvh', 'truong', 'tieuhoc', 'benhvien', 'yte', 'phongkham', 'uyban'}  # vào cảnh nhanh hơn
moc, t = {}, 0
for i, (n, d) in enumerate(CANH):
    x = 0 if not i else .4 if n in NGAN else .8
    t -= x
    moc[n] = (t, x)
    t += d
DAI = t

PH = 'C:/Windows/Fonts/'
CHU = {'thuong': PH + 'pala.ttf', 'nghieng': PH + 'palai.ttf', 'dam': PH + 'palab.ttf', 'ky': PH + 'segoesc.ttf'}


def dong(d, y, chu, font, co, gian, mau, x=W / 2, neo='giua'):
    f = ImageFont.truetype(CHU[font], co)
    r = sum(d.textlength(c, font=f) + gian for c in chu) - gian
    x = x - r / 2 if neo == 'giua' else x
    if not gian:
        d.text((x, y), chu, font=f, fill=mau, anchor='ls')
    else:
        for c in chu:
            d.text((x, y), c, font=f, fill=mau, anchor='ls')
            x += d.textlength(c, font=f) + gian
    return r


def tam(ve, bong=1.):  # vẽ chữ rồi lót bóng mềm cho dễ đọc trên hình
    a = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ve(ImageDraw.Draw(a))
    al = a.getchannel('A')
    n = Image.new('L', (W, H), 0)
    for r, k in [(26, 1.5), (9, .9), (2, .7)]:
        g = al.filter(ImageFilter.GaussianBlur(r)).point(lambda v, k=k: min(255, int(v * k * bong)))
        n = ImageChops.screen(n, g)
    ra = Image.merge('RGBA', [Image.new('L', (W, H), v) for v in (10, 14, 18)] + [n.point(lambda v: int(v * .72))])
    return Image.alpha_composite(ra, a)


KEM, VANG, NHAT = (255, 248, 232, 255), (246, 206, 122, 255), (255, 248, 232, 215)


def xuong(chu, font, co, gian, rong):  # ngắt dòng cho vừa bề rộng, các dòng dài gần bằng nhau, không tách tên riêng
    f = ImageFont.truetype(CHU[font], co)
    for ten in ('Thạch Quảng', 'Thạch Lâm', 'Thạch Tượng', 'Thạch Thành IV', 'Nội Thành'):
        chu = chu.replace(ten, ten.replace(' ', '\u00a0'))

    def ngat(rong):
        ra = []
        for tu in chu.split(' '):
            thu = f'{ra[-1]} {tu}' if ra else tu
            if ra and sum(f.getlength(c) + gian for c in thu) <= rong:
                ra[-1] = thu
            else:
                ra.append(tu)
        return ra
    tot = ngat(rong)
    phay = [c if c[-1] in ',…:.' else c + ',' for c in chu.split(', ')]  # ngắt ở dấu phẩy trước nếu được
    if len(tot) == len(phay) > 1:
        phay[-1] = chu.split(', ')[-1]
        return phay
    while rong > 200 and len(ngat(rong - 20)) == len(tot):
        rong -= 20
    return ngat(rong) if len(tot) > 1 else tot


def lot(a, dam=150):  # bản dọc: chữ có thể đè lên chỗ sáng, lót dải tối mềm
    if not DOC:
        return a
    toi = Image.new('L', (1, H))
    toi.putdata([int(dam * max(0, 1 - (abs(y - 1395) / 250) ** 2) ** 1.5) for y in range(H)])
    nen = Image.new('RGBA', (W, H), (10, 14, 18, 0))
    nen.putalpha(toi.resize((W, H)))
    return Image.alpha_composite(nen, a)


def ke(*L):  # lời kể nằm trong dải đen phía dưới, không che hình
    def ve(d):
        if DOC:  # chữ trên hình, trong phần không bị nút bấm che
            M = [c for q in L for c in xuong(q, 'nghieng', 60, .5, 900)]
            for i, c in enumerate(M):
                dong(d, 1470 - (len(M) - 1 - i) * 78, c, 'nghieng', 60, .5, KEM)
            return
        y = 1024 - (len(L) - 1) * 28
        for i, c in enumerate(L):
            dong(d, y + i * 56, c, 'nghieng', 44, 1, KEM)
    return lot(tam(ve))


def dia(ten, phu):  # tên nơi, góc trái dưới
    def ve(d):
        if DOC:
            A, B = xuong(ten, 'dam', 62, .5, 840), xuong(phu, 'nghieng', 42, 0, 840)
            y = 1470 - len(B) * 54 - (len(A) - 1) * 74
            d.rectangle([76, y - 52, 82, 1470 + 6], fill=VANG)
            for i, c in enumerate(A):
                dong(d, y + i * 74, c, 'dam', 62, .5, KEM, 108, 'trai')
            for i, c in enumerate(B):
                dong(d, 1470 - (len(B) - 1 - i) * 54, c, 'nghieng', 42, 0, KEM, 108, 'trai')
            return
        d.rectangle([112, 806, 116, 886], fill=VANG)
        dong(d, 844, ten, 'dam', 42, 1, KEM, 138, 'trai')
        dong(d, 884, phu, 'nghieng', 30, .5, NHAT, 138, 'trai')
    return lot(tam(ve), 120)


def lon(phu, ten, duoi, co, gian, y=560):
    def ve(d):
        if DOC:  # mỗi chữ một dòng, to hết bề ngang
            tu, y0 = ten.split(), 600
            dong(d, y0 - 200, phu, 'nghieng', 58, 2, KEM)
            for i, c in enumerate(tu):
                r = dong(d, y0 + i * 226, c, 'dam', 190, 14, KEM)
            y1 = y0 + (len(tu) - 1) * 226 + 84
            d.rectangle([W / 2 - 170, y1 - 1, W / 2 + 170, y1 + 2], fill=VANG)
            d.polygon([(W / 2, y1 - 11), (W / 2 + 11, y1), (W / 2, y1 + 11), (W / 2 - 11, y1)], fill=VANG)
            if duoi:
                dong(d, y1 + 92, duoi, 'nghieng', 58, 2, KEM)
            return
        if phu:
            dong(d, y - co * 1.12, phu, 'nghieng', 40, 3, KEM)
        r = dong(d, y, ten, 'dam', co, gian, KEM)
        d.rectangle([W / 2 - r * .18, y + 54, W / 2 + r * .18, y + 56], fill=VANG)
        d.polygon([(W / 2, y + 46), (W / 2 + 9, y + 55), (W / 2, y + 64), (W / 2 - 9, y + 55)], fill=VANG)
        if duoi:
            dong(d, y + 118, duoi, 'nghieng', 42, 3, KEM)
    return tam(ve, 1.15)


def cuoi():
    if DOC:
        return tam(lambda d: [dong(d, 1440 + i * 46, c, 'thuong', 34, .5, NHAT) for i, c in enumerate(['Hình ảnh dựng bằng đồ họa 3D từ trò chơi', 'Lạc Hồng và tranh minh họa vẽ bằng AI.'])])
    return tam(lambda d: (dong(d, 1020, 'Hình ảnh dựng bằng đồ họa 3D từ trò chơi Lạc Hồng và tranh minh họa vẽ bằng AI.', 'thuong', 25, .5, NHAT)))


def chu_ky():  # chữ ký người làm phim: góc phải trên của hình, mờ, hiện suốt phim; lời kể đều nằm ở dưới nên không vướng
    co = 46 if DOC else 34

    def ve(d):
        r = d.textlength('Pickgunny', font=ImageFont.truetype(CHU['ky'], co))
        dong(d, 236 if DOC else TREN + 66, 'Pickgunny', 'ky', co, 0, KEM, W - 56 - r, 'trai')
    a = tam(ve)
    a.putalpha(a.getchannel('A').point(lambda v: int(v * .62)))
    return a


m = lambda n: moc[n][0]
LOI = [  # (lúc hiện, bao lâu, hình chữ)
    (1.4, 4.0, ke('Có một miền đất, mây ngủ trên vai núi…')),
    (6.0, 3.6, ke('…sớm mai thức dậy cùng khói bếp nhà sàn.')),
    (m('song') + 1, 4.2, ke('Sông Bưởi chảy qua, chở theo chuyện cũ.')),
    (m('tienxuong') + .9, 3.7, ke('Người Mường kể rằng, thuở xa xưa…')),
    (m('tienxuong') + 4.9, 3.5, ke('có chín nàng tiên xuống trần dạo chơi.')),
    (m('dauchan') + .8, 4.2, ke('Mải mê bên dòng suối mát,', 'nghe trời gọi, các nàng vội vã bay về.')),
    (m('dauchan') + 5.4, 4.8, ke('Chín dấu chân để lại', 'hóa thành chín bậc thác.')),
    (m('thac') + 1.0, 5.6, lon('Chín bậc tình yêu', 'THÁC MÂY', None, 148, 26)),
    (m('nuoc') + .5, 3.6, ke('Nước buông như dải lụa trắng giữa đại ngàn.')),
    (m('cau') + .8, 6.2, ke('Người ta tin rằng, đôi lứa cùng tắm dòng nước này', 'rồi sẽ nên duyên.')),
    (m('nhasan') + .7, 4.4, ke('Bên thác, người Mường vẫn giữ nếp nhà sàn,')),
    (m('bannha') + .6, 4.2, ke('giữ thửa ruộng bậc thang ôm lấy bản làng,')),
    (m('cong') + .6, 4.4, ke('giữ tiếng cồng, tiếng chiêng ngày hội,')),
    (m('det') + .6, 4.2, ke('giữ sắc màu thổ cẩm bên hiên nhà,')),
    (m('mamcom') + .6, 4.0, ke('giữ mâm cỗ lá thơm hương núi rừng,')),
    (m('con') + .8, 6.4, ke('và gửi vào quả còn bay qua vòng', 'một lời hẹn ước mùa xuân.')),
    (m('ban') + .5, 4.4, ke('Hôm nay, ba xã về chung một mái nhà:', *(['Thạch Lâm · Thạch Tượng', 'Thạch Quảng'] if DOC else ['Thạch Lâm  ·  Thạch Tượng  ·  Thạch Quảng']))),
    (m('thachlam') + .4, 3.5, dia('Ủy ban xã Thạch Lâm (cũ)', 'Miền đất của thác, của suối')),
    (m('thcs') + .4, 3.3, dia('Trường THCS Thạch Lâm', 'Con chữ giữa núi rừng')),
    (m('vuon') + .6, 8.0, dia('Vườn Hoa Doanh Thu', 'Điểm dừng chân mùa hè bên suối, thôn Nội Thành')),
    (m('vuonhoa') + .4, 4.2, ke('Mùa hè, người gần người xa', 'tìm về dòng suối trong xanh.')),
    (m('nga') + .5, 4.4, dia('Ngã Ba Thạch Quảng', 'Phố mới bên đường Hồ Chí Minh')),
    (m('benxe') + .4, 3.3, dia('Bến xe khách Thạch Quảng', 'Đón người đi, đợi người về')),
    (m('cho') + .4, 3.3, dia('Chợ Thạch Quảng', 'Phiên chợ quê đủ sắc màu')),
    (m('chosap') + .4, 3.5, ke('Ngô non, ớt đỏ, cam vàng,', 'của vườn, của núi.')),
    (m('nvh') + .4, 3.3, dia('Nhà văn hóa Thôn Phố', 'Nơi xóm làng gặp gỡ')),
    (m('nhatho') + .4, 3.7, dia('Nhà thờ Giáo điểm Thạch Quảng', 'Bình yên giữa xóm làng')),
    (m('truong') + .4, 3.3, dia('Trường Mầm non Thạch Quảng', 'Nơi ươm những ước mơ')),
    (m('tieuhoc') + .4, 3.3, dia('Trường Tiểu học Thạch Quảng', 'Những trang vở đầu đời')),
    (m('benhvien') + .4, 3.3, dia('Bệnh viện Thạch Quảng', 'Tận tâm vì người bệnh')),
    (m('yte') + .4, 3.1, dia('Trạm Y tế xã', 'Chăm lo từng mái nhà')),
    (m('phongkham') + .4, 3.3, dia('Phòng khám 115 Hà Nội', 'Gần dân, kịp lúc')),
    (m('uyban') + .5, 4.9, dia('Ủy ban nhân dân xã Thạch Quảng', 'Chung tay dựng xây quê hương')),
    (m('ket') + 1.0, 4.0, ke('Mời bạn về đây, một lần nghe thác kể chuyện…')),
    (m('ket') + 5.8, 7.2, lon('Miền mây chín bậc', 'THẠCH QUẢNG', 'Thanh Hóa', 140, 24)),
    (m('ket') + 7.4, 5.6, cuoi()),
]

if __name__ == '__main__':
    chu = next((a[6:] for a in sys.argv if a.startswith('--chu=')), None)
    if chu:
        os.makedirs(chu, exist_ok=True)
        for k, (_, _, a) in enumerate(LOI):
            Image.alpha_composite(Image.new('RGBA', (W, H), (70, 96, 74, 255)), Image.alpha_composite(a, chu_ky())).convert('RGB').resize((W // 3, H // 3)).save(f'{chu}/{k:02}.png')
        print(f'{DAI:.1f} giây', {k: round(v[0], 2) for k, v in moc.items()})
        sys.exit()
    tmp = tempfile.mkdtemp()
    lenh, loc = [FF, '-y', '-loglevel', 'error', '-stats'], []
    for n, _ in CANH:
        lenh += ['-i', f'{VAO}/{n}.mp4']
    dem = {'tienxuong', 'dauchan'}
    for i, (n, d) in enumerate(CANH):
        mau = "eq=contrast=1.05:saturation=.92:brightness=-.012,colorbalance=rs=-.03:bs=.05:gs=-.02:bm=.03" if n in dem else "curves=all='0/0 .25/.225 .5/.51 .78/.81 1/1',colorbalance=rs=-.01:bs=.03:rh=.03:bh=-.035,eq=saturation=1.06"
        qs = .5 if n in dem else .24
        loc.append(f"[{i}:v]trim=duration={d},setpts=PTS-STARTPTS,format=gbrp,{mau},format=gbrp,split[a{i}][b{i}];"
                   f"[b{i}]scale={W // 4}:-2,curves=all='0/0 .55/0 1/1',gblur=sigma=9,scale={W}:{CAO}:flags=bicubic,format=gbrp[c{i}];"
                   f"[a{i}][c{i}]blend=all_mode=screen:all_opacity={qs},format=yuv444p,fps={FPS},settb=1/{FPS}[v{i}]")
    truoc = 'v0'
    for i, (n, _) in enumerate(CANH[1:], 1):
        bat, x = moc[n]
        kieu = 'fadewhite' if n == 'thac' else 'fade'
        loc.append(f'[{truoc}][v{i}]xfade=transition={kieu}:duration={x}:offset={bat:.3f}[x{i}]')
        truoc = f'x{i}'
    loc.append(f"[{truoc}]vignette=PI/9{'' if DOC else f',pad={W}:{H}:0:{TREN}:black'}[nen]")
    truoc = 'nen'
    for k, (bat, lau, anh) in enumerate(LOI):
        f = f'{tmp}/{k}.png'
        anh.save(f)
        lenh += ['-loop', '1', '-framerate', str(FPS), '-t', f'{lau:.2f}', '-i', f]
        loc.append(f"[{len(CANH) + k}:v]format=rgba,fade=in:st=0:d=0.9:alpha=1,fade=out:st={lau - .8:.2f}:d=0.8:alpha=1,setpts=PTS+{bat:.3f}/TB[t{k}];"
                   f"[{truoc}][t{k}]overlay=0:0:eof_action=pass:enable='between(t,{bat:.3f},{bat + lau:.3f})'[o{k}]")
        truoc = f'o{k}'
    chu_ky().save(f'{tmp}/ky.png')
    lenh += ['-loop', '1', '-framerate', str(FPS), '-t', f'{DAI:.2f}', '-i', f'{tmp}/ky.png']
    loc.append(f'[{len(CANH) + len(LOI)}:v]format=rgba[ky];[{truoc}][ky]overlay=0:0:eof_action=pass[coky]')
    truoc = 'coky'
    loc.append(f'[{truoc}]fade=in:st=0:d=1.6,fade=out:st={DAI - 1.5:.2f}:d=1.5,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p[ra]')
    lenh += ['-i', NHAC, '-filter_complex', ';'.join(loc), '-map', '[ra]', '-map', f'{len(CANH) + len(LOI) + 1}:a', '-t', f'{DAI:.2f}', '-r', str(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-maxrate', '10M', '-bufsize', '20M',
             '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-af', 'volume=-3dB', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-metadata', 'title=Thạch Quảng - Miền mây chín bậc', RA]
    print(f'{DAI:.1f} giây', {k: round(v[0], 2) for k, v in moc.items()})
    sys.exit(subprocess.run(lenh).returncode)

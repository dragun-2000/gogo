// Tiểu học, lớp 3: "My school things". Nội dung cần giáo viên tiếng Anh duyệt trước khi cho các em học thật.
// do: món đồ trong lớp, `k` là từ, `mau` là màu. Hai món cùng từ thì lời nói phải kèm màu (learn/rules.js, goiTen).
export const DO_DUNG = {
  ma: 'lop3-do-dung', truong: 'tieu-hoc', lop: 'Lớp 3', ten: 'My school things', taVi: 'Đồ dùng đi học', phut: 6,
  lamDuoc: 'I can ask for school things.', lamDuocVi: 'Em biết hỏi mượn đồ dùng đi học.',
  tu: {
    pen: 'bút mực', pencil: 'bút chì', ruler: 'thước kẻ', book: 'quyển sách', eraser: 'cục tẩy', schoolbag: 'cặp sách'
  },
  do: {
    book: {k: 'book', mau: 'blue'}, butDo: {k: 'pen', mau: 'red'}, butXanh: {k: 'pen', mau: 'blue'},
    chiVang: {k: 'pencil', mau: 'yellow'}, chiDo: {k: 'pencil', mau: 'red'},
    ruler: {k: 'ruler', mau: 'green'}, eraser: {k: 'eraser', mau: 'white'}, schoolbag: {k: 'schoolbag', mau: 'orange'},
    desk: {k: 'desk', to: 1}, chair: {k: 'chair', to: 1} // to: nặng quá, Bi bê không nổi
  },
  kham: ['book', 'butDo', 'chiVang', 'ruler', 'eraser', 'schoolbag'],
  nhat: ['butDo', 'ruler', 'chiVang', 'book', 'butXanh', 'eraser', 'schoolbag'],
  // ghép câu: [món, giới từ, chỗ], các khối từ gây nhiễu thêm vào
  ghep: [
    {can: ['book', 'in', 'schoolbag'], them: ['on']},
    {can: ['eraser', 'on', 'book'], them: ['in', 'ruler']},
    {can: ['ruler', 'under', 'desk'], them: ['on', 'in', 'eraser']},
    {can: ['schoolbag', 'on', 'chair'], them: ['in', 'under', 'desk']}
  ],
  tuDo: ['desk', 'book', 'schoolbag', 'ruler', 'eraser', 'chair', 'in', 'on', 'under'],
  // nói chuyện với bạn Lan
  lan: {
    hoi: "Oh no! I don't have a ruler. Can I borrow your ruler?", hoiVi: 'Ôi, tớ không có thước. Cho tớ mượn thước của cậu nhé?', dua: 'ruler',
    dap: [{t: 'Yes, here you are.', dung: 1}, {t: "I'm eight years old."}, {t: "It's under the desk."}], sai: 'Hmm? I need a ruler, please.', camOn: 'Thank you!',
    nhac: 'Bây giờ em cần cục tẩy. Hỏi mượn bạn Lan đi!', muon: 'eraser', cau: ['Can', 'I', 'borrow', 'your', 'eraser?'], them: ['pencil?', 'You'],
    cho: 'Sure! Here you are.', choVi: 'Được chứ! Của cậu đây.',
    cam: [{t: 'Thank you!', dung: 1}, {t: 'Goodbye, ruler!'}, {t: "I'm fine."}], ket: "You're welcome!"
  }
};

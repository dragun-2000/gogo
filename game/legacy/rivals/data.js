// Số liệu chiêu của đối thủ
export function phaiDuLieu(game) {
  const PH8 = {
    "Thiếu Lâm": [
      {
        "n": "La Hán Quét Côn", "ai": "gan", "tam": 6, "p": 0.85, "dung": 1, "ch": 0, "tg": 0, "lui": 0, "tien": 0,
        "toc": null, "gia": 25, "cd": 5
      },
      {
        "n": "Kim Chung Trấn Lộ", "ai": "duong", "tam": 14, "p": 0.6, "dung": 1.5, "ch": 0, "tg": 0, "lui": 0,
        "tien": 0, "toc": null, "gia": 35, "cd": 9
      },
      {
        "n": "Sư Hống Chấn Sơn", "ai": "vung", "tam": 11, "p": 0.9, "dung": 1, "ch": 40, "tg": 2.5, "lui": 0,
        "tien": 0, "toc": null, "gia": 60, "cd": 20
      }
    ],
    "Võ Đang": [
      {
        "n": "Miên Chưởng Đẩy Mây", "ai": "gan", "tam": 7, "p": 0.85, "dung": 0, "ch": 30, "tg": 2, "lui": 5,
        "tien": 0, "toc": null, "gia": 25, "cd": 5
      },
      {
        "n": "Thái Cực Đồ", "ai": "duong", "tam": 16, "p": 0.75, "dung": 0, "ch": 50, "tg": 3, "lui": 0, "tien": 0,
        "toc": null, "nhieu": 1, "R": 7, "gia": 40, "cd": 9
      },
      {
        "n": "Thất Tinh Kiếm Trận", "ai": "duong", "tam": 16, "p": 0.75, "dung": 1, "ch": 50, "tg": 3, "lui": 0,
        "tien": 0, "toc": null, "nhieu": 1, "R": 8, "gia": 60, "cd": 20
      }
    ],
    "Cái Bang": [
      {
        "n": "Trúc Bổng Cản Chân", "ai": "gan", "tam": 6, "p": 0.85, "dung": 1, "ch": 0, "tg": 0, "lui": 0,
        "tien": 0, "toc": null, "gia": 20, "cd": 5
      },
      {
        "n": "Túy Tửu Trơn Đường", "ai": "sau", "tam": 12, "p": 0.7, "dung": 0.9, "ch": 30, "tg": 2, "lui": 0,
        "tien": 0, "toc": null, "nhieu": 1, "gia": 35, "cd": 9
      },
      {
        "n": "Huynh Đệ Lập Trận", "ai": "duong", "tam": 16, "p": 0.7, "dung": 1, "ch": 50, "tg": 3, "lui": 0,
        "tien": 0, "toc": null, "nhieu": 1, "R": 8, "gia": 55, "cd": 20
      }
    ],
    "Hoa Sơn": [
      {
        "n": "Lạc Mai Kiếm Khí", "ai": "truoc", "tam": 21, "p": 0.7, "dung": 0, "ch": 40, "tg": 2.5, "lui": 0,
        "tien": 0, "toc": null, "gia": 25, "cd": 5
      },
      {
        "n": "Mai Hoa Loạn Vũ", "ai": "duong", "tam": 14, "p": 0.8, "dung": 0, "ch": 30, "tg": 4, "lui": 0,
        "tien": 0, "toc": null, "nhieu": 1, "R": 8, "gia": 40, "cd": 9
      },
      {
        "n": "Nhất Kiếm Khai Sơn", "ai": "duong", "tam": 12, "p": 0.75, "dung": 1.2, "ch": 30, "tg": 2, "lui": 0,
        "tien": 4, "toc": null, "nhieu": 1, "R": 12, "gia": 60, "cd": 20
      }
    ],
    "Côn Lôn": [
      {
        "n": "Hàn Băng Chưởng", "ai": "gan", "tam": 14, "p": 0.75, "dung": 0, "ch": 50, "tg": 2, "lui": 0,
        "tien": 0, "toc": null, "gia": 20, "cd": 5
      },
      {
        "n": "Băng Lộ", "ai": "sau", "tam": 14, "p": 0.75, "dung": 0, "ch": 40, "tg": 3, "lui": 0, "tien": 0,
        "toc": null, "nhieu": 1, "gia": 30, "cd": 9
      },
      {
        "n": "Tuyết Lở Côn Lôn", "ai": "duong", "tam": 20, "p": 0.75, "dung": 1.5, "ch": 30, "tg": 3, "lui": 0,
        "tien": 0, "toc": null, "nhieu": 1, "R": 9, "gia": 50, "cd": 20
      }
    ],
    "Minh Giáo": [
      {
        "n": "Liệt Diễm Chưởng", "ai": "gan", "tam": 17, "p": 0.75, "dung": 0.4, "ch": 30, "tg": 2, "lui": 0,
        "tien": 0, "toc": null, "gia": 35, "cd": 5
      },
      {
        "n": "Tường Lửa", "ai": "duong", "tam": 12, "p": 0.6, "dung": 0, "ch": 50, "tg": 3, "lui": 0, "tien": 0,
        "toc": null, "nhieu": 1, "R": 5, "gia": 50, "cd": 9
      },
      {
        "n": "Thánh Hỏa Hoán Vị", "ai": "truoc", "tam": 14, "p": 0.95, "dung": 0, "ch": 25, "tg": 3, "lui": 0,
        "tien": 0, "toc": null, "doi": 8, "gia": 85, "cd": 20
      }
    ],
    "Đường Môn": [
      {
        "n": "Phi Tiêu Khóa Huyệt", "ai": "gan", "tam": 25, "p": 0.75, "dung": 0.6, "ch": 20, "tg": 2, "lui": 0,
        "tien": 0, "toc": null, "gia": 30, "cd": 5
      },
      {
        "n": "Địa Võng", "ai": "sau", "tam": 14, "p": 0.7, "dung": 1.5, "ch": 0, "tg": 0, "lui": 0, "tien": 0,
        "toc": null, "gia": 45, "cd": 9
      },
      {
        "n": "Tử Vụ Mê Hồn", "ai": "vung", "tam": 11, "p": 0.9, "dung": 0, "ch": 50, "tg": 3.5, "lui": 0, "tien": 0,
        "toc": null, "gia": 70, "cd": 20
      }
    ]
  };

  Object.assign(game, {PH8});
}

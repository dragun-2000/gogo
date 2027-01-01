# TRELLIS.2: dựng khối 3D từ một ảnh

Ghi lại từ trang dự án, README, mã nguồn nhánh `main` và trang mô hình của Microsoft, đọc ngày 01/01/2027. **Chưa chạy thử.** Mục "Áp vào dự án" là suy luận của mình, không phải lời tác giả.

Nguồn: https://microsoft.github.io/TRELLIS.2/ · https://github.com/microsoft/TRELLIS.2 · https://huggingface.co/microsoft/TRELLIS.2-4B

## Cách máy làm

1. Tách nền, cắt sát người, thu cạnh dài còn tối đa 1024.
2. Đoán người chiếm những ô nào trong không gian (khối thô).
3. Dựng hình chi tiết trên các ô đó. Kiểu `cascade` dựng ở 512 trước rồi nâng lên 1024 hoặc 1536.
4. Tô chất liệu theo ảnh và theo khối: màu, độ kim loại, độ nhám, độ trong.
5. Rút lưới, trải ảnh màu, xuất GLB.

Khác TripoSG đang dùng: có màu và chất liệu cho cả lưng và hông; giữ được vải mỏng, mép hở. Lưng vẫn là máy đoán. Không có xương, không có động tác.

## Cần gì

- Card NVIDIA từ 24 GB; tác giả mới thử trên Linux, card A100 và H100. Máy đang dùng (ngày 01/01/2027) không có card NVIDIA nên không chạy được.
- Thời gian trên H100: 512 khoảng 3 giây, 1024 khoảng 17 giây, 1536 khoảng 60 giây, chưa tính xuất tệp.

## Giấy phép: phải gỡ trước khi dùng cho game

| Phần | Giấy phép | Dùng để |
|---|---|---|
| Mã và mô hình TRELLIS.2 | MIT (nhưng trang dự án ghi tư liệu trên trang chỉ để nghiên cứu) | |
| RMBG-2.0 | phi thương mại (CC BY-NC), phải xin tải | tách nền |
| nvdiffrast | phi thương mại | xuất GLB, tô khối có sẵn |
| nvdiffrec | phi thương mại | chỉ để quay phim xem thử, bỏ được |
| DINOv3 | giấy phép riêng của Meta, phải xin tải và chờ duyệt | đọc ảnh, bắt buộc |

- RMBG: dùng ảnh đã tách nền sẵn thì không cần chạy, nhưng `from_pretrained` vẫn nạp nó; phải sửa `rembg_model` trong `pipeline.json` (BiRefNet gốc là MIT) hoặc bỏ dòng nạp.
- nvdiffrast: chỉ dùng để trải màu. Lấy `mesh.vertices`, `mesh.faces`, `mesh.attrs` ra rồi tự trải màu bằng Blender hoặc mã của dự án.
- Chưa kiểm tra giấy phép CuMesh, FlexGEMM và các gói còn lại.

## Ảnh đầu vào

Từ mã: ảnh PNG có nền trong suốt được dùng thẳng, không tách nền lại; chỉ nhận một ảnh. Các ý còn lại là kinh nghiệm của dự án:

- Một người, đủ từ đầu tới chân, tay hở khỏi thân (dáng chữ A), hai chân tách nhau.
- Bỏ vũ khí, khiên, áo choàng; dựng riêng rồi gắn sau.
- Ánh sáng đều, ít bóng đổ. Người nên cao ít nhất 1024 điểm ảnh.

## Lệnh

```bash
git clone -b main https://github.com/microsoft/TRELLIS.2.git --recursive && cd TRELLIS.2
. ./setup.sh --new-env --basic --flash-attn --nvdiffrast --nvdiffrec --cumesh --o-voxel --flexgemm
```

```python
pipeline = Trellis2ImageTo3DPipeline.from_pretrained("microsoft/TRELLIS.2-4B"); pipeline.cuda()
mesh = pipeline.run(Image.open("T-nguoi.png"), seed=7, pipeline_type="1024_cascade")[0]
```

| Tham số | Mặc định | Ghi chú |
|---|---|---|
| `pipeline_type` | `1024_cascade` | `512`, `1024`, `1024_cascade`, `1536_cascade` |
| `seed` | 42 | thử vài số rồi chọn khối đẹp nhất |
| `sparse_structure_sampler_params` | 12 bước, bám ảnh 7.5 | dáng tổng thể |
| `shape_slat_sampler_params` | 12 bước, bám ảnh 7.5 | chi tiết hình |
| `tex_slat_sampler_params` | 12 bước, bám ảnh 1.0 | màu |
| `to_glb`: `decimation_target`, `texture_size` | 1.000.000 và 4096 trong ví dụ | game cần 16.000 mặt, ảnh 1536 |

Khoá trong ba mục `_params`: `steps`, `guidance_strength`, `guidance_rescale`, `guidance_interval`, `rescale_t`.

Tô màu cho khối có sẵn: `Trellis2TexturingPipeline.from_pretrained(..., config_file="texturing_pipeline.json")`, rồi `run(mesh, image, seed=42, resolution=1024, texture_size=2048)`. Bước này cũng cần nvdiffrast.

## Áp vào dự án

Chỉ thay bước 2 trong `HEROES-3D.md` (dựng khối), và có thể bớt bước 4, 7 (vẽ lưng, hông). Giữ nguyên nắn theo ảnh, rút 16.000 mặt, gắn xương, món rời, soi trong game.

- Lưới gốc có thể có lỗ nhỏ: vá trước khi gắn xương.
- Game tô sáng theo màu ảnh, nên chỉ cần lấy lớp màu; kim loại và độ nhám chưa dùng tới.
- Thử một người trước, đặt cạnh bản TripoSG đủ bốn hướng, rồi mới quyết làm tiếp.

"""draw.py OUTDIR NAME[,NAME] [--steps 7] [--size 832x1216] [--seed N]   pictures of the wuxia sects, on the processor only"""
import sys, time, os, torch; from diffusers.models.modeling_utils import ModelMixin; nho = ModelMixin.enable_layerwise_casting
from pathlib import Path
here = Path(os.environ.get("V3D_HOME", Path.home() / "video-to-3d")); M = here / "models/dreamshaper-xl-turbo-sfw"; a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
steps, size, seed = int(opt("--steps", 7)), opt("--size", "832x1216"), int(opt("--seed", 7)); W, H = map(int, size.split("x"))
pf = opt("--prompts", None)      # JSON {name: [who, where]} instead of the built-in list; --style replaces the common ending
STYLE = "full body head to toe, standing, facing viewer, beautiful face, fair skin, xianxia game character art, ornate ancient chinese hanfu, soft luminous light, highly detailed"
NEG = "cropped, close-up, extra fingers, fused fingers, extra limbs, deformed hands, floating objects, extra weapons, broken sword, multiple people, child, text, watermark, harsh contrast, dark face, blurry, lowres, modern, nudity, revealing"
S = {
 "1_thieu_lam": ("handsome adult Shaolin warrior monk man, shaved head, saffron and brown kasaya robe, wooden prayer beads, holding one long wooden staff upright", "ancient temple courtyard, golden morning"),
 "2_vo_dang": ("handsome adult Wudang taoist swordsman, black hair in topknot, flowing white and pale blue taoist robe, one sheathed longsword at his side", "misty mountain peaks, sea of clouds, taoist temple"),
 "3_nga_mi": ("graceful adult Emei swordswoman, long black hair with silver hairpins, layered white and pale pink silk hanfu dress, holding one slender sword", "misty bamboo forest, soft light"),
 "4_cai_bang": ("charismatic adult beggar clan hero man, messy tied hair, light stubble, patched brown hemp robe, green bamboo staff, wine gourd at the waist", "old town street, red lanterns, dusk"),
 "5_hoa_son": ("handsome adult Huashan swordsman, high ponytail, deep blue robe with silver trim, holding one longsword", "steep cliff, pink plum blossoms, falling petals"),
 "6_con_lon": ("elegant adult Kunlun swordswoman, long black hair, silver headdress, ice blue and white robe, white fur cloak, holding one sword", "snowy mountain, falling snow, cold light"),
 "7_minh_giao": ("commanding handsome adult Ming cult leader man, long black hair, golden crown hairpiece, black and crimson robe with golden flame embroidery", "dark grand hall, burning braziers, embers"),
 "8_duong_mon": ("mysterious beautiful adult Tang clan assassin woman, high ponytail, fitted dark purple and black hanfu with leather bracers, throwing darts on her belt", "moonlit rooftops at night, full moon, blue mist"),
}
if pf: import json; S = {k: tuple(v) for k, v in json.load(open(pf, encoding="utf8")).items()}
STYLE = opt("--style", STYLE); NEG = opt("--neg", NEG)
def main():
    """memory-lean: half-size weights in memory, widened layer by layer while computing; text encoders leave before the painting starts"""
    import gc, psutil
    from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
    out = Path(a[0]); out.mkdir(parents=True, exist_ok=True); todo = [n for n in (S if a[1] == "all" else a[1].split(",")) if not (out / f"{n}_s{seed}.png").exists()]
    if not todo: return print("nothing to do")
    ram = lambda: f"{psutil.Process().memory_info().rss / 1e9:.1f} GB used, {psutil.virtual_memory().available / 1e9:.1f} GB free"
    t = time.time(); p = StableDiffusionXLPipeline.from_single_file(str(M / "model.safetensors"), config=str(M / "config"), torch_dtype=torch.float16, local_files_only=True)
    p.scheduler = DPMSolverMultistepScheduler.from_config(p.scheduler.config, algorithm_type="sde-dpmsolver++", use_karras_sigmas=True); p.set_progress_bar_config(disable=True); emb = {}
    nho(p.text_encoder,compute_dtype=torch.float32); nho(p.text_encoder_2,compute_dtype=torch.float32)
    with torch.no_grad():
        for n in todo:
            who, where = S[n][:2]; ids = len(p.tokenizer(f"{who}, {where}, {STYLE}").input_ids); print(n, "words used", ids, "of 77")
            emb[n] = p.encode_prompt(prompt=f"{who}, {where}, {STYLE}", device="cpu", num_images_per_prompt=1, do_classifier_free_guidance=True, negative_prompt=NEG)
    p.text_encoder = p.text_encoder_2 = None; gc.collect(); p.vae.float(); p.vae.enable_tiling(); p.unet.enable_layerwise_casting(storage_dtype=torch.float16, compute_dtype=torch.float32)
    for m in p.unet.modules():                      # layers the caster leaves alone (norms and the like) are small: keep them wide
        if not list(m.children()) and not hasattr(m, "_nho"): m.float()
    print("ready", round(time.time() - t), "s,", ram(), flush=True)
    if any(len(S[n]) > 2 for n in todo):            # entries with [who, where, picture, strength] redraw a picture instead of starting from nothing
        from diffusers import StableDiffusionXLImg2ImgPipeline; from PIL import Image
        q = StableDiffusionXLImg2ImgPipeline(**{k: v for k, v in p.components.items() if k not in ("feature_extractor", "image_encoder")}); q.set_progress_bar_config(disable=True)
    for n in todo:
        t = time.time(); f = out / f"{n}_s{seed}.png"; e, ne, po, npo = emb[n]
        def cb(_p, i, _t, k): print(f"  {n} step {i + 1}/{steps} {time.time() - t:.0f}s, {ram()}", flush=True); return k
        with torch.no_grad():
            kw = dict(width=W, height=H, num_inference_steps=steps) if len(S[n]) < 3 else dict(image=Image.open(S[n][2]).convert("RGB").resize((W, H)), strength=S[n][3], num_inference_steps=int(round(steps / S[n][3])))
            lat = (p if len(S[n]) < 3 else q)(prompt_embeds=e.float(), negative_prompt_embeds=ne.float(), pooled_prompt_embeds=po.float(), negative_pooled_prompt_embeds=npo.float(), guidance_scale=2.0, **kw,
                    generator=torch.Generator().manual_seed(seed), callback_on_step_end=cb, output_type="latent").images
            p.vae.float()             # the img2img pipeline puts it back to half precision
            im = p.image_processor.postprocess(p.vae.decode(lat.float() / p.vae.config.scaling_factor, return_dict=False)[0], output_type="pil")[0]
        im.save(f); print("DONE", f, round(time.time() - t), "s", flush=True)
main()

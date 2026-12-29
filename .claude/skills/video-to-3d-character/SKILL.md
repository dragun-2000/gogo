---
name: video-to-3d-character
description: Build a textured, rigged 3D character that looks like the one in a video or in pictures, and make it move like a real person, using free tools installed on this computer (Windows, or Ubuntu with the notes below). Use whenever the user wants a 3D character, model, avatar, skin/outfit/hair or animation made from a video, photo or character sheet; wants to capture motion from a video; wants several looks to share one skeleton and one set of motions; or needs GLB/FBX/BVH for Blender, Unity or Unreal. Also for Vietnamese requests such as "tạo nhân vật 3D từ video", "dựng 3D từ ảnh", "ghép giao diện vào khung xương", "chuyển động như người thật".
---

# Video / pictures -> 3D character with human motion

Every step goes through one launcher (PowerShell or Git Bash; quote paths):
`py -3.12 "<this skill>/scripts/run.py" COMMAND ...`

On Ubuntu replace `py -3.12` with `python3.12`; `setup` fetches the Linux builds of Blender and OpenMVS there. Only the launcher has been tried on Ubuntu so far, not a full build.

Run `check` first; if anything is MISSING run `setup` (about 3 GB, official sources). Tools live in `%USERPROFILE%\video-to-3d`.
Work in a project folder of the user's, never inside the skill.

## Tell the truth about likeness
Users often ask for "100% identical". Nothing can recover what the camera never saw. Say which route applies, show the
measured scores, and show the check pictures. Never call a result 100%.

| Input | Command | Measured on test characters |
|---|---|---|
| Character holds still, filmed all the way round | `multi` | 91% silhouette, SSIM 0.88, all sides real |
| Front + back + left + right pictures, same pose | `image` | front 97% / SSIM 0.97; unseen 45° angles 65-85% |
| One picture, or a frame of a moving video | `image` / `single` | front 97%; back and sides are guesses |

Motion taken from a video by `motion` overlaps the video 64-70% by silhouette: the action is recognisable, exact limb angles are not.
If the user needs more, better input helps most (see "Asking for better input").

## Steps
1. **Look.** `analyze VIDEO OUT/analysis [--start S --end S]`, then open `contact.jpg`. It reports viewing angles, a
   suggested command and `best_front` (time of a good frame, hands away from the body). Judge yourself from the picture whether
   the character holds its pose: the numbers cannot tell.
2. **Shape and look** -> `model.glb`, `joints.json`, `score.json`:
   - `multi VIDEO OUT/model [--start --end] [--background auto|moving|static]` (static = turntable). About 6 min.
     `--resume` repeats meshing/texturing only. View `views_check.png` (top video, bottom 3D).
   - `image FRONT.png OUT/model [--back B --left L --right R]` (left = the character's own left). 1-2 min.
   - `single VIDEO OUT/model --time SECONDS`. View `projection_check.png` (left picture, right 3D).
3. **Motion** -> clip `.json` files:
   - From the video: `motion VIDEO OUT/motion [--start --end] [--smooth 0.2]`. Watch `overlay.mp4`: if the green skeleton is
     wrong there, the 3D will be wrong too. Faceless/stylised characters are retried automatically with the background removed.
   - Recorded from real people: `mocap get walk,run,jump,idle,dance,punch,wave,sit OUT/clips` (`mocap list`; any CMU id works).
     `mocap convert FILE.bvh OUT.json` for the user's own files.
4. **Rig and animate**: `animate OUT/model/model.glb OUT/model/joints.json OUT/character walk=clips/walk.json act=motion/motion.json [--render 4]`
   -> `character.blend/.glb/.fbx` with one named clip each, `<clip>.bvh`, `skeleton.json`, and `render/<clip>/`.
   `--no-ground` for jumps filmed on video, `--in-place` when a game engine moves the character.
5. **Measure**: `compare VIDEO OUT/motion/motion.json OUT/character/render/<clip> OUT/compare` -> `compare.mp4`, `similarity.json`.
   Look at the worst frame before reporting.

## Chibi, dresses, and characters that never stop moving (the usual social-media clip)
Measured on such a clip: front picture 98% silhouette, whole motion 76% (worst frame 65%), sides approximate.
1. Pick the frame where arms and legs are clear of the body for the front; if the character turns, also grab back/left/right frames.
2. `image FRONT.png OUT/model --back B --left L --right R --loose`: `--loose` uses the other frames for colour only, since the pose differs.
3. `motion CLIP OUT/motion --smooth 0.3`, using only the part facing the camera: the pose model loses the body in a turn.
4. Under a skirt the legs are guessed. `feet CLIP OUT/motion/motion.json FRONT.png OUT/motion/feet.json` tracks the shoes by colour;
   look at `feet.jpg` and use the file only if most circles sit on the shoes.
5. `animate ... act=OUT/motion/feet.json --stylized`: legs from the feet, head turn from the face, skirt hangs from the hips. Compare with
   `feet.json` too. Things in the hands are part of the mesh and appear in every clip; the face never changes expression.
6. Touch-up for quality: build with `--loose --keep` (saves `work.npz`: position, colour, confidence per texel), slice the mesh horizontally to
   see what is hair, arm, head, then recolour each part only from its own material and write `labels.npz` beside `model.glb`
   (`xyz`, `hair` 0/1, `arm` 0..1, `left` 0/1, `head` 0..1). `animate --stylized` then skins from those labels instead of guessing, closes cuts, and adds an inner
   sleeve so armpits stay whole. Worked example: `~/video-to-3d/projects/tiktok_01/retouch.py` (numbers are for that character).
7. Props fused to the hands (guns, phones): they cannot be peeled off the scan. Cut the sleeve at the cuff, close it, attach a modelled hand,
   rebuild the prop from its outline in the picture as a separate GLB, and let the hands follow the forearms in the video's motion.
   Worked example: `empty_hands.py` and `gun_prop.py` in the same project folder. Afterwards look at the place where the prop touched hair or face: it leaves a hole.
8. Loose hair and skirt: add `--sway` to `animate` (hair needs `labels.npz`, the skirt needs `--stylized`). It adds bone chains (HairR/M/L, Skirt1..12), simulates
   lag, air drag, gravity and leg contact, and bakes the result into every clip, so it plays in any program. The 18 shared bones stay the same. Render from the side and
   from behind to check: hair must not ball up, legs must not show through the back of the skirt. Strength: `lim`, `hz`, `airc` in `sway()`.
9. Sliding feet: add `--plant=walk,run` (names of mocap clips) to `animate`. Heel or toe of the shoe is pinned while the actor's foot carries weight, knees bend to reach,
   hips sink a little if needed. Trust the printed "weight-bearing slide", not "foot slide" (that one also counts a low swinging foot). Not for clips taken from a video.
10. Long dress on an adult-shaped character: the guessed skirt has ledges. Replace it with one lofted from the front/left/back outlines, hollow, lining painted like the
   outside, separate shins inside, and name them in `labels.npz` (`skirt` 0/1, `leg` 0/1). `animate --stylized --sway` then gives the skirt 5 bones per chain and lets knees and
   feet push it. Worked example: `~/video-to-3d/projects/nga_mi/build.py`.
   A single-picture scan fuses sleeves, hair and torso, and the seams tear as soon as it moves. When that shows, do not patch the scan: rebuild each garment
   as its own closed surface from the picture outlines (torso, sleeves, hands, head, neck, hair, skirt, legs), as `build.py` does. Lessons from it: skirt lining needs the same
   rings as the outside or it shows through; give the lining one plain colour; a runner in a long dress folds the knee less (`film/skirtrun.py`).
   Face relief: `scripts/facepts.py PICTURE OUT.npz` measures 478 face points; it needs `models/face_landmarker.task` (3.8 MB, Google MediaPipe): ask before downloading.
   Always run `scripts/check_cloth.py` on every clip (counts leg points that crossed the cloth, per frame) and look at strips from several sides before delivery.
   Reopen every exported GLB and FBX and count the clips: muted NLA tracks are silently left out of FBX.
No picture at all: `~/video-to-3d/draw.py` draws characters locally (about 4 min each, own environment `venv-draw`); draw a turnaround sheet, then redraw each view.
Links: sites often refuse downloads. Do not work around that; ask the user to supply the file.

## Many looks, one set of motions
`animate` puts every character on the same bones (Mixamo-style names), same axes, same A-pose. So: build each look with
`image`, keep one `clips/` folder, and run `animate` once per look with the same clips. Bone axes are identical, so an engine can also play one
character's clips on another directly (tested: 1-2 degrees average difference, feet up to 27 because shoes differ);
running `animate` per look is cleaner because it re-plants the feet.

## Natural movement
Stiffness comes from invented motion, so take motion from people: `mocap` clips or a video of a person. `animate` then keeps
the weight-bearing foot planted, moves the hips from that foot, and fits everything to the character's proportions. When it still looks
wrong: floaty or late -> lower `--smooth`; jittery -> raise it; use a clip that matches the mood rather than speeding one up.
The skeleton has no finger or face bones, so hands and expression stay still; say so.

## Asking for better input (matters more than any setting)
- Best: character still in a T/A-pose, arms off the body, legs apart, slow full circle around it in 10-20 s, whole body in frame,
  even light, sharp. Then a second video of the movement.
- Pictures: same pose, scale and light in all four; 1500 px or taller; plain background or transparent PNG.
- Hands touching hips or hair fuse with them. The tool cuts them apart but leaves scars; pick another frame.

## Known limits
- No NVIDIA GPU here, so the strongest AI models (Hunyuan3D, TRELLIS, LHM++, GVHMR) cannot run locally. They need a rented GPU or a paid
  service: that is the user's decision, and it uploads their footage.
- Hair and clothing are one skin with the body: no strands, no cloth simulation, no removable garments.
- `motion` follows one person. Non-human bodies get a mesh but no motion.
- Planted feet can still drift in walks (0.2-0.6 m/s measured on some builds); check walks before delivery.
- Loose trousers and skirts can intersect when the legs cross.
- Only build real people with their consent. For publishing, mind rights to the character and credit mocap.cs.cmu.edu.

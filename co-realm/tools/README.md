Clip baker: copies Quaternius UAL2 (CC0) clips onto the Evertail/Co Realm DEF- skeleton.
The two rigs share local bone axes, so local rotations copy straight across by name (pelvis->DEF-hips etc).
Hip height = UAL2 pelvis translation z. Output: play/roam/clips_extra.json/.bin (same format as evertail clips).
Run: python3 out.py  (needs UAL2_Standard.glb at /tmp/ual2/ual2.glb)

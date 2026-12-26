extends Node
## Aurora's eyes in Global Mecha Strike. The page puts this file next to the game and loads it with override.cfg,
## so it works with any export of the game: nothing in the game itself is changed. The other half is ../guide.js.
## Every half second it hands the page what is going on as window.GMS, and it does what the page asks in window.GMS_DO.

const T := ["", "@", "ID", "LIT", "<", "<=", ">", ">=", "==", "!=", "and", "or", "not", "&&", "||", "!", "&", "|", "~", "^", "<<", ">>", "+", "-", "*", "**", "/", "%", "=", "+=", "-=", "*=", "**=", "/=", "%=", "<<=", ">>=", "&=", "|=", "^=", "if", "elif", "else", "for", "while", "break", "continue", "pass", "return", "match", "when", "as", "assert", "await", "breakpoint", "class", "class_name", "const", "enum", "extends", "func", "in", "is", "namespace", "preload", "self", "signal", "static", "super", "trait", "var", "void", "yield", "[", "]", "{", "}", "(", ")", ",", ";", ".", "..", ":", "$", "->", "_", "\n", "", "", "PI", "TAU", "INF", "NAN", "", "`", "?", "", ""]
const CODE := ["squad/FacilityAssault", "squad/BattleHud", "squad/Squad", "squad/Start", "squad/Setup", "squad/Bot", "squad/Building", "squad/ReactorCore", "squad/SquadField", "squad/Music", "squad/Radio", "squad/MechBlade", "squad/MechMissile", "match/units/Mech", "match/units/Soldier"]
var _t := 0.0
var web := OS.has_feature("web")


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS


func _process(dt: float) -> void:
	_t -= dt
	if web:
		var ask = JavaScriptBridge.eval("(()=>{const q=window.GMS_DO&&window.GMS_DO.shift();return q?JSON.stringify(q):''})()", true)
		if ask is String and ask != "": _do(JSON.parse_string(ask))
	if _t > 0.0: return
	_t = 0.4
	var s := JSON.stringify(look())
	if web: JavaScriptBridge.eval("window.GMS=" + s, true)
	elif "aurora" in OS.get_cmdline_user_args(): print("GMS ", s)


func _get_or(o, k: String, d = null):
	var v = o.get(k) if o != null and is_instance_valid(o) else null
	return d if v == null else v


func look() -> Dictionary:
	var sc := get_tree().current_scene
	if sc == null: return { "screen": "loading" }
	var o := { "buttons": buttons(sc), "fps": Engine.get_frames_per_second(), "paused": get_tree().paused }
	var setup = _script("res://source/squad/Setup.gd")
	var stage = _script("res://source/squad/stage/Stage.gd")
	if setup != null and setup.get("n") is Dictionary: o.setup = setup.n
	if stage != null: o.stage = stage.ALL[stage.current].title
	if not "imperium" in sc or not "core" in sc:
		o.screen = "menu" if "Start" in str(sc.scene_file_path) else "other"
		return o
	o.screen = "battle"
	var f = sc.field
	var core = sc.core
	o.merge({ "over": sc.over, "auto": sc.auto, "watching": sc.director, "war": sc.war, "time": snappedf(_get_or(f, "now", 0.0), 0.1) })
	if core == null or not is_instance_valid(core): return o
	o.reactor = { "shield": core.shield, "open": core.open, "armed": core.armed, "gone": core.gone, "charge": int(100.0 * core.progress / core.needed) }
	o.cleared = int(sc.cleared() * 100.0)
	o.squads = sc.unity.map(func(q): return { "n": q.squad_name, "up": q.up().size(), "order": q.order.kind, "fight": q.in_contact(), "to_reactor": roundi(q.center().distance_to(core.global_position)) if not q.up().is_empty() else -1 })
	var mine: Array = sc.mechs.filter(func(m): return is_instance_valid(m) and m.is_in_group("controlled_units"))
	o.mechs = mine.map(func(m): return { "n": m.look.name, "hp": int(100.0 * clampf(m.hp / m.hp_max, 0.0, 1.0)) if m.is_up() else 0 })
	o.foe = { "soldiers": sc.imperium.reduce(func(a, q): return a + q.up().size(), 0), "mechs": sc.mechs.filter(func(m): return is_instance_valid(m) and m.is_up() and not m.is_in_group("controlled_units")).size() }
	o.picked = get_tree().get_nodes_in_group("selected_units").filter(func(u): return u.is_in_group("controlled_units")).size()
	o.drops = sc.drops_left
	o.carriers = sc.mech_drops_left
	o.strike = ceili(maxf(0.0, sc._strike_ready - f.now))
	if sc.war: o.merge({ "money": sc.credits, "base": maxi(0, int(sc.hq_hp / 32.0)), "outposts": sc.held.map(func(h): return "ours" if h == 1 else "theirs") })
	var hud = sc.hud
	if hud != null and is_instance_valid(hud):
		o.hint = hud._hint.text if hud._hint.modulate.a > 0.1 else ""
		o.lists = { "squads": hud._lists.squads.open, "mechs": hud._lists.mechs.open }
	if sc.get("_banner") != null and is_instance_valid(sc._banner): o.banner = sc._banner.text if sc._banner.modulate.a > 0.1 else ""
	return o


## What can be tapped now, and where it is on the page (0 to 1 across and down).
func buttons(sc: Node) -> Array:
	var out := []
	var v := get_viewport().get_visible_rect().size
	for b in sc.find_children("*", "Button", true, false):
		if not b.is_visible_in_tree(): continue
		var r: Rect2 = b.get_global_rect()
		var t: String = b.text
		if t == "":
			for l in b.find_children("*", "Label", true, false): t = l.text; break
		out.append({ "t": t.replace("\n", " "), "off": b.disabled, "r": [snappedf(r.position.x / v.x, 0.001), snappedf(r.position.y / v.y, 0.001), snappedf(r.size.x / v.x, 0.001), snappedf(r.size.y / v.y, 0.001)] })
	return out


func _script(path: String):
	return load(path) if ResourceLoader.exists(path) else null


func _do(q) -> void:
	if not q is Dictionary: return
	match q.get("do", ""):
		"pause":
			var sc := get_tree().current_scene
			if sc != null and "imperium" in sc: get_tree().paused = q.on
		"duck": AudioServer.set_bus_volume_db(0, -14.0 if q.on else 0.0)
		"show": show_place(str(q.at))
		"code":
			var o := {}
			for f in CODE:
				var s := source("res://source/" + f + ".gdc")
				if s != "": o[f + ".gd"] = s
			JavaScriptBridge.eval("window.GMS_CODE=" + JSON.stringify(o), true)


func show_place(at: String) -> void:
	var sc := get_tree().current_scene
	if sc == null or not "imperium" in sc or not is_instance_valid(sc.hud): return
	var to := Vector3.INF
	match at:
		"reactor": to = sc.core.global_position
		"base":
			if sc.war: to = sc.hq.global_position
		"squads":
			if sc.unity.any(func(s): return not s.up().is_empty()): to = sc.front()
		"generator":
			for b in get_tree().get_nodes_in_group("bots"):
				if b.kind == "shield" and not b.friendly and b.is_up(): to = b.global_position
		"enemy":
			var me: Vector3 = sc.front()
			for s in sc.imperium:
				if not s.up().is_empty() and (to == Vector3.INF or s.center().distance_to(me) < to.distance_to(me)): to = s.center()
		"outpost":
			for i in sc._sites.size():
				if to == Vector3.INF or (i < sc.held.size() and sc.held[i] != 1): to = sc._sites[i]
	if to == Vector3.INF: return
	var cam = sc.hud.cam
	var c = cam.get_ray_intersection(get_viewport().get_visible_rect().size * 0.5)
	if c == null: return
	sc.hud._hands_on()
	cam.global_translate((to - c) * Vector3(1, 0, 1))
	sc.field.fx.ring(to, 3.0, Color(0.4, 0.85, 1.0), 1.6)


## The game's own code as text, for Aurora's code checks: the export keeps it as tokens, this writes them out again on their own lines.
static func source(path: String) -> String:
	var b := FileAccess.get_file_as_bytes(path)
	if b.size() < 13 or b.slice(0, 4).get_string_from_ascii() != "GDSC" or b.decode_u32(4) != 100: return ""
	var n := b.decode_u32(8)
	var d := b.slice(12) if n == 0 else b.slice(12).decompress(n, FileAccess.COMPRESSION_ZSTD)
	if d.size() < 20: return ""
	var ni := d.decode_u32(0)
	var nc := d.decode_u32(4)
	var nl := d.decode_u32(8)
	var nt := d.decode_u32(16)
	var p := 20
	var ids := []
	var con := []
	for i in ni:
		var l := d.decode_u32(p) * 4
		var s := d.slice(p + 4, p + 4 + l)
		for k in l: s[k] = s[k] ^ 0xb6
		ids.append(s.get_string_from_utf32())
		p += 4 + l
	for i in nc:
		con.append(d.decode_var(p))
		p += d.decode_var_size(p)
	var line := {}
	var col := {}
	for i in nl:
		line[d.decode_u32(p)] = d.decode_u32(p + 4)
		p += 8
	for i in nl:
		col[d.decode_u32(p)] = d.decode_u32(p + 4)
		p += 8
	var out := PackedStringArray()
	var at := 1
	var glue := true
	for i in nt:
		var t: int = d[p]
		var idx := 0
		if t & 0x80:
			idx = d.decode_u32(p) >> 8
			t &= 0x7f
			p += 8
		else: p += 5
		if line.has(i) and line[i] > at:
			out.append("\n".repeat(line[i] - at) + "\t".repeat(maxi(0, int(col.get(i, 1)) / 4)))
			at = line[i]
			glue = true
		if t >= T.size(): return ""
		var w: String = str(ids[idx]) if t in [1, 2] else (var_to_str(con[idx]) if t == 3 else T[t])
		if t in [87, 88, 89, 98] or w == "": continue
		out.append(w if glue or w in [")", "]", ",", ".", ":", "("] else " " + w)
		glue = w in ["(", "[", ".", "$", "!", "@"]
	return "".join(out)

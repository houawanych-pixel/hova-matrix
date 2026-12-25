extends Node
## Tells the web page which song fits this moment: stage, chase, battle or clutch. The songs and fades live in music.js.
## Loaded through override.cfg next to index.pck, so a new game export keeps it as long as main.gd still has
## level, playing, alert_t, player, guards and boss.
var web := OS.has_feature("web")
var on := false
var wait := 0.0
var hold := 0.0
var now := ""
var fight := 0.0

func _ready() -> void:
	process_priority = 1000

func _process(dt: float) -> void:
	var g = get_tree().current_scene
	if g == null or not ("alert_t" in g) or not is_instance_valid(g.player): return
	if on:       # the recorded songs are playing, so the game's own two loops stay quiet
		for p in [g._mus, g._dan]:
			if p: p.volume_db = -80
	fight = maxf(0, fight - dt); hold = maxf(0, hold - dt); wait -= dt
	if wait > 0: return
	wait = .25
	var hunted: bool = g.alert_t > 0
	var me: Vector3 = g.player.global_position
	var foes: Array = g.guards.duplicate()
	if is_instance_valid(g.boss) and not foes.has(g.boss): foes.append(g.boss)
	for o in foes:
		if not is_instance_valid(o) or not o.alive(): continue
		if o.st == o.G.CHASE or o.st == o.G.STRIKE:
			hunted = true
			if o.global_position.distance_to(me) < (9.0 if o == g.boss else 4.0): fight = 5.0
	var want := "stage"
	if g.playing and g.player.hp > 0 and hunted: want = "clutch" if g.player.hp <= 34 else ("battle" if fight > 0 else "chase")
	if want == now and hold > 0: return
	if want != now and hold > 0 and want != "clutch": return
	if want != now: hold = 3.0
	now = want
	if web: on = JavaScriptBridge.eval("!!(window.chTune&&chTune('%s',%d))" % [want, int(g.level)], true) == true
	elif want != "": print("TUNE ", want, " level ", g.level, " hp ", g.player.hp)

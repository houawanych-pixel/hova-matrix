# Two small scenes to run inside Homelancer Digital (Godot 4.3, headless). They only read: 1 the ground of each planet, 2 its cities, docks and facilities. Then planets.py draws the maps.
# ---- 1: terr.gd
extends Node
func _ready():
	var N := 480
	for pid in ["veranthos_planet","veranthos_planet_2","veranthos_planet_3"]:
		var g: int = Surface.grid(pid); var W := N * g
		var f := FileAccess.open("/tmp/terr_%s.bin" % pid, FileAccess.WRITE)
		for j in W:
			var row := PackedFloat32Array()
			for i in W:
				var gx := (float(i) + 0.5) / N * Surface.TILE - Surface.EDGE
				var gz := (float(j) + 0.5) / N * Surface.TILE - Surface.EDGE
				var s: Array = Surface.sample(pid, gx, gz); var c: Color = s[1]
				row.append_array(PackedFloat32Array([s[0], c.r, c.g, c.b]))
			f.store_buffer(row.to_byte_array())
		f.close()
		var info := {"grid": g, "tiles": Surface.PLANETS[pid].tiles, "water": range(g*g).map(func(t): return Surface.has_water(pid, t)), "cities": {}, "ct": str(CityPlan.city_tiles(pid))}
		for t in g * g:
			if CityPlan.is_city_tile(pid, t) or CityPlan.is_town(pid, t):
				var m := []
				for y in 100:
					var l := ""
					for x in 100: l += "1" if CityPlan.in_city(pid, t, Vector2((x+.5)*50-2500,(y+.5)*50-2500)) else "0"
					m.append(l)
				info.cities[t] = {"name": CityPlan.city_name(pid, t), "town": CityPlan.is_town(pid, t), "mask": m}
		var h := FileAccess.open("/tmp/terr_%s.json" % pid, FileAccess.WRITE); h.store_string(JSON.stringify(info)); h.close(); print("ok ", pid, " ", g)
	get_tree().quit()

# ---- 2: sites.gd (its own file)
# extends Node
# func _ready():
# 	var out := {}
# 	for pid in ["veranthos_planet","veranthos_planet_2","veranthos_planet_3","new_terra"]:
# 		var o := {"grid": Surface.grid(pid), "tiles": Surface.PLANETS[pid].tiles, "name": Surface.PLANETS[pid].name, "sites": [], "docks": [], "pads": str(Surface.base_pads(pid)), "cities": []}
# 		for s in Surface.facility_sites(pid):
# 			var d := {}
# 			for k in s: d[k] = [s[k].x, s[k].y] if s[k] is Vector2 else (s[k] if not s[k] is Object else "")
# 			o.sites.append(d)
# 		for l in Surface.PLANETS[pid].locations: o.docks.append([l.name, l.tile, l.pos.x, l.pos.y, l.get("faction","")])
# 		for t in Surface.grid(pid) ** 2:
# 			if not CityPlan.is_city_tile(pid, t): continue
# 			var r: Rect2i = CityPlan.rect(pid, t); var c := {"tile": t, "name": CityPlan.city_name(pid, t), "town": CityPlan.is_town(pid, t), "cap": CityPlan.is_capital(pid, t), "dome": CityPlan.domed(pid), "rect": [r.position.x, r.position.y, r.size.x, r.size.y], "region": Data.BLOCK_REGION, "min": Data.BLOCK_MIN, "blocks": []}
# 			for y in r.size.y:
# 				for x in r.size.x:
# 					var q := r.position + Vector2i(x, y); var p := CityPlan.block(pid, t, q); var b := {"at": [q.x, q.y], "out": CityPlan.is_outskirt(pid, t, q), "lots": p.lots.map(func(v): return [v.position.x, v.position.y, v.size.x, v.size.y]), "cells": [], "towers": []}
# 					for k in p.cells: b.cells.append([k.x, k.y, p.cells[k]])
# 					for w in CityPlan.towers(pid, t, q): b.towers.append([w.c.x, w.c.y, w.r, w.sides, w.rot, w.h, w.get("style",""), w.get("main", false)])
# 					c.blocks.append(b)
# 			o.cities.append(c)
# 		out[pid] = o
# 	var f := FileAccess.open("/tmp/sites.json", FileAccess.WRITE); f.store_string(JSON.stringify(out)); f.close(); print("ok"); get_tree().quit()
# 
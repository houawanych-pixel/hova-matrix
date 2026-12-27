extends Node
func _ready():
	var res := {}
	for sid in Data.SYSTEMS:
		var sy: Dictionary = Data.SYSTEMS[sid]
		var cell := func(p) -> Array:
			var c = SystemBuilder.cell_of(p)
			return [snappedf(c.x, 0.01), snappedf(c.y, 0.01)]
		var o := {"name": sy.get("name", sid), "tile": str(sy.get("tile")), "faction": sy.get("faction",""), "role": sy.get("role",""), "sun": cell.call(SystemBuilder.sun_pos_of(sy)), "planets": [], "stations": [], "gates": [], "lanes": [], "other": {}}
		var pl: Array = ([sy["planet"]] if sy.has("planet") else []) + (sy.get("more_planets", []) as Array)
		for b in pl:
			var v: Array = SpaceSystem.PLANET_MAPS.get(b.get("palette",""), SpaceSystem.PLANET_MAPS["terran"])
			o.planets.append({"id": b.get("id",""), "name": b["name"], "at": cell.call(b["pos"]), "size": str(b.get("size","")), "radius": b.get("radius",0), "palette": b.get("palette",""), "moon": b.get("moon",false), "map": str(v[absi(hash(b.get("id",""))) % v.size()])})
		for b in ([sy["station"]] if sy.has("station") else []) + (sy.get("more_stations", []) as Array): o.stations.append({"name": b["name"], "at": cell.call(b["pos"]), "hidden": b.get("hidden", false), "faction": str(b.get("faction","")), "model": str(b.get("model","")), "role": str(b.get("role",""))})
		for g in sy.get("gates", []): o.gates.append({"to": g["to"], "kind": str(g.get("kind","")), "at": cell.call(g["pos"])})
		for s in SystemBuilder.layout_segments(sy): o.lanes.append(str(s))
		for k in sy.keys():
			if not k in ["planet","more_planets","station","more_stations","gates","missions","bar"]: o.other[k] = str(sy[k]).left(2500)
		res[sid] = o
	var f := FileAccess.open("/tmp/all.json", FileAccess.WRITE); f.store_string(JSON.stringify(res)); f.close(); print("done ", res.size()); get_tree().quit()

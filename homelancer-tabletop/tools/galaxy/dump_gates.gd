extends Node
func _ready():
	var o := {}
	for sid in Data.SYSTEMS:
		var l := []
		for g in Data.SYSTEMS[sid].get("gates", []): l.append([g["to"], str(g.get("gkind","")), str(g.get("name",""))])
		o[sid] = l
	print("GG" + JSON.stringify(o)); get_tree().quit()

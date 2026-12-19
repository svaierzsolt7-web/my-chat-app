"""Run inside a disposable factory-startup Blender process."""
import http.client
import json
import math
from pathlib import Path
import sys
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import nexus_studio as studio

def post(path, key, data, status=200, origin=studio.ORIGIN):
    c = http.client.HTTPConnection("127.0.0.1", studio.PORT, timeout=3)
    try:
        c.request("POST", path, json.dumps(data), {"Origin": origin, "X-Nexus-Key": key,
                  "Content-Type": "application/json"})
        r = c.getresponse()
        assert r.status == status, (path, r.status, status, r.read())
        return json.loads(r.read())
    finally:
        c.close()

def close(v,t):
    assert all(abs(a-b)<0.00001 for a,b in zip(v,t)), (tuple(v),t)

def test():
    ctx = bpy.context
    obj = ctx.active_object
    before = len(bpy.data.objects)
    studio.start_bridge()
    studio.tick()
    pair = studio.pair_code
    post("/pair", pair, {}, 403, "https://unexpected.invalid")
    post("/pair", "bad", {}, 401)
    key = post("/pair", pair, {})["key"]
    post("/pair", pair, {}, 401)
    post("/status", "bad", {}, 401)
    post("/sync", key, {}, 404)
    post("/run", key, {}, 404)
    studio.tick()
    status = post("/status", key, {})
    assert status["scene"]["selected"][0]["name"] == obj.name
    rev = status["scene"]["revision"]
    for invalid in ([], [{"shape":"cube","script":"pass"}], [{"shape":"sphere","dimensions":[True,2,1]}],
                    [{"shape":"cube","location":[1,2,float("inf")]}], [{"target":32,"color":[1,0,0,1]}],
                    [{"shape":"cube"}]*65, [{"target":1,"location":[0,0,0]}]*2):
        post("/stage", key, {"revision":rev,"plan":invalid}, 400)
    edit={"target":1,"location":[1,2,3],"dimensions":[2,3,4],"rotation":[0,0,90],"color":[0.1,0.5,0.2,1]}
    plan=[edit]+[{"shape":s,"name":"Test "+s,"location":[i*2,0,1],"dimensions":[1,2,3],
                   "color":[1,0.3,0.4,1]} for i,s in enumerate(studio.SHAPES)]
    job={"revision":rev,"plan":plan}
    post("/stage",key,job)
    post("/stage",key,job,400)
    studio.tick()
    assert studio.pending and len(bpy.data.objects)==before
    close(obj.location,[0,0,0])
    assert bpy.ops.nexus.reject()=={"FINISHED"}
    studio.tick()
    assert not post("/status",key,{})["pending"]
    post("/stage",key,job)
    studio.tick()
    obj.location.x = 5
    try:
        studio.apply_plan(ctx,studio.pending)
        raise AssertionError("stale edit permitted")
    except ValueError:
        pass
    obj.location.x = 0
    assert bpy.ops.nexus.build_scene()=={"FINISHED"}
    studio.tick()
    assert post("/status",key,{})["status"].startswith("Applied 5 new objects and 1 edits")
    assert len(bpy.data.objects)==before+5 and studio.pending is None
    close(obj.location,[1,2,3])
    close(obj.dimensions,[2,3,4])
    close(obj.rotation_euler,[0,0,math.pi/2])
    close(obj.active_material.diffuse_color,edit["color"])
    for shape in studio.SHAPES:
        o = bpy.data.objects["Test "+shape]
        assert o.data.polygons
        close(o.dimensions,[1,2,3])
    # Fail after an edit, material assignment, mesh creation and collection link.
    previous = obj.active_material
    counts = lambda: tuple(map(len,(bpy.data.objects,bpy.data.meshes,bpy.data.materials,bpy.data.collections)))
    old = counts()
    saved = studio.primitive
    def fail(mesh, shape):
        if shape=="sphere":
            raise RuntimeError("fixture failure")
        saved(mesh,shape)
    studio.primitive=fail
    try:
        studio.apply_plan(ctx, {"revision":studio.snapshot(ctx)[0]["revision"],
                            "plan":[dict(edit,location=[55,0,0]),*plan[1:]]})
        raise AssertionError("failure expected")
    except RuntimeError:
        pass
    finally:
        studio.primitive=saved
    close(obj.location,[1,2,3])
    assert counts()==old and obj.active_material==previous
    assert bpy.ops.nexus.build_scene(manual=True)=={"FINISHED"}
    post("/disconnect",key,{})
    post("/status",key,{},401)
    studio.tick()
    assert not studio.paired
    print("PASS • pairing, origin, validation, five primitives, edit, stale scene, rejection, rollback, manual build, disconnect")

studio.register()
try:
    test()
finally:
    studio.unregister()

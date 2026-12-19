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

def test_review_changes(ctx, key, obj):
    """The same rules must hold when queued, drawn in the sidebar, and applied."""
    original = ctx.window.scene
    before = len(bpy.data.objects)
    initial = post("/status", key, {})["scene"]["revision"]
    add = {"shape":"cube", "name":"Oak worktop", "location":[0,0,0.765], "dimensions":[1.8,0.8,0.07]}
    create = {"revision":initial, "plan":[add]}
    mixed = {"revision":initial, "plan":[add, {"target":1,"location":[8,0,0]}]}
    for invalid in (None, "", 10, initial.split(".")[0], initial+"0"):
        post("/stage", key, dict(create, revision=invalid), 400)
    # Move the selected cube after preview. No stale edits, even in mixed jobs.
    obj.location.x = 4
    studio.tick()
    post("/stage", key, mixed, 400)
    post("/stage", key, create)
    obj.select_set(False)
    studio.tick()
    assert studio.pending == create and len(bpy.data.objects) == before
    # A different scene is never a safe destination, even with no edits.
    other = bpy.data.scenes.new("Other test scene")
    try:
        ctx.window.scene = other
        assert studio.review_issue(studio.snapshot(ctx)[0], initial, create["plan"])
        try:
            studio.apply_plan(ctx, create)
            raise AssertionError("cross-scene creation permitted")
        except ValueError:
            pass
        assert not other.objects and len(bpy.data.objects) == before
    finally:
        ctx.window.scene = original
        bpy.data.scenes.remove(other)
    obj.select_set(True)
    obj.location.x = 7
    ctx.view_layer.update()
    assert not studio.review_issue(studio.snapshot(ctx)[0], initial, create["plan"])
    assert studio.review_issue(studio.snapshot(ctx)[0], initial, mixed["plan"])
    assert studio.review_issue(None, initial, create["plan"])
    assert bpy.ops.nexus.build_scene() == {"FINISHED"}
    studio.tick()
    assert len(bpy.data.objects) == before + 1 and not studio.pending
    close(obj.location, [7,0,0])
    close(bpy.data.objects["Oak worktop"].dimensions, add["dimensions"])
    obj.location.x = 0
    ctx.view_layer.update()
    studio.tick()
    # A different selected object with the same target number must never inherit an edit.
    post("/stage",key,mixed)
    studio.tick()
    assert studio.pending == mixed
    replacement = bpy.data.objects["Oak worktop"]
    obj.select_set(False)
    replacement.select_set(True)
    try:
        studio.apply_plan(ctx, studio.pending)
        raise AssertionError("stale edit of replacement permitted")
    except ValueError:
        pass
    close(replacement.location, add["location"])
    assert len(bpy.data.objects) == before + 1
    assert bpy.ops.nexus.reject() == {"FINISHED"}
    replacement.select_set(False)
    obj.select_set(True)
    studio.tick()
    print("PASS • selection changes before and after staging, scene changes, mixed edits, replacement mesh")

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
    test_review_changes(ctx, key, obj)
    before = len(bpy.data.objects)
    status = post("/status", key, {})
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

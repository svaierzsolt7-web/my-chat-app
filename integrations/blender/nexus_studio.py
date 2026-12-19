bl_info = {"name": "Nexus 3D Studio", "version": (0, 1, 0), "blender": (4, 0, 0), "category": "3D View"}
import bpy
import json
import math

def vector(value, size=3, limit=10000):
    if not isinstance(value, list) or len(value) != size:
        raise ValueError("Invalid vector")
    if any(type(x) not in (int, float) or not math.isfinite(x) or abs(x) > limit for x in value):
        raise ValueError("Invalid numeric value")
    return value

def validate(raw):
    plan = json.loads(raw)
    if not isinstance(plan, list) or len(plan) > 250:
        raise ValueError("Expected up to 250 objects")
    for item in plan:
        if not isinstance(item, dict) or item.get("shape") not in ("cube", "sphere", "cylinder", "cone"):
            raise ValueError("Unsupported shape")
        vector(item.get("location", [0,0,0]))
        dims = vector(item.get("dimensions", [1,1,1]))
        if min(dims) <= 0:
            raise ValueError("Dimensions must be positive")
        vector(item.get("rotation", [0,0,0]))
        color = vector(item.get("color", [0.5,0.5,0.5,1]), 4, 1)
        if min(color) < 0:
            raise ValueError("Invalid color")
        if not isinstance(item.get("name", "Nexus Object"), str):
            raise ValueError("Invalid name")
    return plan

class NEXUS_OT_build(bpy.types.Operator):
    bl_idname = "nexus.build_scene"
    bl_label = "Build Nexus Plan"
    bl_options = {'REGISTER', 'UNDO'}
    def execute(self, context):
        created = []
        materials = []
        try:
            plan = validate(context.scene.nexus_plan)
            for item in plan:
                ops = {"cube": bpy.ops.mesh.primitive_cube_add,
                       "sphere": bpy.ops.mesh.primitive_uv_sphere_add,
                       "cylinder": bpy.ops.mesh.primitive_cylinder_add,
                       "cone": bpy.ops.mesh.primitive_cone_add}
                ops[item["shape"]](location=item.get("location", [0,0,0]))
                obj = context.object
                created.append(obj)
                obj.name = item.get("name", "Nexus Object")[:80]
                obj.dimensions = item.get("dimensions", [1,1,1])
                obj.rotation_euler = [math.radians(x) for x in item.get("rotation", [0,0,0])]
                mat = bpy.data.materials.new(obj.name + " Material")
                materials.append(mat)
                mat.diffuse_color = item.get("color", [0.5,0.5,0.5,1])
                mat.use_nodes = True
                mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = mat.diffuse_color
                obj.data.materials.append(mat)
            self.report({'INFO'}, f"Created {len(created)} objects")
            return {'FINISHED'}
        except Exception as exc:
            for obj in created:
                bpy.data.objects.remove(obj, do_unlink=True)
            for mat in materials:
                if mat.users == 0:
                    bpy.data.materials.remove(mat)
            self.report({'ERROR'}, str(exc))
            return {'CANCELLED'}

class NEXUS_PT_studio(bpy.types.Panel):
    bl_label = "Nexus 3D Studio"
    bl_idname = "NEXUS_PT_studio"
    bl_space_type = 'VIEW_3D'
    bl_region_type = 'UI'
    bl_category = 'Nexus'
    def draw(self, context):
        self.layout.prop(context.scene, "nexus_plan", text="JSON plan")
        self.layout.operator("nexus.build_scene")

def register():
    bpy.utils.register_class(NEXUS_OT_build)
    bpy.utils.register_class(NEXUS_PT_studio)
    bpy.types.Scene.nexus_plan = bpy.props.StringProperty(default='[{"shape":"cube","dimensions":[4,4,8],"location":[0,0,4]}]')

def unregister():
    del bpy.types.Scene.nexus_plan
    bpy.utils.unregister_class(NEXUS_PT_studio)
    bpy.utils.unregister_class(NEXUS_OT_build)

if __name__ == "__main__":
    register()

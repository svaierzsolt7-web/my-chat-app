"""Render the original Nexus Snow Bloom scene in offline Blender Cycles.

blender -b -t 2 -P scripts/render-snow-bloom.py -- /path/to/frames
Use --proof after the output path to render a single frame.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector


rng = random.Random(7422)
args = sys.argv[sys.argv.index("--") + 1:]
output = Path(args[0])
output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.use_denoising = False
scene.cycles.adaptive_threshold = .10
scene.cycles.max_bounces = 5
scene.cycles.transmission_bounces = 4
scene.render.film_transparent = True
scene.render.resolution_x = 336
scene.render.resolution_y = 448
scene.render.resolution_percentage = 100
scene.render.fps = 12
scene.frame_start = 1
scene.frame_end = 96
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Blue hour")
scene.world.color = (.14,.20,.28)
bpy.ops.object.camera_add(location=(0, .04, 10))
scene.camera = bpy.context.object
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 7.5


def smooth(low, high, value):
    weight = max(0,min(1,(value-low)/(high-low)))
    return weight * weight * (3-2*weight)


def light(position, color, power, size):
    bpy.ops.object.light_add(type="AREA", location=position)
    lamp = bpy.context.object
    lamp.data.color = color
    lamp.data.energy = power
    lamp.data.size = size
    lamp.rotation_euler = (-lamp.location + Vector((0, -.4, 0))).to_track_quat("-Z", "Y").to_euler()


light((-2.4,3.4,3.7),(.53,.75,1),260,1.95)
light((3.1,-.9,2.9),(.36,1,.86),145,2.7)
light((-.6,1.6,-3.4),(.62,.68,1),210,.85)
light((0,-2.1,2.7),(.86,.55,1),52,1.8)


def material(name):
    item=bpy.data.materials.new(name)
    item.use_nodes=True
    item.node_tree.nodes.clear()
    return item,item.node_tree


def surface(graph,pigment,opacity):
    mix=graph.nodes.new("ShaderNodeMixShader")
    graph.links.new(opacity,mix.inputs[0])
    graph.links.new(graph.nodes.new("ShaderNodeBsdfTransparent").outputs[0],mix.inputs[1])
    graph.links.new(pigment,mix.inputs[2])
    graph.links.new(mix.outputs[0],graph.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])


def math_value(graph,op,left,right):
    node=graph.nodes.new("ShaderNodeMath")
    node.operation=op
    for socket,value in zip(node.inputs,[left,right]):
        if isinstance(value,(float,int)):
            socket.default_value=value
        else:
            graph.links.new(value,socket)
    return node.outputs[0]


def crystal_mat(name,color):
    mat,graph=material(name)
    principled=graph.nodes.new("ShaderNodeBsdfPrincipled")
    principled.inputs["Base Color"].default_value=(*color,1)
    principled.inputs["IOR"].default_value=1.31
    principled.inputs["Transmission Weight"].default_value=.54
    principled.inputs["Coat Weight"].default_value=.48
    principled.inputs["Coat Roughness"].default_value=.12
    principled.inputs["Emission Color"].default_value=(.028,.081,.15,1)
    principled.inputs["Emission Strength"].default_value=.17
    source=graph.nodes.new("ShaderNodeTexCoord")
    noise=graph.nodes.new("ShaderNodeTexNoise")
    graph.links.new(source.outputs["Generated"],noise.inputs["Vector"])
    noise.inputs["Scale"].default_value=29
    noise.inputs["Detail"].default_value=5
    noise.inputs["Roughness"].default_value=.69
    rough=math_value(graph,"ADD",.10,math_value(graph,"MULTIPLY",.34,noise.outputs["Fac"]))
    graph.links.new(rough,principled.inputs["Roughness"])
    bump=graph.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value=.42
    bump.inputs["Distance"].default_value=.046
    graph.links.new(noise.outputs["Fac"],bump.inputs["Height"])
    graph.links.new(bump.outputs[0],principled.inputs["Normal"])
    fade=graph.nodes.new("ShaderNodeValue")
    surface(graph,principled.outputs[0],fade.outputs[0])
    return mat,fade


ice=[crystal_mat("Blue glacial ice",(.40,.71,.98)),crystal_mat("Hoarfrost",(.76,.88,1))]
clusters=[]
debris=[]
for branch in range(11):
    direction=math.pi+rng.uniform(-1.25,1.25) if branch<6 else rng.uniform(.14,2.92)
    base=Vector((rng.uniform(-1.32,1.29),rng.uniform(-.22,.24)+.26,rng.uniform(-.28,.25)))
    length=rng.uniform(.52,1.31)
    for twig in range(7):
        angle=direction+rng.uniform(-.68,.68)
        axis=Vector((math.cos(angle),math.sin(angle),rng.uniform(-.7,.7))).normalized()
        radius=rng.uniform(.035,.105)*(1 if twig<4 else .65)
        crystal_length=length*rng.uniform(.48,1.19)
        nodes=[]
        for level,width in [(0,.83),(.16,1),(.66,.96),(.85,.65),(1,.12)]:
            for side in range(6):
                spin=side*math.tau/6
                ridge=radius*width*(rng.uniform(.84,1.10))
                nodes.append((ridge*math.cos(spin),ridge*math.sin(spin),crystal_length*level))
        faces=[tuple(reversed(range(6))),tuple(range(24,30))]
        for ring in range(4):
            for side in range(6):
                first=ring*6+side
                next_side=ring*6+(side+1)%6
                faces.append((first,next_side,next_side+6,first+6))
        mesh=bpy.data.meshes.new("Faceted ice with inclusions")
        mesh.from_pydata(nodes,[],faces)
        mesh.update()
        item=bpy.data.objects.new("Ice dendrite",mesh)
        scene.collection.objects.link(item)
        item.data.materials.append(ice[rng.randrange(2)][0])
        bevel=item.modifiers.new("Fine crystal edges","BEVEL")
        bevel.width=.008
        bevel.segments=2
        bevel.limit_method="ANGLE"
        item.rotation_euler=axis.to_track_quat("Z","Y").to_euler()
        offset=base+axis*rng.uniform(0,.30)
        item.location=offset
        start=.11+branch*.023+twig*.027
        clusters.append((item,start,rng.uniform(.19,.32)))
        if twig in (2,5):
            fragment=bpy.data.objects.new("Ice fracture shard",mesh)
            scene.collection.objects.link(fragment)
            fragment.rotation_euler=item.rotation_euler.copy()
            debris.append((fragment,offset+axis*crystal_length*.76,axis,rng.uniform(.58,.69),item.rotation_euler.to_quaternion()))


def glow(name,color,intensity):
    mat,graph=material(name)
    light=graph.nodes.new("ShaderNodeEmission")
    light.inputs["Color"].default_value=(*color,1)
    light.inputs["Strength"].default_value=intensity
    opacity=graph.nodes.new("ShaderNodeValue")
    surface(graph,light.outputs[0],opacity.outputs[0])
    return mat,opacity,graph


auroras=[]
for i,color in enumerate([(.055,.85,.38),(.20,.22,1),(.40,.15,.86)]):
    mat,opacity,graph=glow("Aurora curtain",color,1.8)
    pigment=next(node for node in graph.nodes if node.type=="EMISSION")
    texture=graph.nodes.new("ShaderNodeTexNoise")
    source=graph.nodes.new("ShaderNodeTexCoord")
    graph.links.new(source.outputs["Generated"],texture.inputs["Vector"])
    texture.inputs["Scale"].default_value=10
    texture.inputs["Detail"].default_value=4.2
    attribute=graph.nodes.new("ShaderNodeAttribute")
    attribute.attribute_name="curtain_fade"
    visibility=math_value(graph,"MULTIPLY",attribute.outputs["Fac"],opacity.outputs[0])
    visibility=math_value(graph,"MULTIPLY",visibility,texture.outputs["Fac"])
    mix=next(node for node in graph.nodes if node.type=="MIX_SHADER")
    graph.links.new(visibility,mix.inputs[0])
    graph.links.new(pigment.outputs[0],mix.inputs[2])
    grid=48
    mesh=bpy.data.meshes.new("Ribbon mesh")
    mesh.from_pydata([(0,0,0)]*(grid*13),[],[
        (x*13+y,(x+1)*13+y,(x+1)*13+y+1,x*13+y+1)
        for x in range(grid-1) for y in range(12)
    ])
    attribute=mesh.attributes.new("curtain_fade","FLOAT","POINT")
    for x in range(grid):
        for y in range(13):
            attribute.data[x*13+y].value=(max(0,math.sin(math.pi*x/(grid-1)))**.5)*(
                max(0,math.sin(math.pi*y/12))**2.3)
    curtain=bpy.data.objects.new("Polar aurora",mesh)
    scene.collection.objects.link(curtain)
    mesh.materials.append(mat)
    auroras.append((mesh,opacity,i,grid))

snow_mat,snow_fade,_=glow("Snow scatter",(.55,.72,1),1.6)
flakes=[]
for i in range(139):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.008,.022))
    item=bpy.context.object
    item.data.materials.append(snow_mat)
    flakes.append((item,rng.uniform(-2.4,2.4),rng.random(),rng.uniform(.38,1.08),rng.uniform(-.65,1.4)))


def render(frame):
    scene.frame_set(frame)
    phase=(frame-1)/95
    veil=smooth(.02,.18,phase)*(1-smooth(.81,.985,phase))
    for _,opacity in ice:
        opacity.outputs[0].default_value=veil
    snow_fade.outputs[0].default_value=veil*.9
    for item,start,duration in clusters:
        growth=smooth(start,start+duration,phase)
        item.scale=(.18+.82*growth,.18+.82*growth,max(.001,growth))
        item.hide_render=growth<.013
    for item,origin,axis,start,rotation in debris:
        travel=max(0,phase-start)
        item.hide_render=travel<=0
        item.scale=(.21,.21,.34)
        item.location=origin+axis*travel*2.8+Vector((0,-8*travel**2,travel*1.1))
        item.rotation_euler=(rotation @ Quaternion((0,1,0),travel*7.7)).to_euler()
    for mesh,opacity,index,grid in auroras:
        opacity.outputs[0].default_value=veil*(.21-index*.038)*(1-.36*smooth(.35,.69,phase))
        for x in range(grid):
            width=x/(grid-1)
            slide=1.7*phase+index*.5
            ripple=.22*math.sin(width*9+slide)+.10*math.sin(width*23-slide)
            for y in range(13):
                height=y/12
                mesh.vertices[x*13+y].co=(
                    (width-.5)*5.7,
                    1.55+index*.19+ripple+height*(.55+.19*math.sin(width*14+slide)),
                    -.85-index*.09+height*.36,
                )
        mesh.update()
    for item,x,seed,speed,depth in flakes:
        life=(seed+phase*speed)%1
        drift=.21*math.sin(seed*30+phase*7)+.39*life
        item.location=(x+drift,2.34-life*4.65,depth)
        opacity=smooth(0,.13,life)*(1-smooth(.94,1,life))
        scale=(.45+speed*.5)*opacity
        item.scale=(scale,scale*(1+.26*speed),scale)
    scene.render.filepath=str(output/f"{frame:04}.png")
    bpy.ops.render.render(write_still=True)


for frame in ([63] if "--proof" in args else range(1,97)):
    render(frame)

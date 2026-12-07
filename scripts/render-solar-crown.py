"""Render the original Nexus Solar Crown eclipse in offline Blender Cycles.

blender -b -t 2 -P scripts/render-solar-crown.py -- /path/to/frames
Use --proof after the output path to render frame 55 only.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector


randomizer = random.Random(81427)
TAU = math.tau
FRAME_COUNT = 96
args = sys.argv[sys.argv.index("--") + 1:]
output = Path(args[0])
output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 10
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.11
scene.cycles.max_bounces = 4
scene.cycles.transparent_max_bounces = 6
scene.render.film_transparent = True
scene.render.resolution_x = 336
scene.render.resolution_y = 448
scene.render.resolution_percentage = 100
scene.render.fps = 12
scene.frame_start = 1
scene.frame_end = FRAME_COUNT
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"

world = bpy.data.worlds.new("Space")
scene.world = world
world.color = (0, 0, 0)
bpy.ops.object.camera_add(location=(0, 0.05, 11))
camera = bpy.context.object
camera.data.type = "ORTHO"
camera.data.ortho_scale = 7.8
scene.camera = camera


def smooth(low, high, value):
    fraction = min(1, max(0, (value - low) / (high - low)))
    return fraction * fraction * (3 - 2 * fraction)


def node_material(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    graph = material.node_tree
    graph.nodes.clear()
    return material, graph


def math_node(graph, operator, a, b=None):
    node = graph.nodes.new("ShaderNodeMath")
    node.operation = operator
    for value, socket in zip((a, b), node.inputs):
        if isinstance(value, (int, float)):
            socket.default_value = value
        elif value is not None:
            graph.links.new(value, socket)
    return node.outputs[0]


def noise(graph, coords, scale, detail, distortion=0):
    node = graph.nodes.new("ShaderNodeTexNoise")
    graph.links.new(coords, node.inputs["Vector"])
    node.inputs["Scale"].default_value = scale
    node.inputs["Detail"].default_value = detail
    node.inputs["Distortion"].default_value = distortion
    return node.outputs["Fac"]


def ramp(graph, value, stops):
    node = graph.nodes.new("ShaderNodeValToRGB")
    graph.links.new(value, node.inputs[0])
    colors = node.color_ramp
    colors.elements.remove(colors.elements[1])
    for index, (position, color) in enumerate(stops):
        point = colors.elements.new(position) if index else colors.elements[0]
        point.position = position
        point.color = (*color, 1)
    return node.outputs["Color"]


def emitter(graph, color, power):
    shader = graph.nodes.new("ShaderNodeEmission")
    for item, name in [(color, "Color"), (power, "Strength")]:
        if isinstance(item, (int, float, tuple)):
            shader.inputs[name].default_value = item
        else:
            graph.links.new(item, shader.inputs[name])
    return shader.outputs[0]


def output_surface(graph, surface, alpha=None):
    if alpha is not None:
        mix = graph.nodes.new("ShaderNodeMixShader")
        graph.links.new(alpha, mix.inputs[0])
        graph.links.new(graph.nodes.new("ShaderNodeBsdfTransparent").outputs[0], mix.inputs[1])
        graph.links.new(surface, mix.inputs[2])
        surface = mix.outputs[0]
    graph.links.new(surface, graph.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])


def sphere(name, radius, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=radius)
    item = bpy.context.object
    item.name = name
    item.data.materials.append(material)
    for face in item.data.polygons:
        face.use_smooth = True
    return item


# Very fine granulation mixes hot radiating cells with cooler turbulent lanes.
sun_mat, graph = node_material("Photospheric granulation")
local = graph.nodes.new("ShaderNodeTexCoord").outputs["Generated"]
grains = noise(graph, local, 54, 5, .27)
cells = noise(graph, local, 17, 4, .53)
density = math_node(graph, "MULTIPLY", grains, cells)
solar_color = ramp(graph, density, [
    (.025, (.14, .003, .001)),
    (.1, (.29, .014, .001)),
    (.23, (.89, .11, .006)),
    (.32, (1, .37, .035)),
    (.47, (1, .75, .31)),
])
facing = graph.nodes.new("ShaderNodeLayerWeight").outputs["Facing"]
power = math_node(graph, "ADD", .55, math_node(graph, "MULTIPLY", 3.8, facing))
sun_alpha = graph.nodes.new("ShaderNodeValue")
output_surface(graph, emitter(graph, solar_color, power), sun_alpha.outputs[0])
sun = sphere("Sun", 1.20, sun_mat)

moon_mat, graph = node_material("Basalt and lunar regolith")
local = graph.nodes.new("ShaderNodeTexCoord").outputs["Generated"]
craters = graph.nodes.new("ShaderNodeTexVoronoi")
craters.feature = "DISTANCE_TO_EDGE"
craters.inputs["Scale"].default_value = 34
graph.links.new(local, craters.inputs["Vector"])
roughness = noise(graph, local, 9, 5, .8)
crust = ramp(graph, roughness, [(0.22, (.003, .0025, .003)), (.8, (.042, .031, .035))])
shader = graph.nodes.new("ShaderNodeBsdfPrincipled")
graph.links.new(crust, shader.inputs["Base Color"])
graph.links.new(crust, shader.inputs["Emission Color"])
shader.inputs["Emission Strength"].default_value = .095
shader.inputs["Roughness"].default_value = .94
bump = graph.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = .65
bump.inputs["Distance"].default_value = .095
graph.links.new(craters.outputs[0], bump.inputs["Height"])
graph.links.new(bump.outputs[0], shader.inputs["Normal"])
moon_alpha = graph.nodes.new("ShaderNodeValue")
output_surface(graph, shader.outputs[0], moon_alpha.outputs[0])
moon = sphere("Occulting moon", 1.21, moon_mat)
moon.rotation_euler = (.44, .2, -.35)

bpy.ops.object.light_add(type="AREA", location=(-2.4, 2.2, 4.5))
light = bpy.context.object
light.rotation_euler = (Vector((0, 0.65, 0)) - light.location).to_track_quat("-Z", "Y").to_euler()
light.data.energy = 19
light.data.color = (.72, .77, 1)
light.data.shape = "DISK"
light.data.size = 2.3

# Sculpted stellar corona with a patchy optical depth and true transparent pixels.
corona_mat, graph = node_material("Optically thin corona")
local = graph.nodes.new("ShaderNodeTexCoord").outputs["Object"]
vector = graph.nodes.new("ShaderNodeVectorMath")
vector.operation = "LENGTH"
graph.links.new(local, vector.inputs[0])
radius = vector.outputs["Value"]
xyz = graph.nodes.new("ShaderNodeSeparateXYZ")
graph.links.new(local, xyz.inputs[0])
angle = math_node(graph, "ARCTAN2", xyz.outputs[1], xyz.outputs[0])
corona_time = graph.nodes.new("ShaderNodeValue")
fine_rays = math_node(graph, "SINE", math_node(graph, "ADD", math_node(graph, "MULTIPLY", 73, angle),
                                             math_node(graph, "MULTIPLY", 17, radius)))
slow_rays = math_node(graph, "SINE", math_node(graph, "ADD", math_node(graph, "MULTIPLY", 11, angle),
                                             corona_time.outputs[0]))
stream_strength = math_node(graph, "POWER", math_node(graph, "ADD", .53,
                            math_node(graph, "MULTIPLY", .44, slow_rays)), 4)
distance = math_node(graph, "MAXIMUM", 0, math_node(graph, "SUBTRACT", radius, 1.16))
rate = math_node(graph, "SUBTRACT", 7.5, math_node(graph, "MULTIPLY", 3.6, stream_strength))
tail = math_node(graph, "EXPONENT", math_node(graph, "MULTIPLY", -1,
                 math_node(graph, "MULTIPLY", rate, distance)))
patches = noise(graph, local, 12, 4, .77)
grain = math_node(graph, "MULTIPLY", patches, math_node(graph, "ADD", .64,
                  math_node(graph, "MULTIPLY", .33, fine_rays)))
corona_alpha = graph.nodes.new("ShaderNodeValue")
opacity = math_node(graph, "MINIMUM", .75, math_node(graph, "MULTIPLY", tail,
                   math_node(graph, "MULTIPLY", grain, corona_alpha.outputs[0])))
corona_color = ramp(graph, distance, [
    (0, (1, .46, .16)),
    (.13, (1, .18, .033)),
    (.48, (.93, .015, .003)),
    (1, (.53, .008, .002)),
])
output_surface(graph, emitter(graph, corona_color, 1.35), opacity)
bpy.ops.mesh.primitive_circle_add(vertices=128, radius=2.48, fill_type="NGON")
corona = bpy.context.object
corona.name = "Coronal scattering"
corona.data.materials.append(corona_mat)

# Magnetic paths rise from two sunspots; twisted sub-strands travel independently.
filaments = []
pulse_nodes = []
for index, color in enumerate([(1, .028, .003, 1), (1, .11, .009, 1), (1, .34, .04, 1)]):
    material, graph = node_material(f"Prominence plasma {index}")
    intensity = graph.nodes.new("ShaderNodeValue")
    output_surface(graph, emitter(graph, color, 1.7 + index * 1.05), intensity.outputs[0])
    pulse_nodes.append((material, intensity))

for index in range(124):
    group = index % 4
    phase = randomizer.uniform(0, TAU)
    variation = randomizer.random()
    path = bpy.data.curves.new(f"Flux tube {index}", "CURVE")
    path.dimensions = "3D"
    path.resolution_u = 1
    path.bevel_depth = .0015 + .0045 * variation
    path.bevel_resolution = 0
    points = path.splines.new("POLY")
    points.points.add(24)
    item = bpy.data.objects.new(path.name, path)
    scene.collection.objects.link(item)
    path.materials.append(pulse_nodes[index % 3][0])
    filaments.append((item, points, group, phase, variation))

flares = []
for index in range(75):
    phase = randomizer.random()
    angle = randomizer.uniform(.05, 2.8) if index % 3 else randomizer.uniform(3.0, 6.1)
    speed = randomizer.uniform(.25, 1.05)
    size = randomizer.uniform(.0035, .014)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=size)
    fleck = bpy.context.object
    fleck.data.materials.append(pulse_nodes[index % 3][0])
    flares.append((fleck, phase, angle, speed))


def render(frame):
    scene.frame_set(frame)
    clock = (frame - 1) / (FRAME_COUNT - 1)
    visibility = smooth(.015, .18, clock) * (1 - smooth(.80, .995, clock))
    totality = smooth(.22, .53, clock) * (1 - smooth(.68, .93, clock))
    sun.location = (-.20, .85, .08)
    moon.location = (-.2 + (clock - .59) * 3.90, .88 + .12 * (clock - .55), 2.3)
    sun.rotation_euler.y = clock * .48
    sun_alpha.outputs[0].default_value = visibility
    moon_alpha.outputs[0].default_value = visibility * smooth(.06, .27, clock)
    corona.location = (sun.location.x, sun.location.y, -.14)
    corona_time.outputs[0].default_value = clock * 2.8
    corona_alpha.outputs[0].default_value = visibility * (.62 + totality * .94)
    for index, (_, pulse) in enumerate(pulse_nodes):
        pulse.outputs[0].default_value = visibility * (.35 + .55 * totality) * (
            .76 + .24 * math.sin(clock * 18.4 + index * 1.7))
    for item, points, group, phase, variation in filaments:
        when = smooth(.08 + group * .08, .40 + group * .04, clock)
        peak = (.13 + group * .11 + variation * .16) * (0.32 + .7 * when + .25 * totality)
        origin = (.37, 1.58, 2.79, 5.04)[group] + .26 * (variation - .5)
        length = (.47, .92, .42, .95)[group]
        for index, entry in enumerate(points.points):
            portion = index / (len(points.points) - 1)
            arch = math.sin(math.pi * portion) ** 1.16
            longitude = origin + length * portion + .035 * arch * math.cos(phase + portion * 13 - clock * 21)
            height = 1.17 + arch * (peak + .055 * math.sin(phase + portion * 8 - clock * 20))
            entry.co = height * math.cos(longitude), height * math.sin(longitude), .13 + .30 * arch * math.cos(phase), 1
            entry.radius = .36 + .64 * arch
        item.location = sun.location
    for fleck, phase, angle, speed in flares:
        life = (clock * (1.15 + speed) + phase) % 1
        radius = 1.18 + 1.36 * life * speed
        direction = angle + .19 * life * math.sin(phase * TAU)
        fleck.location = (
            sun.location.x + radius * math.cos(direction),
            sun.location.y + radius * math.sin(direction),
            .18 + .24 * life,
        )
        grain = math.sin(math.pi * life) ** 1.5
        fleck.scale = (grain * (1 + life * 2), grain, grain)
        fleck.rotation_euler.z = direction
    scene.render.filepath = str(output / f"{frame:04}.png")
    bpy.ops.render.render(write_still=True)


for current_frame in ([55] if "--proof" in args else range(1, FRAME_COUNT + 1)):
    render(current_frame)

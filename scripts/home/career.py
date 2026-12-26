"""Render the existing desk model for the bilingual career intro with Blender 4.5."""
from pathlib import Path
import bpy
from mathutils import Vector

assets = Path(__file__).resolve().parents[2] / "static"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 48
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
prefs = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA", "HIP", "METAL"):
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
    except TypeError:
        continue
    if any(d.type == backend for d in prefs.devices):
        for d in prefs.devices:
            d.use = d.type == backend
        scene.cycles.device = "GPU"
        break

bpy.ops.import_scene.gltf(filepath=str(assets / "assets/home/porsche.glb"))
floor = min((obj.matrix_world @ v.co).z for obj in scene.objects if obj.type == "MESH" for v in obj.data.vertices)
bpy.ops.mesh.primitive_plane_add(size=70, location=(0, 0, floor))
bpy.context.object.is_shadow_catcher = True
scene.world = bpy.data.worlds.new("Softbox")
scene.world.color = (0.18, 0.205, 0.24)

def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()

def softbox(pos, size, power, color):
    bpy.ops.object.light_add(type="AREA", location=pos)
    lamp = bpy.context.object
    lamp.data.shape = "RECTANGLE"
    lamp.data.size, lamp.data.size_y = size
    lamp.data.energy = power
    lamp.data.color = color
    aim(lamp, (0, 0, 0.55))

softbox((1, -3.8, 6), (4.8, 2.4), 340, (1, 0.94, 0.87))
softbox((-2.2, 4, 5), (4.8, 0.95), 370, (0.78, 0.9, 1))
softbox((4, 1, 5.2), (5, 1.2), 195, (1, 0.95, 0.88))
softbox((5, -3, 0.9), (3.4, 0.6), 82, (0.87, 0.95, 1))

bpy.ops.object.camera_add(location=(7.85, -6.45, 2.87))
scene.camera = bpy.context.object
scene.camera.data.lens = 78
aim(scene.camera, (0, -0.19, 0.58))
scene.render.resolution_x = 1440
scene.render.resolution_y = 840
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - High Contrast"
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 94
scene.render.filepath = str(assets / "images/career/vaillant-porsche.webp")
# Feather the shadow catcher's outer margin into both page themes.
scene.use_nodes = True
nodes = scene.node_tree.nodes
link = scene.node_tree.links.new
bounds = nodes.new("CompositorNodeBoxMask")
aspect = scene.render.resolution_y / scene.render.resolution_x
bounds.inputs["Size"].default_value = (0.90, aspect * 0.84)
feather = nodes.new("CompositorNodeBlur")
feather.filter_type = "GAUSS"
feather.size_x = feather.size_y = 68
link(bounds.outputs[0], feather.inputs[0])
fade = nodes.new("CompositorNodeSetAlpha")
fade.mode = "APPLY"
link(nodes.get("Render Layers").outputs["Image"], fade.inputs["Image"])
link(feather.outputs[0], fade.inputs["Alpha"])
link(fade.outputs[0], nodes.get("Composite").inputs["Image"])
bpy.ops.render.render(write_still=True)

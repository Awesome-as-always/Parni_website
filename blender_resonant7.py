import bpy
import math
import random

# Clear existing objects
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()

# Create main sphere
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.5, location=(0, 0, 0))
sphere = bpy.context.active_object

# Add metallic material
metal_mat = bpy.data.materials.new(name="MetallicSurface")
metal_mat.use_nodes = True
nodes = metal_mat.node_tree.nodes
links = metal_mat.node_tree.links

# Clear default nodes
nodes.clear()

# Create nodes for metallic surface
output = nodes.new('ShaderNodeOutputMaterial')
principled = nodes.new('ShaderNodeBsdfPrincipled')
noise = nodes.new('ShaderNodeTexNoise')
color_ramp = nodes.new('ShaderNodeValToRGB')
mapping = nodes.new('ShaderNodeMapping')
tex_coord = nodes.new('ShaderNodeTexCoord')

# Set up metallic properties
principled.inputs['Metallic'].default_value = 1.0
principled.inputs['Roughness'].default_value = 0.2

# Connect nodes
links.new(tex_coord.outputs['Generated'], mapping.inputs[0])
links.new(mapping.outputs[0], noise.inputs[0])
links.new(noise.outputs[0], color_ramp.inputs[0])
links.new(color_ramp.outputs[0], principled.inputs['Base Color'])
links.new(principled.outputs[0], output.inputs[0])

# Add color ramp for veins
color_ramp.color_ramp.elements[0].position = 0.3
color_ramp.color_ramp.elements[0].color = (0.8, 0.1, 0.1, 1)  # Solar red
color_ramp.color_ramp.elements[1].position = 0.7
color_ramp.color_ramp.elements[1].color = (0.8, 0.2, 0.8, 1)  # Fuscia

# Assign material to sphere
sphere.data.materials.append(metal_mat)

# Add emission shader for internal glow
glow_mat = bpy.data.materials.new(name="InternalGlow")
glow_mat.use_nodes = True
glow_nodes = glow_mat.node_tree.nodes
glow_links = glow_mat.node_tree.links

# Create inner sphere for glow
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.4, location=(0, 0, 0))
inner_sphere = bpy.context.active_object

# Set up glow material
emission = glow_nodes.new('ShaderNodeEmission')
emission.inputs['Color'].default_value = (1, 0.3, 0.8, 1)  # Purple-fuscia
emission.inputs['Strength'].default_value = 5.0

# Connect emission to output
output = glow_nodes['Material Output']
glow_links.new(emission.outputs[0], output.inputs[0])

# Assign glow material to inner sphere
inner_sphere.data.materials.append(glow_mat)

# Add animation drivers for pulsing effect
def add_pulse_driver(obj, data_path, amplitude=0.1, frequency=2.0):
    driver = obj.driver_add(data_path).driver
    driver.type = 'SCRIPTED'
    var = driver.variables.new()
    var.name = 'frame'
    var.type = 'FRAMES'
    target = var.targets[0]
    target.id_type = 'SCENE'
    target.id = bpy.context.scene
    driver.expression = f"1 + {amplitude} * sin({frequency} * frame / 30.0)"

# Add pulsing animation to both spheres
add_pulse_driver(sphere, "scale", amplitude=0.05, frequency=2.0)
add_pulse_driver(inner_sphere, "scale", amplitude=0.08, frequency=3.0)

# Set up lighting
bpy.ops.object.light_add(type='AREA', location=(3, 3, 3))
light = bpy.context.active_object
light.data.energy = 1000
light.data.color = (1, 0.9, 0.8)

# Set up camera
bpy.ops.object.camera_add(location=(5, -5, 3))
camera = bpy.context.active_object
camera.rotation_euler = (math.radians(60), 0, math.radians(45))

# Make camera active
bpy.context.scene.camera = camera

# Set render engine to Cycles for better quality
bpy.context.scene.render.engine = 'CYCLES'
bpy.context.scene.cycles.samples = 128

# Animation settings
bpy.context.scene.frame_start = 1
bpy.context.scene.frame_end = 250
bpy.context.scene.render.fps = 30

# Set background to dark
world = bpy.context.scene.world
world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs[0].default_value = (0.01, 0.01, 0.02, 1)
bg.inputs[1].default_value = 1.0 